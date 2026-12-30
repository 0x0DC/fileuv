/** Bounded byte sampling. No extension or MIME value is used to infer a header. */
export const READ_LIMIT = 512
export const VIEW_LIMIT = 64

export const formats = {
  PNG:  {suffix: ['png', 'apng'], mime: ['image/png', 'image/apng', 'image/x-png']},
  JPEG: {suffix: ['jpg', 'jpeg', 'jfif', 'jpe'], mime: ['image/jpeg', 'image/pjpeg']},
  GIF:  {suffix: ['gif'], mime: ['image/gif']},
  WebP: {suffix: ['webp'], mime: ['image/webp']},
  WAV:  {suffix: ['wav', 'wave'], mime: ['audio/wave', 'audio/wav', 'audio/x-wav', 'audio/vnd.wave']},
  PDF:  {suffix: ['pdf'], mime: ['application/pdf']},
  ZIP:  {suffix: ['zip'], mime: ['application/zip', 'application/x-zip-compressed']},
  GZIP: {suffix: ['gz', 'gzip', 'tgz'], mime: ['application/gzip', 'application/x-gzip']},
  UTF8: {
    suffix: ['txt', 'md', 'log', 'csv', 'tsv', 'json', 'xml', 'html', 'htm', 'css', 'js', 'svg', 'yaml', 'yml', 'toml'],
    mime: ['application/json', 'application/xml', 'application/javascript', 'application/yaml', 'image/svg+xml']
  }
} satisfies Record<string, {suffix: string[], mime: string[]}>

export type Format = keyof typeof formats
export type Declaration = 'match' | 'different' | 'missing' | 'unsupported' | 'unknown' | 'container'
export type Verdict = 'empty' | 'inconclusive' | 'mismatch' | 'consistent' | 'partial'
type Header = {
  kind: 'signature' | 'text' | 'empty' | 'short' | 'incomplete' | 'unknown'
  format?: Format
  offsets: number[]
  dimensions?: [number, number]
}
export type Inspection = {
  name: string
  extension: string
  type: string
  size: number
  bytesRead: number
  bytes: Uint8Array
  header: Header
  extensionStatus: Declaration
  mimeStatus: Declaration
  verdict: Verdict
}

type Signature = [Exclude<Format, 'UTF8'>, (number | null)[]]
const ascii = (s: string) => [...s].map(c => c.charCodeAt(0))
const signatures: Signature[] = [
  ['PNG', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  ['JPEG', [0xff, 0xd8, 0xff]],
  ['GIF', ascii('GIF87a')],
  ['GIF', ascii('GIF89a')],
  ['PDF', ascii('%PDF-')],
  ['ZIP', [0x50, 0x4b, 0x03, 0x04]],
  ['ZIP', [0x50, 0x4b, 0x05, 0x06]],
  ['GZIP', [0x1f, 0x8b, 0x08]],
  ['WebP', [...ascii('RIFF'), null, null, null, null, ...ascii('WEBPVP')]],
  ['WAV', [...ascii('RIFF'), null, null, null, null, ...ascii('WAVE')]]
]

function pngDimensions(b: Uint8Array): [number, number] | undefined {
  if (b.length < 33 || ![0, 0, 0, 13, ...ascii('IHDR')].every((v, i) => b[i + 8] === v)) return
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength)
  const w = view.getUint32(16), h = view.getUint32(20)
  if (w && h && w <= 0x7fffffff && h <= 0x7fffffff) return [w, h]
}

function inspectBytes(b: Uint8Array, more: boolean): Header {
  if (!b.length) return {kind: 'empty', offsets: []}
  let partial = false
  for (const [format, bytes] of signatures) {
    if (!bytes.every((part, i) => i >= b.length || part === null || b[i] === part)) continue
    if (b.length < bytes.length) {
      // A single ASCII letter is too weak to call an incomplete signature.
      partial ||= b.length > 1 || b[0] > 127
      continue
    }
    const offsets = bytes.flatMap((v, i) => v === null ? [] : [i])
    return {kind: 'signature', format, offsets, dimensions: format === 'PNG' ? pngDimensions(b) : undefined}
  }
  if (partial) return {kind: 'incomplete', offsets: []}
  if (b.length < 4) return {kind: 'short', offsets: []}
  // A cut at the 512-byte limit may fall inside a scalar. At EOF it must decode fully.
  let decoded: string
  try {
    decoded = new TextDecoder('utf-8', {fatal: true}).decode(b, {stream: more})
  } catch {
    return {kind: 'unknown', offsets: []}
  }
  if ([...decoded].some(c => {
    const n = c.codePointAt(0)!
    return (n < 32 && ![9, 10, 13].includes(n)) || (n >= 127 && n < 160)
  })) return {kind: 'unknown', offsets: []}
  if ([...decoded.replace(/\s/gu, '')].length < 2) return {kind: 'short', offsets: []}
  const bom = [0xef, 0xbb, 0xbf].every((v, i) => b[i] === v)
  return {kind: 'text', format: 'UTF8', offsets: bom ? [0, 1, 2] : []}
}

const zipSuffixes = ['docx', 'docm', 'pptx', 'xlsx', 'odt', 'ods', 'odp', 'epub', 'jar', 'apk']
const zipMime = /^(?:application\/(?:vnd\.openxmlformats-officedocument\..+|vnd\.oasis\.opendocument\..+|epub\+zip|java-archive|vnd\.android\.package-archive))$/

function compare(value: string, key: 'suffix' | 'mime', inferred?: Format): Declaration {
  if (!value) return 'missing'
  if (!inferred) return 'unknown'
  if (inferred === 'ZIP' && (key === 'suffix' ? zipSuffixes.includes(value) : zipMime.test(value))) return 'container'
  const declared = (Object.keys(formats) as Format[]).find(k =>
    formats[k][key].includes(value) || (k === 'UTF8' && key === 'mime' && /^text\/.+/.test(value)))
  if (!declared) return 'unsupported'
  return declared === inferred ? 'match' : 'different'
}

export function inspect(file: Pick<File,'name' | 'size' | 'type'>, prefix: Uint8Array): Inspection {
  if (prefix.length !== Math.min(file.size, READ_LIMIT)) throw Error('Incomplete file read')
  const dot = file.name.lastIndexOf('.')
  const extension = dot > 0 ? file.name.slice(dot + 1) : ''
  const mime = file.type.split(';', 1)[0].trim().toLowerCase()
  const header = inspectBytes(prefix, file.size > prefix.length)
  const extensionStatus = compare(extension.toLowerCase(), 'suffix', header.format)
  const mimeStatus = compare(mime, 'mime', header.format)
  const verdict: Verdict =
    !file.size ? 'empty' :
    !header.format ? 'inconclusive' :
    extensionStatus === 'different' || mimeStatus === 'different' ? 'mismatch' :
    extensionStatus === 'match' && mimeStatus === 'match' ? 'consistent' : 'partial'
  return {
    name: file.name, size: file.size, type: file.type, extension,
    bytes: prefix.slice(0, VIEW_LIMIT), bytesRead: prefix.length, header,
    extensionStatus, mimeStatus, verdict
  }
}

// Show control and direction characters explicitly, without changing the values used in comparisons.
export function visible(value: string) {
  return value.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu,
    c => '[U+' + c.codePointAt(0)!.toString(16).padStart(4, '0').toUpperCase() + ']')
}

export function hex(value: number, width = 2) {
  return value.toString(16).padStart(width, '0').toUpperCase()
}

import {readFileSync} from 'node:fs'
import {describe, expect, it} from 'vitest'
import {hex, inspect, visible, READ_LIMIT, VIEW_LIMIT, type Format} from '../src/analysis'

const enc = (s: string) => new TextEncoder().encode(s)
const png = Uint8Array.from(readFileSync('src/samples/picture.png'))
const text = Uint8Array.from(readFileSync('src/samples/text.txt'))
const run = (b: Uint8Array, name = 'example.txt', type = 'text/plain', size = b.length) =>
  inspect({name, size, type}, b.subarray(0, READ_LIMIT))

describe('byte evidence independent of metadata', () => {
  const cases: [string, Uint8Array, Format, number][] = [
    ['PNG', png, 'PNG', 8],
    ['JPEG', Uint8Array.of(255, 216, 255), 'JPEG', 3],
    ['GIF87', enc('GIF87a'), 'GIF', 6],
    ['GIF89', enc('GIF89a'), 'GIF', 6],
    ['WebP', enc('RIFF1234WEBPVP8 '), 'WebP', 10],
    ['WAV', enc('RIFF1234WAVE'), 'WAV', 8],
    ['PDF', enc('%PDF-1.6'), 'PDF', 5],
    ['ZIP local record', Uint8Array.of(80, 75, 3, 4), 'ZIP', 4],
    ['ZIP directory end', Uint8Array.of(80, 75, 5, 6), 'ZIP', 4],
    ['GZIP', Uint8Array.of(31, 139, 8), 'GZIP', 3],
    ['UTF-8', text, 'UTF8', 0],
    ['UTF-8 BOM', enc('\uFEFFΚαλημέρα'), 'UTF8', 3]
  ]
  it.each(cases)('%s', (_, bytes, expected, length) => {
    const {header} = run(bytes, 'misleading.bin', 'application/octet-stream')
    expect(header.format).toBe(expected)
    expect(header.offsets).toHaveLength(length)
  })
  it('distinguishes the supplied files even with identical declarations', () => {
    expect(run(png)).toMatchObject({verdict: 'mismatch', extensionStatus: 'different', mimeStatus: 'different',
      header: {dimensions: [96, 96], format: 'PNG'}})
    expect(run(text)).toMatchObject({verdict: 'consistent', extensionStatus: 'match', mimeStatus: 'match'})
  })
  it('does not highlight the RIFF length bytes', () => {
    expect(run(enc('RIFF1234WAVE')).header.offsets).toEqual([0, 1, 2, 3, 8, 9, 10, 11])
  })
  it('avoids inferring dimensions from a malformed PNG header', () => {
    const malformed = png.slice()
    malformed.fill(0, 16, 20)
    expect(run(malformed).header.dimensions).toBeUndefined()
    expect(run(png.subarray(0, 8)).header.dimensions).toBeUndefined()
    malformed.set(png)
    malformed[12] = 90
    expect(run(malformed).header.dimensions).toBeUndefined()
  })
  it('does not treat a matching prefix as proof of the complete structure', () => {
    const result = run(png.slice(0, 8), 'one.PNG', 'image/png')
    expect(result.verdict).toBe('consistent')
    expect(result.header.kind).toBe('signature')
    expect(result.header.dimensions).toBeUndefined()
  })
  it('distinguishes an empty file from an incomplete header', () => {
    expect(run(Uint8Array.of()).verdict).toBe('empty')
    for (let n = 1; n <= 7; n++) expect(run(png.slice(0, n)).header.kind).toBe('incomplete')
    expect(run(enc('RIFF1234WEBP')).header.kind).toBe('incomplete')
  })
  it('reserves judgement for tiny samples, nulls, controls and damaged UTF-8', () => {
    for (const b of [enc('abc'), enc('    '), enc('abc\u0000'), enc('ab\u0007c'), enc('abc\u0087'),
      Uint8Array.of(65, 66, 67, 254), Uint8Array.of(65, 66, 67, 0xc3), Uint8Array.of(0, 0, 0, 0)]) {
      expect(run(b).verdict).toBe('inconclusive')
    }
    expect(run(enc('aβ\r\nc\t')).header.kind).toBe('text')
  })
  it('permits a scalar split at the read limit but requires completion at EOF', () => {
    const b = enc('a'.repeat(READ_LIMIT - 1) + '🐈')
    expect(run(b).header.kind).toBe('text')
    expect(run(b.slice(0, READ_LIMIT)).header.kind).toBe('unknown')
  })
  it('requires a complete requested sample, unrelated to total file size', () => {
    expect(() => run(Uint8Array.of(1), 'file', '', 20)).toThrow()
    expect(() => run(Uint8Array.of(), 'file', '', 512)).toThrow()
    const before = png.slice()
    const result = run(png, 'file', '', 2 ** 41)
    expect(result.bytesRead).toBe(512)
    expect(result.bytes).toHaveLength(VIEW_LIMIT)
    result.bytes.fill(0)
    expect(png).toEqual(before)
  })
})

describe('declarations and presentation', () => {
  it('preserves displayed case and uses the final suffix', () => {
    const result = run(png, 'x.old.PnG', 'Image/PNG;version=test')
    expect(result.extension).toBe('PnG')
    expect(result.type).toBe('Image/PNG;version=test')
    expect(result.verdict).toBe('consistent')
  })
  it('does not invent a missing suffix or type', () => {
    for (const name of ['', 'example', '.hidden', 'trailing.']) {
      expect(run(text, name, '')).toMatchObject({extensionStatus: 'missing', mimeStatus: 'missing', verdict: 'partial'})
    }
  })
  it('keeps unlisted names, absent MIME and evidence of conflict distinct', () => {
    expect(run(png, 'p.foo', 'application/octet-stream')).toMatchObject({verdict: 'partial', extensionStatus: 'unsupported', mimeStatus: 'unsupported'})
    expect(run(png, 'p.txt', '')).toMatchObject({verdict: 'mismatch', extensionStatus: 'different', mimeStatus: 'missing'})
    expect(run(png, 'p.png', 'image/gif')).toMatchObject({verdict: 'mismatch', extensionStatus: 'match', mimeStatus: 'different'})
    expect(run(png, 'p.png', '')).toMatchObject({verdict: 'partial', extensionStatus: 'match'})
  })
  it('accounts for ZIP-based container formats without extracting them', () => {
    expect(run(Uint8Array.of(80,75,3,4), 'test.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'))
      .toMatchObject({verdict:'partial', extensionStatus:'container', mimeStatus:'container'})
  })
  it('exposes hidden formatting, controls and directional overrides', () => {
    expect(visible('a\u202eb\u200b.txt\n')).toBe('a[U+202E]b[U+200B].txt[U+000A]')
    expect(visible('έ🌔')).toBe('έ🌔')
    expect(hex(0)).toEqual('00')
    expect(hex(255)).toEqual('FF')
  })
})

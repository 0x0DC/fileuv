import {readFileSync, readdirSync, writeFileSync, unlinkSync, rmdirSync, copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

// Inline the two deterministic Vite outputs so the inspector also works over file://.
// Deliberately fail if the build gains an unaccounted external resource.
let html = readFileSync('dist/index.html', 'utf8')
const assets = readdirSync('dist/assets')
if (assets.length !== 2) throw Error('Expected only the script and the stylesheet')
const hashes = {}
for (const [type, selector] of [
  ['style', /<link rel="stylesheet"[^>]+>/g],
  ['script', /<script type="module"[^>]+><\/script>/g]
]) {
  const links = html.match(selector)
  const name = links?.[0].match(/(?:src|href)="\.\/assets\/([^"]+)"/)?.[1]
  if (links?.length !== 1 || !assets.includes(name)) throw Error('Unexpected Vite output for ' + type)
  const content = readFileSync('dist/assets/' + name, 'utf8').replace(/\r\n?/g, '\n')
  if (content.toLowerCase().includes('</' + type)) throw Error('Unexpected closing tag')
  hashes[type] = createHash('sha256').update(content).digest('base64')
  html = html.replace(links[0], () => '<' + type + (type === 'script' ? ' type="module"' : '') + '>' + content + '</' + type + '>')
  unlinkSync('dist/assets/' + name)
}
rmdirSync('dist/assets')
const policy = [
  "default-src 'none'", "base-uri 'none'", "form-action 'none'", "connect-src 'none'", "img-src data:",
  "script-src 'sha256-" + hashes.script + "'", "style-src 'sha256-" + hashes.style + "'"
].join('; ')
const charset = '<meta charset="UTF-8">'
if (!html.includes(charset)) throw Error('Missing charset')
html = html.replace(charset, () => charset + '\n  <meta http-equiv="Content-Security-Policy" content="' + policy + '">')
writeFileSync('dist/index.html', html)
copyFileSync('LICENSE', 'dist/LICENSE.txt')
console.log('Standalone inspector, ' + Buffer.byteLength(html) + ' bytes')

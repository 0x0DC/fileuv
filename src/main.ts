import './style.css'
import {inspect, READ_LIMIT, type Inspection} from './analysis'
import {brand, icon, illustration} from './icons'
import {t, isItalian, toggleLanguage} from './lang'
import {openDialog} from './dialogs'
import {examples, sample, type Example} from './samples'
import {resultMarkup, setFacts, showBytes} from './result'

const el = (id: string) => document.getElementById(id)!
const input = el('input') as HTMLInputElement
let current: Inspection | null = null
let active: FileReader | null = null
let example: Example | undefined
let reveal = false
let problem: 'multiple' | 'read' | null = null

function header() {
  const local = t('Solo in locale', 'Local only')
  return `<header><div class="wrap bar">
    <button id="suite" aria-haspopup="dialog" class="brand">${brand}
      <span>File<b>UV</b><small>UV Suite ${icon('down', 12)}</small></span>
    </button>
    <div class="tools">
      <button id="formats" aria-haspopup="dialog" aria-label="${t('Formati riconosciuti', 'Recognized formats')}">${icon('book')}<span>${t('Formati', 'Formats')}</span></button>
      <button id="privacy" aria-haspopup="dialog" aria-label="${local} · Privacy">${icon('shield')}<span>${local}</span></button>
      <button id="language" aria-label="${t('Passa a EN · English', 'Switch to IT · Italiano')}" title="${t('English', 'Italiano')}">${icon('globe')}${t('EN', 'IT')}</button>
    </div>
  </div></header>`
}

function landing() {
  return `<section class="drop" aria-labelledby="drop-title">
    <div class="intro">
      <h2 id="drop-title">${t('Trascina un file qui', 'Drop a file here')}</h2>
      <p>${t('Confronta estensione, tipo dichiarato e primi byte. Scopri se raccontano la stessa storia.',
        'Compare the extension, declared type and first bytes. See whether they tell the same story.')}</p>
      <button id="choose" class="primary">${icon('folder', 21)}${t('Scegli un file', 'Choose a file')}</button>
      <p class="limit">${icon('shield', 16)}${t('Fino a 512 byte in sola lettura', 'Up to 512 bytes, read-only')}</p>
    </div>
    ${illustration}
  </section>`
}

function examplesMarkup() {
  const titles = {
    text: [t('Testo semplice', 'Plain text'), t('Testo in .txt', 'Text in .txt')],
    image: ['PNG in .txt', t('Stessa estensione', 'Same extension')],
    empty: [t('File vuoto', 'Empty file'), t('Zero byte', 'Zero bytes')],
    partial: [t('Firma parziale', 'Partial signature'), t('Solo 4 byte', 'Just 4 bytes')]
  }
  return `<section class="samples" aria-labelledby="sample-title">
    <h2 id="sample-title">${icon('lab',20)}${t('Prova un esempio', 'Try an example')}</h2>
    <div>${examples.map(id => `<button type="button" class="sample ${id}" id="sample-${id}" aria-pressed="${example === id}">
      <i>${icon(id, 21)}</i><span>${titles[id][0]}<small>${titles[id][1]}</small></span>${icon('arrow', 19)}
    </button>`).join('')}</div>
  </section>`
}

function errorMessage() {
  if (problem === 'multiple') return t('Seleziona un solo file. Le cartelle non sono supportate.',
    'Choose one file. Folders are not supported.')
  return t('Lettura non riuscita. Scegli di nuovo il file e verifica che sia disponibile.',
    'Could not read the file. Choose it again and check that it is available.')
}

function render() {
  document.documentElement.lang = t('it', 'en')
  const title = t('Ispeziona un file', 'Inspect a file')
  document.title = 'FileUV · ' + title
  el('app').innerHTML = `${header()}
    <main class="wrap">
      <div class="titlebar">
        <h1>${title}</h1>
        <button id="guide" aria-haspopup="dialog">${icon('info')}${t('Guida rapida', 'Quick guide')}</button>
      </div>
      ${problem ? `<p role="alert" id="problem">${icon('mismatch')}${errorMessage()}</p>` : ''}
      ${current ? resultMarkup(current, !!example)
        : active ? `<div class="reading" role="status">${t('Lettura in corso…', 'Reading…')}<button id="reset" class="outline">${t('Azzera', 'Reset')}</button></div>`
          : landing()}
      ${examplesMarkup()}
      <footer><span>FileUV · 0.1.0</span><span>UV Suite by Orbita DC</span></footer>
    </main>`
  for (const id of ['suite', 'formats', 'privacy', 'guide'] as const) {
    const opener = el(id)
    opener.onclick = () => openDialog(id, opener)
  }
  el('language').onclick = () => {
    toggleLanguage()
    render()
    el('language').focus()
  }
  if (current) {
    setFacts(current)
    paintBytes()
  }
  el('choose')?.addEventListener('click', () => input.click())
  el('reset')?.addEventListener('click', () => {
    clear()
    render()
    el('choose').focus()
    el('status').textContent = t('Dati rimossi.', 'Data cleared.')
  })
  for (const id of examples) el('sample-' + id).onclick = () => read(sample(id, isItalian()), id)
}

function paintBytes() {
  if (!current) return
  showBytes(current, reveal, next => {
    reveal = next
    paintBytes()
    el('reveal')?.focus()
  })
}

function clear() {
  const previous = active
  active = null
  previous?.abort()
  current?.bytes.fill(0)
  current = null
  example = undefined
  reveal = false
  input.value = ''
  el('status').textContent = ''
  problem = null
}

function fail(code: 'read' | 'multiple') {
  clear()
  problem = code
  render()
  el('choose').focus()
}

function read(file: File, id?: Example) {
  clear()
  example = id
  reveal = !!example
  const reader = new FileReader()
  active = reader
  render()
  el('reset').focus({preventScroll: true})
  reader.onload = () => {
    if (active !== reader) return
    try {
      const prefix = new Uint8Array(reader.result as ArrayBuffer)
      current = inspect(file, prefix)
      prefix.fill(0)
    } catch {
      fail('read')
      return
    }
    active = null
    render()
    el('status').textContent = el('decision').textContent
    el('filename').focus()
  }
  reader.onerror = () => { if (active === reader) fail('read') }
  try {
    reader.readAsArrayBuffer(file.slice(0, READ_LIMIT))
  } catch {
    fail('read')
  }
}

input.onchange = () => {
  if (input.files?.length === 1) read(input.files[0])
  else if (input.files?.length) fail('multiple')
}

// Never let a drop navigate to the provided file or URL.
function dragStyle(on: boolean) {
  document.querySelector('main')?.classList.toggle('drag', on)
}
window.addEventListener('dragover', e => {
  e.preventDefault()
  const data = e.dataTransfer
  if (data?.types.includes('Files') && !document.querySelector('dialog')!.open) {
    data.dropEffect = 'copy'
    dragStyle(true)
  }
})
window.addEventListener('dragleave', e => { if (!e.relatedTarget) dragStyle(false) })
window.addEventListener('dragend', () => dragStyle(false))
window.addEventListener('drop', e => {
  e.preventDefault()
  dragStyle(false)
  const data = e.dataTransfer
  if (document.querySelector('dialog')!.open || !data?.types.includes('Files')) return
  const entries = Array.from(data.items).filter(item => item.kind === 'file')
  if (data.files.length !== 1 || entries.length > 1 || entries[0]?.webkitGetAsEntry?.()?.isDirectory) {
    fail('multiple')
    return
  }
  read(data.files[0])
})
window.addEventListener('pagehide', () => {
  document.querySelector('dialog')!.close()
  clear()
  render()
})

render()

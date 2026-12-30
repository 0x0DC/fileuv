import {type Inspection, type Declaration, type Verdict, visible, hex} from './analysis'
import {t, count} from './lang'
import {icon, type Glyph} from './icons'

function labels(status: Declaration): string {
  return {
    match: t('Compatibile', 'Compatible'),
    different: t('Diverso', 'Different'),
    missing: t('Assente', 'Missing'),
    unknown: t('Non valutabile', 'Uncertain'),
    container: t('Possibile contenitore', 'Possible container'),
    unsupported: t('Fuori elenco', 'Unlisted')
  }[status]
}

function verdict(file: Inspection): [Glyph, string, string] {
  const values: Record<Verdict, [Glyph, string, string]> = {
    consistent: ['check', t('Indizi coerenti', 'Clues agree'),
      t('L’estensione e il tipo dichiarato sono compatibili con i byte letti.',
        'The extension and declared type are compatible with the sampled bytes.')],
    partial: ['info', t('Confronto parziale', 'Partial comparison'),
      file.extensionStatus === 'container' || file.mimeStatus === 'container'
        ? t('Alcuni documenti usano ZIP. Per confermare il loro formato servirebbe esaminarne il contenuto.',
          'Some documents use ZIP. Confirming their format would require checking their contents.')
        : t('Almeno un dato da confrontare manca o non è tra quelli riconosciuti.',
          'At least one label is missing or outside the recognized set.')],
    empty: ['empty', t('File vuoto', 'Empty file'),
      t('Non ci sono byte da confrontare. Nome e tipo dichiarato da soli non confermano il formato.',
        'There are no bytes to compare. The name and declared type alone cannot confirm a format.')],
    mismatch: ['mismatch', t('Indizi discordanti', 'Conflicting clues'),
      file.extensionStatus === 'different' && file.mimeStatus === 'different'
        ? t('I byte suggeriscono un formato diverso sia dall’estensione sia dal tipo dichiarato.',
          'The bytes suggest a format that differs from both the extension and the declared type.')
        : file.extensionStatus === 'different'
          ? t('Il formato suggerito dai byte è diverso da quello indicato dall’estensione.',
            'The bytes suggest a different format than the extension.')
          : t('Il formato suggerito dai byte è diverso dal tipo dichiarato.',
            'The bytes suggest a different format than the declared type.')],
    inconclusive: ['info', t('Indizi insufficienti', 'Inconclusive'),
      file.header.kind === 'incomplete'
        ? t('I byte ricordano l’inizio di una firma nota, ma la sequenza è incompleta.',
          'The bytes resemble the start of a known signature, but the sequence is incomplete.')
        : file.header.kind === 'short'
          ? t('I dati non bastano a stimare il formato.', 'Too little usable data to suggest a format.')
          : t('Nessuna firma tra quelle cercate. Non ci sono indizi sufficienti di testo UTF-8.',
            'No known signature found. There is also insufficient evidence of UTF-8 text.')]
  }
  return values[file.verdict]
}

function field(title: string, valueId: string, state?: Declaration) {
  return `<div class="field"><dt>${title}</dt><dd><bdi id="${valueId}"></bdi>
    ${state && state !== 'missing' ? `<span class="flag ${state}">${icon(state === 'match' ? 'check' : state === 'different' ? 'mismatch' : 'info', 15)}${labels(state)}</span>` : ''}</dd></div>`
}

function evidence({header, bytesRead}: Inspection) {
  if (header.format === 'UTF8') return t(
    'Il campione è decodificabile come UTF-8 e non contiene controlli inattesi. Potrebbe essere testo.',
    'The sample decodes as UTF-8 with no unexpected controls. It may be text.') + (header.offsets.length
      ? t(' I primi tre byte sono il marcatore UTF-8.', ' Its first three bytes are the UTF-8 marker.') : '')
  if (header.format) {
    const n = header.offsets.length
    const dimension = header.dimensions ? header.dimensions.join(' × ') : ''
    return t(`${n} byte corrispondono alla firma ${header.format}.`, `${n} bytes match the ${header.format} signature.`)
      + (dimension ? t(` L’intestazione indica ${dimension} pixel.`, ` The header lists ${dimension} pixels.`) : '')
  }
  return bytesRead
    ? t('Nessuna firma completa riconosciuta nel campione.', 'No complete known signature in the sample.')
    : t('Non è disponibile un’intestazione.', 'No header is available.')
}

export function resultMarkup(file: Inspection, example: boolean) {
  const [glyph, title, explanation] = verdict(file)
  const {format} = file.header
  const formatTitle = format === 'UTF8' ? t('Possibile testo UTF-8', 'Possible UTF-8 text') : format || t('Indeterminato', 'Undetermined')
  return `<section class="summary" aria-labelledby="filename">
    <i>${icon('file', 24)}</i>
    <div><h2 tabindex="-1" id="filename"><bdi id="name"></bdi></h2>
      <p>${example ? t('Esempio locale', 'Local example') : t('File locale', 'Local file')} · ${count(file.size)}</p>
    </div>
    <div class="actions">
      <button id="reset">${icon('reset')}${t('Azzera', 'Reset')}</button>
      <button class="outline" id="choose">${icon('folder')}${t('Cambia file', 'Change file')}</button>
    </div></section>
  <div class="columns">
    <section class="card facts" aria-labelledby="decision">
      <div class="decision ${file.verdict}">
        <i>${icon(glyph, 23)}</i>
        <div><h2 id="decision">${title}</h2><p>${explanation}</p></div>
      </div>
      <dl>
        ${field(t('Estensione', 'Extension'), 'extension', file.extensionStatus)}
        ${field(t('MIME dichiarato', 'Declared MIME'), 'mime', file.mimeStatus)}
        <div class="field"><dt>${t('Formato suggerito', 'Suggested format')}</dt>
          <dd id="format">${formatTitle}</dd></div>
      </dl>
      <p class="caution">${icon('info', 17)}${t('Anche se gli indizi coincidono, integrità e sicurezza del file restano da verificare.',
      'Even when the clues agree, file integrity and safety remain unverified.')}</p>
    </section>
    <section class="card lens" aria-labelledby="lens-title">
      <div class="lens-head">
        <h2 id="lens-title">${icon('lens', 22)}${t('Lente sui byte', 'Byte lens')}</h2>
        <span>${t('Byte letti', 'Bytes read')} · ${file.bytesRead}</span>
      </div>
      <p id="evidence">${evidence(file)}</p>
      <div id="viewer"></div>
    </section>
  </div>`
}

// Untrusted names are always text, isolated from surrounding text direction.
export function setFacts(file: Inspection) {
  document.getElementById('name')!.textContent = visible(file.name) || t('Senza nome', 'Unnamed')
  document.getElementById('extension')!.textContent = file.extension ? '.' + visible(file.extension) : labels('missing')
  document.getElementById('mime')!.textContent = visible(file.type) || t('Non fornito', 'Not provided')
}

export function showBytes(file: Inspection, all: boolean, update: (show: boolean) => void) {
  const viewer = document.getElementById('viewer')!
  const {bytes, header} = file
  if (!bytes.length) {
    viewer.innerHTML = `<div class="no-bytes">${icon('empty', 35)}${t('Nessun byte da mostrare', 'No bytes to show')}</div>`
    return
  }
  const mask = bytes.length > header.offsets.length
  const shown = (i: number) => all || header.offsets.includes(i)
  // Never include masked bytes in the DOM, not even as hidden text or labels.
  const cells = Array.from(bytes, (b, i) => shown(i)
    ? `<button type="button" class="octet${header.offsets.includes(i) ? ' detected' : ''}" tabindex="-1" data-idx="${i}"
       aria-label="${t('Posizione', 'Position')} ${i}, ${hex(b)}">${hex(b)}</button>`
    : '<span aria-hidden="true">··</span>').join('')
  const description = header.offsets.length
    ? t('Firma sottolineata', 'Signature underlined')
    : t('Nessuna firma', 'No signature')
  viewer.innerHTML = `<div class="byte-tools">
    <span>${description}</span>
    ${mask ? `<button id="reveal">${all ? icon('hidden', 16) + t('Nascondi byte', 'Hide bytes') : icon('eye', 16) + t('Mostra byte', 'Reveal bytes')}</button>` : ''}
    </div>
    <div id="bytes" role="group" aria-label="${t('Byte in esadecimale', 'Hexadecimal bytes')}" aria-describedby="hint">${cells}</div>
    <div id="detail" role="status"></div>
    <p id="hint"></p>`
  const detail = document.getElementById('detail')!
  const hint = document.getElementById('hint')!
  const reveal = document.getElementById('reveal')
  if (reveal) reveal.onclick = () => update(!all)
  const buttons = [...viewer.querySelectorAll<HTMLButtonElement>('.octet')]
  hint.textContent = !all && mask
    ? t('I byte nascosti potrebbero contenere dati personali.', 'Hidden bytes may contain personal data.')
    : t(`Primi ${bytes.length} byte. Seleziona un valore o usa le frecce.`, `First ${bytes.length} bytes. Pick a value or use the arrow keys.`)
  function select(button: HTMLButtonElement, focus: boolean) {
    for (const b of buttons) {
      b.tabIndex = b === button ? 0 : -1
      b.setAttribute('aria-pressed', String(b === button))
    }
    const idx = Number(button.dataset.idx)
    const v = bytes[idx]
    detail.innerHTML = `<span>Pos. <b>${idx}</b></span><span>DEC <b>${v}</b></span>
       <span>BIN <b>${v.toString(2).padStart(8, '0')}</b></span><span>ASCII <b id="ascii"></b></span>`
    detail.querySelector('#ascii')!.textContent = v === 32 ? '␣' : v > 32 && v < 127 ? String.fromCharCode(v) : '—'
    if (focus) button.focus()
  }
  if (buttons.length) select(buttons[0], false)
  buttons.forEach((b, ordinal) => {
    b.onclick = () => select(b, true)
    b.onkeydown = event => {
      const current = Number(b.dataset.idx)
      const row = getComputedStyle(document.getElementById('bytes')!).gridTemplateColumns.split(' ').length
      const at = (i: number) => buttons.find(btn => Number(btn.dataset.idx) === i)
      const target = new Map([
        ['ArrowLeft', buttons[ordinal - 1]], ['ArrowRight', buttons[ordinal + 1]],
        ['ArrowUp', at(current - row)], ['ArrowDown', at(current + row)],
        ['Home', buttons[0]], ['End', buttons.at(-1)]
      ])
      if (!target.has(event.key)) return
      event.preventDefault()
      const next = target.get(event.key)
      if (next) select(next, true)
    }
  })
}

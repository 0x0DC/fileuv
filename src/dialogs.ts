import {formats} from './analysis'
import {icon, type Glyph} from './icons'
import {t} from './lang'

type Panel = 'suite' | 'privacy' | 'guide' | 'formats'

function suiteLink(name: string) {
  if (name === 'FileUV') return name
  const slug = name === 'TextUV' ? 'textuv-inspector' : name.toLowerCase()
  return `<a href="https://0x0dc.github.io/${slug}/" target="_blank" rel="noopener noreferrer">${name} <span aria-hidden="true">↗</span></a>`
}

function suiteInfo() {
  const items = [
    ['TextUV', 'cursor', t('Rivela ciò che si nasconde nel testo.', 'Reveal what’s hidden in text.')],
    ['TabUV', 'eye', t('Scopri con Iride cosa può vedere una pagina web.', 'Explore what a web page can see with Iride.')],
    ['LinkUV', 'link', t('Analizza gli indirizzi web.', 'Analyze web addresses.')],
    ['FileUV', 'file', t('Mostra gli indizi sul formato dei file.', 'Inspect evidence of a file’s format.')],
    ['PhotoUV', 'image', t('Mostra i metadati delle fotografie.', 'View photo metadata.')]
  ] as const
  return `<p>${t('Cinque strumenti indipendenti e gratuiti. Le informazioni sul tuo file restano in FileUV. Gli altri strumenti si aprono online in una nuova scheda.',
    'Five independent, free tools. Information about your file stays in FileUV. Other tools open online in a new tab.')}</p>
    <ul class="suite-list">${items.map(([name, glyph, summary]) => `<li class="${name}">
    <i>${icon(glyph, 22)}</i><div><strong>${suiteLink(name)}</strong>
    ${name === 'FileUV' ? `<small>${t('In uso', 'In use')}</small>` : ''}<p>${summary}</p></div></li>`).join('')}</ul>`
}

function formatInfo() {
  return `<p>${t('FileUV confronta i byte iniziali con alcune sequenze note. La colonna a destra riporta le estensioni considerate compatibili.',
  'FileUV compares the starting bytes to known patterns. The right column lists compatible extensions.')}</p>
  <dl class="format-list">${Object.entries(formats).map(([format, info]) =>
    `<div><dt>${format === 'UTF8' ? t('Testo UTF-8', 'UTF-8 text') : format}</dt>
    <dd>${info.suffix.map(s => '.' + s).join(' ')}</dd></div>`).join('')}</dl>
    <p>${t('Il testo è una stima. Indica che il campione è compatibile con UTF-8, senza confermare un particolare linguaggio. Alcuni documenti usano un contenitore ZIP. FileUV non ne esamina il contenuto.',
    'Text is an estimate. The sample appears compatible with UTF-8, without confirming a particular language. Some documents use ZIP containers. FileUV does not look inside them.')}</p>`
}

function guideInfo() {
  return `<h3>${t('Due nomi simili, due contenuti', 'Similar names, different contents')}</h3>
    <p>${t('Prova «Testo semplice», poi «PNG in .txt». Entrambi hanno l’estensione .txt e dichiarano testo semplice. Nel secondo, però, otto byte iniziali corrispondono alla firma di un PNG.',
    'Try “Plain text”, then “PNG in .txt”. Both have a .txt extension and declare plain text. The first eight bytes of the second file match a PNG signature.')}</p>
    <h3>${t('Come leggere il confronto', 'Reading the comparison')}</h3>
    <p>${t('L’estensione è il suffisso dopo l’ultimo punto del nome. Il tipo MIME, se presente, è quello fornito dal browser e può dipendere dal nome. Le due indicazioni potrebbero avere la stessa origine.',
    'The extension is the suffix after the last dot in the name. The MIME type, if present, comes from the browser and may depend on the name. Both labels may share the same source.')}</p>
    <p>${t('Il formato suggerito deriva solo dai primi 512 byte al massimo. Se mancano dati o il tipo è sconosciuto, il risultato è parziale o inconcludente.',
    'The suggested format uses only the first 512 bytes at most. Missing or unknown types can lead to partial or inconclusive results.')}</p>
    <h3>${t('Esplora i byte', 'Explore the bytes')}</h3>
    <p>${t('La griglia mostra fino a 64 byte. La posizione 00 è la prima. Seleziona un valore con il mouse, il touch o le frecce della tastiera per vederne le conversioni. Il tratto sottolineato indica la firma riconosciuta.',
    'The grid shows up to 64 bytes, starting at position 00. Select a value by mouse, touch or arrow keys to see its conversions. Underlined bytes form the recognized signature.')}</p>
    <p>${t('Una firma può essere imitata o comparire in un file danneggiato. Anche se gli indizi coincidono, FileUV non verifica l’integrità o la sicurezza del file.',
    'A signature can be imitated or appear in a damaged file. Even when the clues agree, FileUV cannot verify file integrity or safety.')}</p>`
}

function privacyInfo() {
  return `<h3>${t('Un file alla volta', 'One file at a time')}</h3>
    <p>${t('FileUV usa il nome, la dimensione, il tipo dichiarato e fino a 512 byte iniziali del file scelto. Non modifica l’originale, non esegue il contenuto e non estrae archivi. Non legge cartelle o appunti.',
    'FileUV uses the name, size, declared type and up to 512 initial bytes of the file you choose. It never modifies the original, runs content, extracts archives or reads folders or your clipboard.')}</p>
    <h3>${t('Controlla ciò che mostri', 'Control what you show')}</h3>
    <p>${t('Il nome del file e i dettagli rilevati appaiono sullo schermo. Nei file personali, i byte fuori dalla firma sono nascosti finché scegli di mostrarli. Potrebbero rivelare dati privati.',
    'The file name and findings appear on screen. For your own files, bytes outside the signature stay hidden until you reveal them. They may expose private information.')}</p>
    <p>${t('Azzera annulla le letture in corso e rimuove i risultati dalla pagina. FileUV non registra una cronologia e non usa cookie o analisi delle visite.',
    'Reset cancels pending reads and removes results from this page. FileUV keeps no history and uses no cookies or analytics.')}</p>
    <h3>${t('Anche senza rete', 'Works offline too')}</h3>
    <p>${t('L’analisi avviene nel browser, senza invio di file o risultati. Se apri la versione web, il gestore del sito può registrare la richiesta iniziale e il tuo indirizzo IP. Puoi aprire il file HTML scaricato anche offline.',
    'Analysis stays in your browser. No files or results are sent. If you open the web version, the host may log the initial request and your IP address. The downloaded HTML file also works offline.')}</p>`
}

export function openDialog(id: Panel, opener: HTMLElement) {
  const panels: Record<Panel, [string, Glyph, () => string]> = {
    suite: ['UV Suite by Orbita DC', 'file', suiteInfo],
    privacy: ['Privacy', 'shield', privacyInfo],
    guide: [t('Guida rapida', 'Quick guide'), 'info', guideInfo],
    formats: [t('Formati riconosciuti', 'Recognized formats'), 'book', formatInfo]
  }
  const [title, glyph, content] = panels[id]
  const dialog = document.querySelector('dialog')!
  dialog.innerHTML = `<div class="dialog-head"><h2 id="modal-title">${icon(glyph, 21)}${title}</h2>
    <button id="close" type="button" aria-label="${t('Chiudi', 'Close')}" autofocus>${icon('close', 20)}</button>
    </div><div class="dialog-body" tabindex="0" role="region" aria-labelledby="modal-title">${content()}</div>`
  dialog.onclose = () => { if (!dialog.open && opener.isConnected) opener.focus() }
  dialog.querySelector('button')!.onclick = () => dialog.close()
  dialog.showModal()
  dialog.scrollTop = 0
}

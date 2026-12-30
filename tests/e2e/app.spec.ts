import {test, expect, type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {AxeBuilder} from '@axe-core/playwright'

const image = readFileSync('src/samples/picture.png')
const text = readFileSync('src/samples/text.txt')

async function checkLayout(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  expect(await page.locator('#app').evaluate(app =>
    [...app.querySelectorAll('button, dd')].filter(e => e.scrollWidth > e.clientWidth + 2).map(e => e.id)
  )).toEqual([])
}

test('two actual inputs with the same extension, four samples and reset', async ({page}) => {
  await page.goto('./')
  await expect(page.locator('h1')).toHaveText('Ispeziona un file')
  const [dialog] = await Promise.all([page.waitForEvent('filechooser'), page.click('#choose')])
  expect(dialog.isMultiple()).toBe(false)
  await dialog.setFiles({name:'file.txt', mimeType:'text/plain', buffer:text})
  await expect(page.locator('#decision')).toHaveText('Indizi coerenti')
  await expect(page.locator('#format')).toHaveText('Possibile testo UTF-8')
  await expect(page.locator('.octet')).toHaveCount(0)
  await page.click('#reveal')
  await expect(page.locator('.octet')).toHaveCount(text.length)
  await page.setInputFiles('#input', {name:'file.txt', mimeType:'text/plain', buffer:image})
  await expect(page.locator('#decision')).toHaveText('Indizi discordanti')
  await expect(page.locator('#evidence')).toContainText('96 × 96')
  await expect(page.locator('#format')).toHaveText('PNG')
  await expect(page.locator('#extension')).toHaveText('.txt')
  await expect(page.locator('#mime')).toHaveText('text/plain')
  await expect(page.locator('.octet')).toHaveCount(8)
  await expect(page.locator('.detected')).toHaveText(['89', '50', '4E', '47', '0D', '0A', '1A', '0A'])
  await page.click('#reveal')
  await expect(page.locator('.octet')).toHaveCount(64)
  await page.click('#reveal')
  await expect(page.locator('.octet')).toHaveCount(8)
  await expect(page.locator('#input')).toHaveValue('')
  for (const [id, decision] of [['image', 'Indizi discordanti'], ['empty', 'File vuoto'],
    ['partial', 'Indizi insufficienti'], ['text', 'Indizi coerenti']]) {
    await page.click('#sample-' + id)
    await expect(page.locator('#decision')).toHaveText(decision)
    await expect(page.locator('#sample-' + id)).toHaveAttribute('aria-pressed', 'true')
    if (id === 'empty') await expect(page.locator('#bytes')).toHaveCount(0)
    if (id === 'partial') await expect(page.locator('.decision')).toContainText('incompleta')
  }
  await page.click('#reset')
  await expect(page.locator('#choose')).toBeFocused()
  await expect(page.locator('#bytes')).toHaveCount(0)
  await expect(page.locator('#filename')).toHaveCount(0)
})

test('bounded input, no request, no persistence, untrusted strings remain inert', async ({page, context}) => {
  const requests: string[] = []
  const problems: string[] = []
  page.on('pageerror', e => problems.push(e.message))
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()) })
  await page.goto('./')
  context.on('request', r => requests.push(r.url()))
  await page.evaluate(() => {
    const read = FileReader.prototype.readAsArrayBuffer
    const reads: number[] = []
    FileReader.prototype.readAsArrayBuffer = function (blob) {reads.push(blob.size); read.call(this, blob)}
    Object.assign(window, {reads})
  })
  const raw = Buffer.from('<i>Private text</i>' + 'a'.repeat(700000))
  await page.setInputFiles('#input', {name:'<b>private\u202e.txt', mimeType:'text/plain', buffer:raw})
  await expect(page.locator('#name')).toHaveText('<b>private[U+202E].txt')
  await expect(page.locator('#name b')).toHaveCount(0)
  await expect(page.locator('#format')).toHaveText('Possibile testo UTF-8')
  await expect(page.locator('.octet')).toHaveCount(0)
  await page.click('#reveal')
  await expect(page.locator('#ascii')).toHaveText('<')
  await expect(page.locator('.octet')).toHaveCount(64)
  await page.click('#reset')
  expect(await page.evaluate(() => Reflect.get(window, 'reads'))).toEqual([512])
  expect(await page.content()).not.toContain('private[U+202E]')
  expect(await page.evaluate(async () => [
    location.search, location.hash, document.cookie, localStorage.length, sessionStorage.length,
    (await caches.keys()).length, (await navigator.serviceWorker.getRegistrations()).length
  ])).toEqual(['', '', '', 0, 0, 0, 0])
  expect(requests).toEqual([])
  expect(problems).toEqual([])
})

test('file drop, duplicate drops and folder-like items do not navigate', async ({page}) => {
  await page.goto('./')
  const original = page.url()
  for (const kind of ['multiple', 'folder', 'single']) {
    await page.evaluate(mode => {
      const dt = new DataTransfer()
      const f = new File(['Local test data.'], 'local.txt', {type:'text/plain'})
      dt.items.add(f)
      if (mode === 'multiple') dt.items.add(new File(['two'], 'two.bin'))
      // A DataTransferItem can get a fresh wrapper on each access. Supply a stable,
      // synthetic directory handle instead of patching a single temporary wrapper.
      const transfer = mode === 'folder'
        ? {types:dt.types, files:dt.files, items:[{kind:'file', webkitGetAsEntry: () => ({isDirectory:true})}]}
        : dt
      const drop = new Event('drop', {bubbles:true, cancelable:true})
      Object.defineProperty(drop, 'dataTransfer', {value:transfer})
      if (document.body.dispatchEvent(drop)) throw Error('Drop was not cancelled')
    }, kind)
    if (kind === 'single') {
      await expect(page.locator('#name')).toHaveText('local.txt')
      await expect(page.locator('#problem')).toHaveCount(0)
    } else await expect(page.locator('#problem')).toBeVisible()
    expect(page.url()).toBe(original)
  }
})

test('a late callback after reset is ignored, read errors allow a retry', async ({page}) => {
  await page.goto('./')
  await page.evaluate(() => {
    const real = FileReader.prototype.readAsArrayBuffer
    let invocation = 0
    FileReader.prototype.readAsArrayBuffer = function(blob) {
      invocation++
      if (invocation === 1) {
        const late = () => this.dispatchEvent(new ProgressEvent('load'))
        Object.assign(window, {late})
      } else if (invocation === 2) this.dispatchEvent(new ProgressEvent('error'))
      else real.call(this, blob)
    }
  })
  await page.click('#sample-image')
  await page.click('#reset')
  await page.evaluate(() => Reflect.get(window, 'late')())
  await expect(page.locator('#choose')).toBeVisible()
  await expect(page.locator('#problem')).toHaveCount(0)
  await page.click('#sample-image')
  await expect(page.locator('#problem')).toBeVisible()
  await page.click('#sample-text')
  await expect(page.locator('#decision')).toHaveText('Indizi coerenti')
})

test('suite, privacy, formats, help and byte navigation by keyboard', async ({page}) => {
  await page.goto('./')
  for (const id of ['suite', 'privacy', 'formats', 'guide']) {
    const opener = page.locator('#' + id)
    await opener.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#close')).toBeFocused()
    if (id === 'suite') {
      await expect(page.locator('.suite-list li')).toHaveCount(5)
      const links = page.locator('dialog a')
      await expect(links).toHaveCount(4)
      for (const slug of ['textuv-inspector', 'tabuv', 'linkuv', 'photouv']) {
        const link = page.locator(`dialog a[href="https://0x0dc.github.io/${slug}/"]`)
        await expect(link).toHaveAttribute('target', '_blank')
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      }
      await expect(page.locator('.FileUV small')).toHaveText('In uso')
    }
    await page.keyboard.press('Escape')
    await expect(opener).toBeFocused()
  }
  await page.click('#sample-image')
  const byte = (i: number) => page.locator('[data-idx="' + i + '"]')
  await byte(0).focus()
  await page.keyboard.press('ArrowRight')
  await expect(byte(1)).toBeFocused()
  await expect(page.locator('#ascii')).toHaveText('P')
  await page.keyboard.press('ArrowDown')
  await expect(byte(17)).toBeFocused()
  await page.keyboard.press('End')
  await expect(byte(63)).toBeFocused()
  await page.keyboard.press('Home')
  await expect(byte(0)).toBeFocused()
  await page.click('#language')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('#decision')).toHaveText('Conflicting clues')
  await expect(page.locator('#format')).toHaveText('PNG')
})

test('standalone HTML works offline from file and over loopback after first load', async ({page, context}) => {
  await page.goto('./')
  await context.setOffline(true)
  await page.click('#sample-text')
  await expect(page.locator('#format')).toHaveText('Possibile testo UTF-8')
  await page.goto(pathToFileURL('dist/index.html').href)
  await page.click('#sample-image')
  await expect(page.locator('#format')).toHaveText('PNG')
  await page.reload()
  await expect(page.locator('#choose')).toBeVisible()
  await expect(page.locator('#name')).toHaveCount(0)
})

for (const [width, english] of [[1360,false], [320,true]] as const) {
  test('WCAG automated checks, touch and reflow at ' + width, async ({page}) => {
    await page.setViewportSize({width,height:800})
    await page.goto('./')
    if (english) await page.click('#language')
    for (const selector of ['', '#sample-image', '#suite']) {
      if (selector) await page.click(selector)
      if (selector === '#sample-image') await expect(page.locator('#decision')).toBeVisible()
      if (selector === '#suite') await expect(page.locator('dialog')).toBeVisible()
      await checkLayout(page)
      const {violations} = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
      expect(violations.map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])])).toEqual([])
    }
  })
}

test.describe('narrow touch screen', () => {
  test.use({hasTouch:true, viewport:{width:390,height:844}, locale:'en-GB'})
  test('no horizontal overflow, even with long labels', async ({page}) => {
    await page.goto('./')
    await expect(page.locator('h1')).toHaveText('Inspect a file')
    await page.tap('#sample-image')
    await page.tap('[data-idx="1"]')
    await expect(page.locator('#ascii')).toHaveText('P')
    await page.tap('#reset')
    await page.setInputFiles('#input', {name:'file.' + 'x'.repeat(165), mimeType:'application/octet-stream', buffer: image})
    await expect(page.locator('#decision')).toHaveText('Partial comparison')
    for (const width of [320,380,390,540,601,740,768,980,981,1024,1131,1360]) {
      await page.setViewportSize({width,height:850})
      await checkLayout(page)
    }
  })
})

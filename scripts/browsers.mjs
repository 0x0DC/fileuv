import {spawnSync, execFileSync} from 'node:child_process'
import {mkdtempSync, rmSync, existsSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createRequire} from 'node:module'
import {chromium} from '@playwright/test'

const cli = createRequire(import.meta.url).resolve('@playwright/test/cli')
const home = process.platform === 'darwin' ? mkdtempSync(join(tmpdir(), 'fileuv-browser-')) : null
try {
  const env = {...process.env}
  if (home) env.FILEUV_TEST_HOME = home
  if (home && !existsSync(chromium.executablePath()) && existsSync('/Applications/Google Chrome.app')) env.FILEUV_CHROME ??= '1'
  const result = spawnSync(process.execPath, [cli, 'test', ...process.argv.slice(2)], {stdio: 'inherit', env})
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
} finally {
  if (home) {
    execFileSync('/bin/chmod', ['-RPN', home])
    rmSync(home, {recursive: true, force: true, maxRetries: 3})
  }
}

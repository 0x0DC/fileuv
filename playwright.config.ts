import {defineConfig} from '@playwright/test'

const baseURL = 'http://127.0.0.1:4713'
const home = process.env.FILEUV_TEST_HOME
export default defineConfig({
  testDir: './tests/e2e',
  use: {baseURL, locale: 'it-IT', viewport: {width: 1360, height: 900}, reducedMotion: 'reduce'},
  projects: [
    {name: 'chromium', use: {browserName: 'chromium', channel: process.env.FILEUV_CHROME === '1' ? 'chrome' : undefined}},
    {name: 'webkit', use: {browserName: 'webkit'}},
    {name: 'firefox', use: {browserName: 'firefox', launchOptions: home
      ? {env: {...process.env, CFFIXED_USER_HOME: home} as Record<string, string>} : undefined}}
  ],
  webServer: {command: 'npm run preview', url: baseURL, reuseExistingServer: false},
  workers: 2,
  reporter: 'list'
})

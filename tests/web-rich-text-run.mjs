// Local browser-only regression test; no production services or personal profile.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const browser = process.env.LDA_TEST_BROWSER || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);
if (!browser) throw Error('Indica un Chrome/Chromium instalado en LDA_TEST_BROWSER. No se instala nada.');
const result = spawnSync(browser, ['--headless', '--disable-gpu', '--no-first-run',
  '--allow-file-access-from-files', `--user-data-dir=${resolve('.tools/web-rich-text-test-profile')}`,
  '--dump-dom', pathToFileURL(resolve('tests/web-rich-text.browser.html')).href],
  { encoding: 'utf8', timeout: 30000 });
if (result.error) throw result.error;
const summary = result.stdout?.match(/<pre id="result">([\s\S]*?)<\/pre>/)?.[1];
if (result.status !== 0 || !summary?.startsWith('PASS:')) throw Error(summary || 'No se obtuvo un resultado del navegador.');
console.log(summary);

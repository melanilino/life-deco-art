import test from 'node:test';import assert from 'node:assert/strict';import {readdir,readFile} from 'node:fs/promises';
test('A16 cada workflow que publica prepara el control de pruebas del Hub',async()=>{
 let count=0;
 for(const file of await readdir(new URL('../.github/workflows/',import.meta.url))){
  if(!/\.ya?ml$/.test(file))continue;
  const source=await readFile(new URL('../.github/workflows/'+file,import.meta.url),'utf8');
  if(!source.includes('git push'))continue;
  count++;assert.ok(source.includes('uses: ./.github/actions/prepare-hub-gate'),file);
  assert.match(source,/^on:\r?\n  workflow_dispatch:/m,file);
  assert.doesNotMatch(source,/^  (push|pull_request|schedule):/m,file);
  assert.doesNotMatch(source,/git push[^\n]*--no-verify/,file);
 }
 assert.ok(count>0);
 const automatic=await readFile(new URL('../.github/workflows/hub-tests.yml',import.meta.url),'utf8');
 assert.match(automatic,/^  push:/m);assert.match(automatic,/^  pull_request:/m);
 assert.match(automatic,/node tests\/firebase\/financial-contract-run.mjs/);
 assert.match(automatic,/node tests\/firebase\/recovery-run.mjs/);
 assert.match(automatic,/node tests\/firebase\/backup-run.mjs/);
 const action=await readFile(new URL('../.github/actions/prepare-hub-gate/action.yml',import.meta.url),'utf8');
 assert.match(action,/git config core.hooksPath .github\/hooks/);assert.match(action,/java-version: '21'/);assert.match(action,/npm ci --prefix tests\/firebase/);
 const hook=await readFile(new URL('../.github/hooks/pre-push',import.meta.url),'utf8');
 assert.match(hook,/set -euo pipefail/);assert.match(hook,/node --experimental-vm-modules --test tests\/\*.test.mjs/);
 assert.match(hook,/node tests\/firebase\/run.mjs hub/);assert.match(hook,/node tests\/firebase\/run.mjs cms/);
 assert.match(hook,/node tests\/firebase\/financial-contract-run.mjs/);
 assert.match(hook,/node tests\/firebase\/recovery-run.mjs/);
 assert.match(hook,/node tests\/firebase\/backup-run.mjs/);
});

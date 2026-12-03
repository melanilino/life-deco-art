import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
for(const file of ['hero-video','hero-poster','sitemap']) {
  test(`${file}: vencimiento de origen devuelve 503 controlado`,async()=>{
    let requests=0;
    const context={module:{exports:{}},URLSearchParams,AbortSignal:{timeout(ms){assert.equal(ms,5000);return 'limited';}},
      fetch:async(url,options)=>{requests++;assert.equal(options.signal,'limited');throw new Error('Timeout');}};
    vm.runInNewContext(await readFile(new URL(`../api/${file}.js`,import.meta.url),'utf8'),context);
    const result={setHeader(){},status(v){this.statusCode=v;return this;},send(v){this.body=v;},end(v){this.body=v;}};
    await context.module.exports({},result);assert.ok(requests);assert.equal(result.statusCode,503);
  });
}

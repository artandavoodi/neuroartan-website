import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
const paths=['index','privacy','terms','cookies','imprint','data','acceptable-use','disclosures','policies','trademark'].map(name=>`docs/pages/legal/${name==='index'?'':`${name}/`}index.html`);
const before=await Promise.all(paths.map(p=>readFile(p,'utf8')));
execFileSync(process.execPath,['scripts/build-legal.mjs']);
const after=await Promise.all(paths.map(p=>readFile(p,'utf8')));
assert.deepEqual(after,before,'Legal pages must match their website-owned source');
for(const [i,html] of after.entries()){
  assert(!/vault-sync|source_path|Personnel ID|Agent ID|Execution Context|Change Log|Document Control|shared legal publication|LEGAL-DOCUMENT-ID/i.test(html),paths[i]);
  assert.match(html,/data-effective-date="\d{4}-\d{2}-\d{2}"/);
  assert.match(html,/data-last-updated="\d{4}-\d{2}-\d{2}"/);
  assert.match(html,/class="legal-page-meta publication-meta"/,'Publication dates use the shared metadata component');
  assert(!/<details open data-reader-disclosure/.test(html),'Touch navigation starts closed in initial HTML');
  assert.match(html,/<section class="legal-page-section"/);
  assert.match(html,/data-document-reader data-reader-progress/,'Public legal pages use the shared reading system');
  assert.equal((html.match(/data-reader-nav-toggle/g)||[]).length,1,'One navigation action per document');
  assert(!html.includes('data-reader-focus-toggle'),'No duplicated visibility action');
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'One public heading per legal page');
  assert(!/<h2>\d+\. /.test(html),'Section headings must not carry decorative numbering');
}
const behavior=await readFile('docs/assets/js/layers/website/sections/legal.js','utf8');
assert(!/fetch\(|innerHTML|legalSyncPath/.test(behavior),'No remote legal content or raw HTML injection');
const reader=await readFile('docs/assets/js/core/02-systems/document-reader.js','utf8');
for(const name of ['visibility-on','visibility-off']){
  const icon=`/registry/icons/public/assets/core/identity/access/${name}.svg`;
  assert(reader.includes(icon),'Reader must use the registered visibility pair');
  assert(!(await readFile(`docs${icon}`,'utf8')).includes('<circle cx="12" cy="12" r="2"'),'Visibility controls cannot use placeholder dots');
}
assert(reader.includes('ui-icon-theme-aware'),'Reader visibility icons follow the shared theme system');
const hover=await readFile('docs/assets/js/core/01-foundation/hover.js','utf8');
const sandbox={window:{__artanRunWhenReady:()=>{}},document:{dispatchEvent:()=>{}},CustomEvent:class {}};
runInNewContext(hover.replace('export function initHoverPrimitive','function initHoverPrimitive'),sandbox);
const link={dataset:{},children:[],textContent:'Terms of Use',style:{},listeners:[],closest:selector=>selector.includes('[data-document-reader]'),addEventListener(type){this.listeners.push(type);}};
sandbox.initHoverPrimitive({querySelectorAll:()=>[link]});
assert.deepEqual(link.style,{},'General text hover must never override shared reader opacity');
assert.equal(link.listeners.length,0,'Reader hover remains CSS-owned');
console.log('PASS: standalone legal HTML, publication boundaries, dates and deterministic generation.');

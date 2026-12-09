import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Adapt the downloaded production bundle. Fail before writing if its layout changes.
const bundle = new URL('./assets/index-dRF-xINh.js', import.meta.url);
const worker = new URL('./sw.js', import.meta.url);
let code = readFileSync(bundle, 'utf8');
function replace(before, after) {
  if (!code.includes(before)) throw new Error('Missing bundle pattern: ' + before);
  code = code.replaceAll(before, () => after);
}

replace('var pc=Array.from({length:5},(e,t)=>t),mc=e=>pc.filter',
  'var habitIds=e=>e.names.map((_,id)=>id),activeIds=e=>habitIds(e).filter(id=>!e.archived?.[id]),pc=()=>activeIds(Q.month),mc=e=>habitIds(e).filter');
replace('()=>pc,Fa', 'pc,Fa');
replace('r=pc.map(e=>n.map(t=>Kc(e,t))),', '');
replace('r[G(t)][G(n)-1]', 'Kc(pc().indexOf(G(t)),G(n))');
replace('G(t)+1)*$.ring', 'pc().indexOf(G(t))+1)*$.ring');
replace('for(let e of pc){', 'for(let e of activeIds(n)){');
replace('new Path2D(Kc(e,i))', 'new Path2D(Kc(activeIds(n).indexOf(e),i))');
replace('e>=5', 'e>=this.month.names.length');
replace('t>=5||this.#F', 't>=this.month.names.length||this.#F');
replace('let t=this.month.names.findIndex(e=>!e.trim())', 'let t=this.month.names.findIndex((e,id)=>!e.trim()&&!this.month.archived?.[id])');
replace('Array.from({length:5},(e,n)=>t.targets', 'Array.from({length:t.names.length},(e,n)=>t.targets');
replace('c.names=c.names.map((e,t)=>Ls(s.names[t],16))', 'c.names=Array.from({length:s.names.length},(_,id)=>Ls(s.names[id],16))');
replace(',Array.isArray(s.targets)){let e=Array.from({length:5}', ',s.archived&&typeof s.archived===\x60object\x60&&(c.archived=Object.fromEntries(habitIds(c).filter(id=>s.archived[id]===true).map(id=>[id,true]))),Array.isArray(s.targets)){let e=Array.from({length:c.names.length}');
replace('([0-4])-(\\d{1,2})', '(\\d+)-(\\d{1,2})');
replace('!n||!s.marks[e]||i<1', '!n||+n[1]>=c.names.length||!s.marks[e]||i<1');
replace('(c.names.some(Boolean)||Object.keys(c.marks).length', '(c.archived||c.names.length!==5||c.names.some(Boolean)||Object.keys(c.marks).length');
replace('e.names.map((n,r)=>n.trim()?e.names[r]:t.names[r]??\x60\x60),r=Array.from({length:5}',
  'Array.from({length:Math.max(e.names.length,t.names.length)},(_,r)=>e.names[r]?.trim()?e.names[r]:t.names[r]??\x60\x60),r=Array.from({length:n.length}');
replace('i={names:n,marks:{...t.marks,...e.marks}}', 'i={names:n,marks:{...t.marks,...e.marks},archived:{...t.archived,...e.archived}}');
replace('let t=mc(this.month);', 'let t=mc(this.month).filter(id=>!this.month.archived?.[id]);');
replace('o=N(()=>mc(Q.month)),s=N(()=>Qo', 'o=N(()=>mc(Q.month).filter(id=>Q.day<Q.open||!Q.month.archived?.[id])),s=N(()=>Qo');
replace('e>=this.month.names.length)return!1;let n=this.block', 'e>=this.month.names.length||this.month.archived?.[e])return!1;let n=this.block');
replace('rename(e,t){', 'addHabit(){if(this.canEditSetup)this.#F(month=>month.names.push(\x60\x60))}archiveHabit(id){if(this.canEditSetup)this.#F(month=>{(month.archived??={})[id]=true})}rename(e,t){');
replace('ring:36,degreesPerDay:8,slots:31,rings:5', 'get ring(){return Math.min(36,180/Math.max(1,pc().length))},degreesPerDay:8,slots:31,get rings(){return pc().length}');
replace('Math.min($.rings-1,Math.max(0,t+r[0]))', 'pc()[Math.min($.rings-1,Math.max(0,pc().indexOf(t)+r[0]))]');
replace('var S=Xu(),C=z(S)', 'var S=Xu(),C=z(S)');
replace('K(\x60input\x60,n,e=>Q.rename(G(t),e.currentTarget.value)),J(e,n)}),k(S),',
  'K(\x60input\x60,n,e=>Q.rename(G(t),e.currentTarget.value)),J(e,n)}),k(S),installHabitControls(S,Q,Or,pc),');
code = "import { installHabitControls } from './habit-controls.js';\n" + code;

const hash = createHash('sha256').update(code).digest('hex');
const sw = readFileSync(worker, 'utf8').replace(
  /url:"assets\/index-dRF-xINh\.js",revision:(?:null|"[^"]+")/,
  'url:"assets/index-dRF-xINh.js",revision:"' + hash + '"},{url:"assets/habit-controls.js",revision:"' + hash + '"'
);
writeFileSync(bundle, code);
writeFileSync(worker, sw);

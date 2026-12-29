const $=s=>document.querySelector(s), bank=banks.find(b=>b.id===new URLSearchParams(location.search).get('subject'))||banks[0], Q=bank.items, chapters=bank.chapters, by=Object.fromEntries(Q.map(x=>[x.id,x])), key='zhixi.v1.'+bank.id
const empty=()=>({version:1,subject:bank.id,records:{},history:[],sessions:{},last:'',prefs:{dark:false,auto:true,delay:1.5,threshold:3,include:false}})
let db=empty(),notice='',timeout
function toast(msg){$('#toast').textContent=msg;clearTimeout(timeout);timeout=setTimeout(()=>$('#toast').textContent='',3200)}
function validate(d){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),id=v=>typeof v==='string'&&/^[\w-]{1,90}$/.test(v)&&!(v in Object.prototype)
 const validAnswer=v=>typeof v==='string'&&/^[A-Z]*$/.test(v)
 const bool=v=>typeof v==='boolean',nat=v=>Number.isSafeInteger(v)&&v>=0
 if(!obj(d)||d.subject!==bank.id||d.version!==1||!obj(d.sessions)||!obj(d.records)||!obj(d.prefs)||!Array.isArray(d.history))throw Error()
 const p=d.prefs
 if(![p.dark,p.auto,p.include].every(bool)||!Number.isFinite(p.delay)||p.delay<0.3||p.delay>60||!nat(p.threshold)||p.threshold<1||p.threshold>99)throw Error()
 for(const [k,r] of Object.entries(d.records))if(!id(k)||!obj(r)||![r.good,r.bad,r.streak,r.time,r.count].every(nat)||![r.star,r.cut,r.wrong,r.master].every(bool))throw Error()
 for(const h of d.history)if(!Array.isArray(h)||!nat(h[0])||!id(h[1])||!validAnswer(h[2])||![true,false,null].includes(h[3])||!/^\d{4}-\d\d-\d\d$/.test(h[4]))throw Error()
 for(const [k,s] of Object.entries(d.sessions)){
 if(!/^(seq|rand|fresh|star\d*|wrong\d*|ch\d+|flag\d*|one[\w-]+)$/.test(k)||!Array.isArray(s.ids)||new Set(s.ids).size!==s.ids.length||!s.ids.every(id)||!nat(s.pos)||!obj(s.done)||!validAnswer(s.pick)||!bool(s.end))throw Error()
 for(const [i,v] of Object.entries(s.done))if(!id(i)||!validAnswer(v))throw Error()
 }
 if(typeof d.last!='string'||d.last&&!Object.hasOwn(d.sessions,d.last))throw Error()
 // Older offline copies recorded these answers without grading them.
 for(const h of d.history){
  const x=by[h[1]],r=d.records[h[1]]
  if(h[3]!==null||!x?.special||!r)continue
  h[3]=x.a===h[2]
  if(h[3]){
   r.good++;r.streak++
   if(r.wrong&&r.streak>=p.threshold){r.master=true;r.wrong=false}
  }else{r.bad++;r.streak=0;r.master=false;r.wrong=true}
 }
 return d
}
let blocked=false
try{const raw=localStorage.getItem(key);if(raw)db=validate(JSON.parse(raw))}catch{blocked=true;notice='本地记录无法读取，已停止写入。请检查浏览器权限或导入备份。'}
function save(){
 try{if(blocked)throw Error();localStorage.setItem(key,JSON.stringify(db));return true}
 catch{toast('未能保存，请立即导出 JSON 备份');return false}
}
const rec=id=>db.records[id]||{}, ensure=id=>db.records[id]??={count:0,good:0,bad:0,time:0,streak:0,star:false,cut:false,wrong:false,master:false}
function day(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function master(r){if(r.wrong&&r.streak>=db.prefs.threshold){r.wrong=false;r.master=true;return true}}
function record(x,pick){
 const r=ensure(x.id),ok=x.a===pick
 r.count++;r.time=Date.now()
 if(ok===false){r.bad++;r.streak=0;r.wrong=true;r.master=false}
 if(ok){r.good++;r.streak++;if(master(r))toast('已掌握，已移出待复习列表')}
 db.history.push([r.time,x.id,pick,ok,day()])
 return ok
}
function pool(mode){
 const n=Number(mode.replace(/\D/g,''))
 return Q.filter(x=>{const r=rec(x.id)
 if(mode.startsWith('one'))return x.id===mode.slice(3)
 if(!db.prefs.include&&r.cut)return false
 if(mode.startsWith('ch'))return x.c===n
 if(mode.startsWith('wrong'))return r.wrong&&(!n||x.c===n)
 return mode.startsWith('star')?r.star&&(!n||x.c===n):mode==='fresh'?!r.count:mode.startsWith('flag')?x.special&&(!n||x.c===n):true}).map(x=>x.id)
}
function sync(mode,s){
 const ids=pool(mode),allowed=new Set(ids),old=s.ids[s.pos],seen=new Set(s.ids)
 s.ids=s.ids.filter(i=>by[i]&&(allowed.has(i)||mode==='fresh'&&s.done[i]&&(!rec(i).cut||db.prefs.include)))
 if(mode==='rand'){
 const extra=ids.filter(i=>!seen.has(i))
 for(let i=extra.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[extra[i],extra[j]]=[extra[j],extra[i]]}
 s.ids.push(...extra)
 }else if(mode!=='fresh')s.ids=ids
 else s.ids.push(...ids.filter(i=>!seen.has(i)&&!s.done[i]))
 s.pos=s.ids.includes(old)?s.ids.indexOf(old):Math.min(s.pos,Math.max(s.ids.length-1,0))
 if(old!==s.ids[s.pos])s.pick=''
}
function fresh(mode){
 const ids=pool(mode)
 if(mode==='rand')for(let i=ids.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 return {ids,pos:0,done:{},pick:'',end:false}
}

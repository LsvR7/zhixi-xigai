const paths={
home:'M3 10 12 3l9 7v10H15v-6H9v6H3Z',stats:'M4 20v-7h3v7zM11 20V4h3v16zM18 20V9h3v11z',
ch:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
seq:'M9 6h12M9 12h12M9 18h12M3 5h1v2M3 12h2M3 18h2',rand:'M3 6h2q3 0 7 6t6 6h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-6q2-3 4-3h2m-3-3 3 3-3 3',
wrong:'M5 21h15V3H5q-2 0-2 2v14q0-2 2-2h15M9 8l5 5m0-5-5 5',star:'M12 2l3 6.5 7 1-5 5 1.3 7L12 18l-6.3 3.5L7 14.5l-5-5 7-1Z',
fresh:'M21 12a9 9 0 1 1-9-9m0 4v5l4 2m0-10h.1M20 8h.1',cut:'M5 19 18 6M3 14l7 7M6 17l-4 4M7 14 16 3l5-1-1 5L10 17',flag:'M12 3 1 21h22ZM12 9v5m0 3v.1',
settings:'M9 4l1-2h4l1 2 2 1 3 0 2 4-2 2v2l2 2-2 4h-3l-2 1-1 2h-4l-1-2-2-1H4l-2-4 2-2v-2L2 9l2-4h3ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',
date:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
go:'M5 12h14m-6-6 6 6-6 6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',check:'M4 12l5 5L20 6',x:'M6 6l12 12M6 18 18 6',target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.1'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>', B=(a,t,c='',dis=false)=>'<button data-a="'+a+'" class="'+c+'" '+(dis?'disabled':'')+'>'+t+'</button>',badge=k=>'<i class="'+k+'">'+icon(k)+'</i>',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pages={home:'学习首页',ch:'章节练习',stats:'学习统计',wrong:'错题本',star:'我的收藏',cut:'已斩题',flag:'专项复习',settings:'偏好设置'},modes={ch:'章节刷题',seq:'顺序刷题',rand:'随机刷题',wrong:'错题练习',star:'收藏练习',fresh:'未做题练习',flag:'专项复习'}
const nums='一 二 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五 十六 十七'.split(' '),chapter=c=>'第'+(nums[c-1]||c)+'章', label=m=>m.startsWith('ch')?chapter(+m.slice(2)):m.startsWith('wrong')?'错题练习':m.startsWith('one')?'单题回顾':modes[m.replace(/\d/g,'')]
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'0%',bar=(a,b)=>'<div class="bar"><div style="width:'+100*a/(b||1)+'%"></div></div>',done=x=>!!rec(x.id).count,amount=k=>Q.filter(x=>k==='flag'?x.special:rec(x.id)[k]).length
const main=$('main'),dlg=$('dialog')
let page='home',filter=0,archive=false,timer,active='',session
function theme(){document.documentElement.className=db.prefs.dark?'dark':''}
function nav(){
 theme()
 const link=k=>B('page:'+k,icon(k)+'<span>'+pages[k]+'</span>'+(['wrong','star','cut','flag'].includes(k)?'<small>'+amount(k)+'</small>':''),page===k?'sel':'')
 $('aside').innerHTML='<div class="brand"><img src="icon.png">知习<b>习概刷题</b></div><nav>'+['home','ch','stats'].map(link).join('')+'<em>我的题库</em>'+['wrong','star','cut','flag'].map(link).join('')+'</nav><footer>'+B('dark',icon(db.prefs.dark?'sun':'moon')+(db.prefs.dark?'浅色模式':'深色模式'))+link('settings')+'</footer>'
}
function chapterList(){
 return '<div class="card list">'+chapters.map((name,i)=>{
 let c=i+1,qs=Q.filter(x=>x.c===c),n=qs.filter(done).length
 return B('start:ch'+c,'<span class="num">'+String(c).padStart(2,'0')+'</span><strong>'+esc(name)+'</strong><small>'+n+' / '+qs.length+'</small>'+bar(n,qs.length)+icon('right'),'row')
 }).join('')+'</div>'
}
function title(t,r=''){return '<div class="line"><h2>'+t+'</h2>'+r+'</div>'}
function home(){
 const n=Q.filter(done).length,l=db.last,s=db.sessions[l],resume=s&&!s.end&&by[s.ids[s.pos]],correct=db.history.filter(h=>h[3]).length,total=db.history.filter(h=>h[3]!=null).length
 return '<section class="hero"><div><h2>'+esc(bank.name)+'</h2><div class="metrics"><div><small>已练习 / 总题数</small><b>'+n+' <sub>/ '+Q.length+'</sub></b></div><div><small>累计正确率</small><b>'+pct(correct,total)+'</b></div><div><small>今日刷题</small><b>'+db.history.filter(h=>h[4]===day()).length+' <sub>题</sub></b></div></div><div class="line">'+bar(n,Q.length)+'<small>'+pct(n,Q.length)+'</small></div>'+B(resume?'resume':'start:seq',(resume?'继续上次练习':'开始练习')+icon('go'),'primary')+(resume?'<small>'+label(l)+' · '+(s.pos+1)+'/'+s.ids.length+'</small>':'')+'</div></section>'+
 title('刷题模式')+'<div class="grid">'+Object.keys(modes).slice(0,6).map((m,i)=>B(m==='ch'?'page:ch':'start:'+m,badge(m)+'<div><strong>'+modes[m]+'</strong><small>'+[chapters.length+' 个章节','按题库顺序练习','打乱顺序不重复',pool('wrong').length+' 题待复习',pool('star').length+' 题已收藏',pool('fresh').length+' 题未练习'][i]+'</small></div>'+icon('right'),'card mode')).join('')+'</div>'+
 title('章节进度',B('page:ch','全部章节'+icon('right'),'text'))+chapterList()
}
function stats(){
 let n=Q.filter(done).length,h=db.history,g=h.filter(a=>a[3]).length,t=h.filter(a=>a[3]!==null).length
 let days=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()+i-6);let s=day(d);return [s.slice(5).replace('-','/'),h.filter(a=>a[4]===s).length]})
 return '<div class="summary">'+['题库总题数','已练习','未练习','总作答次数','累计正确率','待复习错题','已收藏','已斩题'].map((v,i)=>'<div class="card"><small>'+v+'</small><b>'+[Q.length,n,Q.length-n,h.length,pct(g,t),amount('wrong'),amount('star'),amount('cut')][i]+'</b></div>').join('')+'</div>'+title('每日刷题','<small>最近 7 天 · 作答次数</small>')+'<div class="card chart">'+days.map(([d,n])=>'<div>'+n+'<i style="height:'+(3+n*95/Math.max(1,...days.map(x=>x[1])))+'px"></i><small>'+d+'</small></div>').join('')+'</div><details><summary>查看全部日期</summary>'+Object.entries(h.reduce((d,a)=>(d[a[4]]=(d[a[4]]||0)+1,d),{})).reverse().map(([d,n])=>'<p>'+d+'　'+n+' 次</p>').join('')+'</details>'+title('章节进度')+chapterList()
}
function manage(){
 let list=Q.filter(x=>(!filter||x.c===filter)&&(page==='flag'?x.special:archive?rec(x.id).bad&&!rec(x.id).wrong:rec(x.id)[page]))
 return '<div class="tools"><select id="filter"><option value="0">全部章节</option>'+chapters.map((n,i)=>'<option value="'+(i+1)+'" '+(filter===i+1?'selected':'')+'>'+chapter(i+1)+' '+esc(n)+'</option>').join('')+'</select>'+(page==='wrong'?B('archive',archive?'待复习':'历史错题','soft'):'')+(!archive&&page!=='cut'?B('start:'+page+(filter?filter:''),'开始练习','primary',!list.length):'')+'</div>'+
 (page==='flag'?'<p>这 33 道题均按原题库答案判分，计入正确率和错题本。</p>':'')+
 (list.length?list.map(x=>{let r=rec(x.id);return '<div class="card entry"><small>'+chapter(x.c)+' · 章内第 '+x.k.split('.')[1]+' 题 · '+x.type+(r.cut?' · 已斩':'')+(r.master?' · 已掌握':'')+'</small><p>'+rich(x.q)+'</p>'+'<small>答错 '+(r.bad||0)+' 次　答对 '+(r.good||0)+' 次　'+(r.time?new Date(r.time).toLocaleString():'尚未作答')+'</small><div class="tools">'+B('start:one'+x.id,'单题练习','soft')+(page==='flag'?'':B('toggle:'+page+':'+x.id,archive?'重新加入':page==='cut'?'恢复题目':page==='star'?'取消收藏':'移除错题','text'))+'</div></div>'}).join(''):'<div class="card empty">'+badge(page)+'<h2>暂无'+(archive?'历史错题':pages[page].replace('我的','').replace('错题本','错题'))+'</h2>'+B('page:home','返回首页','soft')+'</div>')
}
function settings(quick=false){
 let p=db.prefs
 const toggle=(id,t)=>'<label>'+t+'<input type="checkbox" id="'+id+'" '+(p[id]?'checked':'')+'></label>',number=(id,t,min,max)=>'<label>'+t+'<input type="number" min="'+min+'" max="'+max+'" step="'+(min===1?1:0.1)+'" id="'+id+'" value="'+p[id]+'"></label>'
 return '<div class="card options">'+toggle('auto','答对后自动跳题')+number('delay','跳题等待时间（秒）',0.3,60)+number('threshold','错题连续答对几次后移出',1,99)+toggle('include','练习时包含已斩题')+toggle('dark','深色模式')+'</div>'+(quick?'':title('学习数据')+'<div class="card options"><p>数据保存在本浏览器，换设备或清理浏览器前请导出。导入会替换本科目记录和设置。</p><div class="tools">'+B('export','导出 JSON','primary')+B('import','导入 JSON','soft')+B('clear','清空学习数据','red')+'</div><input hidden id="file" type="file" accept=".json"></div>'+title('题库管理')+'<div class="tools">'+['cut','flag','star','wrong'].map(k=>B('page:'+k,pages[k]+' '+amount(k),'soft')).join('')+'</div>')
}
function render(top=true){
 clearTimeout(timer);nav()
 let dt=new Date()
 main.innerHTML='<div class="line head"><h1>'+pages[page]+'</h1>'+(page==='home'?'<small>'+icon('date')+(dt.getMonth()+1)+'月'+dt.getDate()+'日　星期'+'日一二三四五六'[dt.getDay()]+'</small>':'')+'</div>'+(notice?'<p class="warn">'+notice+'</p>':'')+({home,ch:chapterList,stats,settings}[page]||manage)()
 if(top)scrollTo(0,0)
}
// The bank is local and trusted. Other text is escaped, including all imported data.
function rich(s){return esc(s).replace(/&lt;math[\s\S]*?&lt;\/math&gt;/g,v=>v.replaceAll('&lt;','<').replaceAll('&gt;','>'))}
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
function start(m,reset=false,resume=false){
 let s=db.sessions[m]
 if(!s||s.end||reset||m.startsWith('one')&&!resume)s=fresh(m)
 else sync(m,s)
 if(!s.ids.length){s=fresh(m)}
 if(!s.ids.length)return toast('暂无可练习题目，请检查筛选或已斩题设置')
 if(!resume&&['wrong','star','fresh','flag'].some(k=>m.startsWith(k))&&s.ids.every(i=>s.done[i]))s=fresh(m)
 if(!s.ids.length)return toast('本轮已完成')
 active=m;session=db.sessions[m]=s;db.last=m;save();page='quiz';quiz()
}
function rate(s){
 let vals=Object.entries(s.done).filter(([id])=>by[id])
 return pct(vals.filter(([id,a])=>by[id].a===a).length,vals.length)
}
function quiz(top=true){
 clearTimeout(timer);nav()
 const s=session,id=s.ids[s.pos],x=by[id],r=rec(id),answer=s.done[id],sel=answer||s.pick,ok=answer===x?.a,multi=x?.type==='多选'
 const head='<div class="line qhead">'+B('page:home',icon('left')+'退出练习','text')+'<b>'+label(active)+'</b>'+B('more',icon('settings')+'设置','text')+'</div>'
 main.innerHTML=head+(s.end||!x?'<div class="card empty">'+badge('ch')+'<h2>本轮结束</h2><p>已答 '+Object.keys(s.done).length+' 题 · 正确率 '+rate(s)+'</p><div class="tools">'+(s.ids.length?B('map','查看答题卡','soft'):'')+B('restart','再练一轮','primary')+B('page:home','返回首页','soft')+'</div></div>':
 '<section class="card question"><div class="line"><b>'+(s.pos+1)+' / '+s.ids.length+'</b><small>本轮正确率 '+rate(s)+'</small>'+B('map',icon('grid')+'答题卡','text')+'</div>'+bar(s.pos+1,s.ids.length)+'<div class="meta"><b>'+x.type+'题</b>'+chapter(x.c)+' · '+esc(chapters[x.c-1])+'</div><h2>'+rich(x.q)+'</h2>'+
 x.o.map((v,i)=>{let l=letters[i],chosen=sel.includes(l),yes=answer&&x.a.includes(l),state=answer?(yes?'yes':chosen?'no':''):chosen?'picked':''
 return B('pick:'+l,'<b>'+l+'</b><span>'+rich(v)+'</span>'+(state?icon(state==='no'?'x':'check'):''),'choice '+state,!!answer)}).join('')+
 (answer?'<article class="'+(ok?'yes':'no')+'"><b>'+(ok?'回答正确　正确答案 ':'回答错误　正确答案 ')+x.a+'　你的选择 '+answer+'</b>'+'<p><strong>解析</strong>　'+rich(x.e)+'</p></article>':multi?B('submit','提交答案','primary submit',!sel):'')+
 '<div class="line actions">'+B('toggle:star:'+id,icon('star')+(r.star?'已收藏':'收藏'),r.star?'gold':'')+B('toggle:cut:'+id,icon('cut')+(r.cut?'恢复':'斩题'),'')+B('prev',icon('left')+'上一题','soft',!s.pos)+B('next',(s.pos===s.ids.length-1?'结束':'下一题')+icon('right'),'primary')+'</div></section><div class="line hint"><small>键盘 A–D 选择 · Enter 提交 · ← → 切题</small>'+B('auto','自动跳题 '+(db.prefs.auto?db.prefs.delay+' 秒':'已关'),'text')+'</div>')
 if(top)scrollTo(0,0)
}
function move(n){
 const s=session
 if(n<0)return
 s.end=n>=s.ids.length
 if(!s.end){if(s.pos!==n)s.pick='';s.pos=n}
 save();quiz()
}
function pick(l){
 const s=session,id=s.ids[s.pos],x=by[id]
 if(!x||s.end||s.done[id])return
 if(l&& !x.o[letters.indexOf(l)])return
 if(l&&x.type==='多选'){
 s.pick=s.pick.includes(l)?s.pick.replace(l,''):[...s.pick,l].sort().join('')
 save();quiz(false);return
 }
 if(!l&&!s.pick)return
 s.done[id]=l||s.pick;s.pick=''
 const ok=record(x,s.done[id]);save();quiz(false)
 if(ok&&db.prefs.auto){$('article')?.scrollIntoView({block:'nearest'});timer=setTimeout(()=>move(s.pos+1),db.prefs.delay*1000)}
 else $('article')?.scrollIntoView({block:'nearest'})
}
function popup(html){
 clearTimeout(timer);dlg.innerHTML=title('练习',B('close','关闭','text'))+html;dlg.showModal()
}
function toggle(field,id){
 let r=ensure(id);r[field]=!r[field]
 if(field==='wrong'){r.master=false;r.streak=0}
 if(page==='quiz'&&(field==='cut'&&r.cut&&!db.prefs.include||field==='star'&&active.startsWith('star')&&!r.star)){
 let s=session;s.ids.splice(s.pos,1);s.pick=''
 if(!s.ids.length)s.end=true
 s.pos=Math.min(s.pos,Math.max(0,s.ids.length-1))
 save();quiz();toast(field==='cut'?'已斩题，可在已斩题中恢复':'已取消收藏');return
 }
 save();page==='quiz'?quiz(false):render(false)
}
function act(str){
 const [cmd,v,id]=str.split(':'),s=session
 if(cmd!=='close'&&dlg.open)dlg.close()
 switch(cmd){
 case 'page':page=v;filter=0;archive=false;render();break
 case 'start':start(v);break
 case 'resume':start(db.last,false,true);break
 case 'prev':move(s.pos-1);break
 case 'next':move(s.pos+1);break
 case 'pick':pick(v);break
 case 'submit':pick();break
 case 'toggle':toggle(v,id);break
 case 'archive':archive=!archive;render();break
 case 'dark':db.prefs.dark=!db.prefs.dark;save();nav();if(page==='settings')render(false);break
 case 'auto':db.prefs.auto=!db.prefs.auto;save();quiz(false);break
 case 'map':popup('<p>答题卡 · 已答 '+Object.keys(s.done).length+' 题</p><div class="map">'+s.ids.map((i,n)=>B('jump:'+n,n+1,(n===s.pos?'current ':'')+(s.done[i]?s.done[i]===by[i].a?'yes':'no':'soft'))).join('')+'</div>');dlg.querySelector('.current')?.scrollIntoView({block:'center'});break
 case 'jump':move(+v);break
 case 'more':popup(settings(true)+'<br>'+B('restart','重新开始本轮','soft'));break
 case 'close':dlg.close();break
 case 'restart':if(s.end||confirm('重新开始本轮？历史记录会保留。'))start(active,true);break
 case 'export':{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='知习-'+bank.id+'-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);break}
 case 'import':$('#file').click();break
 case 'clear':if(confirm('清空本科目所有学习记录和设置？')&&confirm('清空后无法恢复，确定继续？')){db=empty();blocked=false;notice='';save();render()}break
 }}
document.onclick=e=>{let b=e.target.closest('button');if(b&&!b.disabled)act(b.dataset.a)}
document.onchange=async e=>{
 const t=e.target,k=t.id,p=db.prefs
 if(k==='filter'){filter=+t.value;render(false);return}
 if(k==='file'){
 try{let d=validate(JSON.parse(await t.files[0].text()));if(confirm('将用备份中的 '+d.history.length+' 条作答记录替换本地数据，继续？')&&confirm('确认覆盖当前数据？')){localStorage.setItem(key,JSON.stringify(d));db=d;blocked=false;notice='';render();toast('导入成功')}}catch{toast('导入失败，请检查备份格式、科目和可用空间')}t.value='';return
 }
 if(!Object.hasOwn(p,k))return
 if(!t.value||!t.validity.valid){t.value=p[k];return toast('请输入指定范围内的数字')}
 p[k]=t.type==='checkbox'?t.checked:+t.value
 if(k==='threshold')Object.values(db.records).forEach(master)
 save();nav()
 if(page==='quiz'){if(k==='include'){sync(active,session);session.end=!session.ids.length};save();quiz(false)}
}
document.onkeydown=e=>{
 if(page!=='quiz'||dlg.open||session.end||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toUpperCase()
 if(/^[A-D]$/.test(k))pick(k)
 else if(['ARROWLEFT','ARROWRIGHT','ENTER'].includes(k)){e.preventDefault();act(k==='ENTER'?'submit':k==='ARROWLEFT'?'prev':'next')}
}
window.onstorage=e=>{if(e.key===key)location.reload()}
render()
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>toast('离线缓存不可用'))


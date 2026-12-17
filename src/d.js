<script>
{
/* ================= the app: routing, create flow, tree page, wishes, gifts ================= */
const WP=window.WP,esc=WP.esc,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ART='https://claude.ai/artifact/3ephaLgs5DZZCjgH2f9u9y';let BASE=ART;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const INSP=["May your home be warm, your table full and your heart light this Christmas.","Wishing you a year of small joys: good coffee, long walks and people who make you laugh.","Thank you for being you. Merry Christmas, and here's to the best year yet.","I hope every wish you whispered this year finds its way back to you.","Sending you cosy nights, twinkling lights and all the love in the world.","You make every season brighter. Have the most magical Christmas.","May the new year bring you peace, health and plenty of reasons to smile.","Here's to more laughs, more adventures and more time together next year."];
const toast=(m,ms=3000)=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),ms)};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const CODECH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';const mkCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>CODECH[b%CODECH.length]).join('');
const ownerTitle=n=>{n=String(n||'').trim();return n?(/s$/i.test(n)?n+"' tree":n+"'s tree"):'A Christmas tree'};

/* ---------- sound ---------- */
let AC=null;const actx=()=>{try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC};
function tone(f,v,d,delay=0){const c=AC;if(!c)return;const t=c.currentTime+delay,g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(c.destination);[[f,1],[f*2.76,.3],[f*5.4,.1]].forEach(([fr,a])=>{const o=c.createOscillator(),og=c.createGain();o.frequency.value=fr;og.gain.value=a;o.connect(og).connect(g);o.start(t);o.stop(t+d+.05)})}
const sfx={tap(){tone(1320,.05,.25)},hang(){[784,988,1175,1568].forEach((f,i)=>tone(f,.07,.9,i*.07))},soft(){tone(660,.05,.5)},gift(){[523,659,784,1047].forEach((f,i)=>tone(f,.06,.8,i*.09))}};
/* O Christmas Tree, a traditional carol, as a music box */
const SEQ=[[392,1],[523,.75],[523,.25],[523,1.5],[587,.5],[659,.75],[659,.25],[659,1.5],[659,.5],[587,.5],[659,.5],[698,1],[494,1],[587,1],[523,2]];
let mus=false,musT=null;function setMusic(on){mus=on;$('#musBtn').setAttribute('aria-pressed',on);$('#musFun').setAttribute('aria-pressed',on);$('#iMus').setAttribute('aria-pressed',on);$('#iMus .t').textContent=on?'Music on':'Play music';clearTimeout(musT);if(on){actx();let i=0;const step=()=>{const [f,d]=SEQ[i++%SEQ.length];tone(f,.045,d*.9+.6);musT=setTimeout(step,d*520+(i%SEQ.length===0?900:0))};step()}}
$('#musBtn').onclick=()=>setMusic(!mus);$('#musFun').onclick=()=>setMusic(!mus);

/* ---------- snow ---------- */
let blizzard=false,snowOn=LS.get('wp-snow',true)!==false;{const c=$('#snow'),g=c.getContext('2d');let W,H,fl=[];const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rs();addEventListener('resize',rs);
 const mk=()=>({x:Math.random()*W,y:Math.random()*H,r:.8+Math.random()*2.4,s:.3+Math.random()*.9,w:Math.random()*6});for(let i=0;i<70;i++)fl.push(mk());
 if(!RM){const tick=()=>{g.clearRect(0,0,W,H);if(!snowOn){requestAnimationFrame(tick);return}const want=blizzard?320:70;while(fl.length<want)fl.push(mk());if(fl.length>want)fl.length=want;g.fillStyle='rgba(255,255,255,.8)';for(const f of fl){f.y+=f.s*(blizzard?2.4:1);f.w+=.01;f.x+=Math.sin(f.w)*.4+(blizzard?1.2:0);if(f.y>H+4){f.y=-4;f.x=Math.random()*W}if(f.x>W+4)f.x=-4;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()}requestAnimationFrame(tick)};tick()}}
const setSnow=on=>{snowOn=on;LS.set('wp-snow',on);$('#snowBtn').setAttribute('aria-pressed',on);$('#snowBtn').setAttribute('aria-label',on?'Turn snowfall off':'Turn snowfall on');$('#snow').style.opacity=on?1:0};setSnow(snowOn);
$('#snowBtn').onclick=()=>{setSnow(!snowOn);toast(snowOn?'Snowfall on':'Snowfall off',1600)};
$('#snowFun').onclick=()=>{if(!snowOn)setSnow(true);blizzard=!blizzard;$('#snowFun').setAttribute('aria-pressed',blizzard);if(RM)toast('Snow is paused because reduced motion is on.')};
$('#inspFun').onclick=async()=>{const t=INSP[Math.floor(Math.random()*INSP.length)];try{await navigator.clipboard.writeText(t);toast('Copied: '+t,5000)}catch(e){toast(t,6000)}};

/* ---------- sealed letters: RSA-OAEP wraps an AES-GCM key ---------- */
const CS=window.crypto&&crypto.subtle;const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function genKeys(){const k=await CS.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);return{pub:JSON.stringify(await CS.exportKey('jwk',k.publicKey)),priv:JSON.stringify(await CS.exportKey('jwk',k.privateKey))}}
async function seal(text,pub){const pk=await CS.importKey('jwk',JSON.parse(pub),{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);const ak=await CS.generateKey({name:'AES-GCM',length:256},true,['encrypt']);const iv=crypto.getRandomValues(new Uint8Array(12));const c=await CS.encrypt({name:'AES-GCM',iv},ak,new TextEncoder().encode(text));const raw=await CS.exportKey('raw',ak);const k=await CS.encrypt({name:'RSA-OAEP'},pk,raw);return JSON.stringify({k:b64(k),iv:b64(iv),c:b64(c)})}
async function unseal(s,priv){const o=JSON.parse(s);const pk=await CS.importKey('jwk',JSON.parse(priv),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);const raw=await CS.decrypt({name:'RSA-OAEP'},pk,unb(o.k));const ak=await CS.importKey('raw',raw,'AES-GCM',false,['decrypt']);return new TextDecoder().decode(await CS.decrypt({name:'AES-GCM',iv:unb(o.iv)},ak,unb(o.c)))}

/* ---------- storage: shared db when available, this browser otherwise ---------- */
let me={id:'local',canWrite:true,local:true},S=null;
function localStore(){const D=()=>Object.assign({trees:{},ornaments:{},gifts:{},keys:{}},LS.get('wp3',{}));const save=d=>{LS.set('wp3',d);subs.forEach(f=>f())};const subs=new Set();
 return{mine:async()=>D().trees[me.id]||null,save:async t=>{const d=D();d.trees[me.id]=t;save(d)},find:async c=>{const d=D();const k=Object.keys(d.trees).find(k=>d.trees[k].code===c);return k?{...d.trees[k],owner:k}:null},
  list:async()=>{const d=D();return Object.entries(d.trees).map(([k,t])=>({...t,owner:k}))},
  watchTree:(c,cb)=>{const f=()=>{const d=D();const k=Object.keys(d.trees).find(k=>d.trees[k].code===c);cb(k?{...d.trees[k],owner:k}:null)};subs.add(f);f();return()=>subs.delete(f)},
  watch:(kind,c,cb)=>{const f=()=>cb(Object.entries(D()[kind]).filter(([,v])=>v.tree===c).map(([id,v])=>({...v,id})));subs.add(f);f();return()=>subs.delete(f)},
  add:async(kind,o)=>{const d=D(),id=rid();d[kind][id]=o;save(d);return id},del:async(kind,id)=>{const d=D();delete d[kind][id];save(d)},
  key:async()=>D().keys[me.id]||null,setKey:async k=>{const d=D();d.keys[me.id]=k;LS.set('wp3',d)}}}
function dbStore(db){const tr=db.collection('trees');
 return{mine:async()=>{const s=await tr.doc(me.id).get();return s.exists?s.data():null},save:t=>tr.doc(me.id).set(t),
  find:async c=>{const q=await tr.where('code','==',c).limit(1).get();return q.docs[0]?{...q.docs[0].data(),owner:q.docs[0].id}:null},
  list:async()=>{const q=await tr.limit(60).get();return q.docs.map(d=>({...d.data(),owner:d.id}))},
  watchTree:(c,cb)=>tr.where('code','==',c).limit(1).onSnapshot(q=>cb(q.docs[0]?{...q.docs[0].data(),owner:q.docs[0].id}:null),()=>cb(undefined)),
  watch:(kind,c,cb)=>db.collection(kind).where('tree','==',c).onSnapshot(q=>cb(q.docs.map(d=>({...d.data(),id:d.id}))),()=>toast('Some wishes could not be loaded right now.')),
  add:async(kind,o)=>{const id=rid();await db.collection(kind).doc(id).set(o);return id},del:(kind,id)=>db.collection(kind).doc(id).delete(),
  key:async()=>{const s=await db.collection('data/users/'+me.id).doc('key').get();return s.exists?s.data():null},setKey:k=>db.collection('data/users/'+me.id).doc('key').set(k)}}

function apiStore(live){let id=LS.get('wp3-me',null);if(!id||!id.uid){const r=()=>Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('');id={uid:'u_'+r().slice(0,22),token:r()+r()};LS.set('wp3-me',id)}
 me={id:id.uid,canWrite:true,local:false,web:true};const H={'Content-Type':'application/json','X-User':id.uid,'X-Token':id.token};
 const call=async(m,u,b)=>{const r=await fetch(u,{method:m,headers:H,body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>null);if(!r.ok)throw new Error(j&&j.error||'Request failed');return j};
 const streams={};const listen=(code,f)=>{const k=code||'*';if(!streams[k]){const fs=new Set();let es=null;if(live){const open=()=>{es=new EventSource('/api/stream?tree='+encodeURIComponent(k));es.onmessage=()=>fs.forEach(x=>x());es.onerror=()=>{es.close();setTimeout(open,3000)}};open();streams[k]={fs,close:()=>es&&es.close()}}else{let v=null,tm=0;const tick=async()=>{if(!document.hidden){try{const r=await fetch('/api/version?tree='+encodeURIComponent(k),{cache:'no-store'});const n=(await r.json()).v;if(v!==null&&n!==v)fs.forEach(x=>x());v=n}catch(e){}}tm=setTimeout(tick,4000)};tick();streams[k]={fs,close:()=>clearTimeout(tm)}}}streams[k].fs.add(f);return()=>{streams[k].fs.delete(f);if(!streams[k].fs.size){streams[k].close();delete streams[k]}}};
 return{mine:()=>call('GET','/api/trees/'+id.uid),save:t=>call('PUT','/api/trees/'+id.uid,t),find:c=>call('GET','/api/find?code='+encodeURIComponent(c)),list:()=>call('GET','/api/trees'),
  watchTree:(c,cb)=>{const f=()=>call('GET','/api/find?code='+encodeURIComponent(c)).then(cb,()=>cb(undefined));f();return listen(c,f)},
  watch:(kind,c,cb)=>{const f=()=>call('GET',`/api/items/${kind}?tree=${encodeURIComponent(c)}`).then(cb,()=>{});f();return listen(c,f)},
  add:async(kind,o)=>(await call('POST','/api/items/'+kind,o)).id,del:(kind,i)=>call('DELETE',`/api/items/${kind}/${i}`),
  key:()=>call('GET','/api/key'),setKey:k=>call('PUT','/api/key',k)}}
const cleanTree=t=>t&&({name:String(t.name||'').slice(0,30),style:t.style==='painted'?'painted':'3d',color:WP.TCM[t.color]?t.color:'green',top:WP.TM[t.top]?t.top:'star',bg:WP.BM[t.bg]?t.bg:'window',code:String(t.code||'').slice(0,8),pub:typeof t.pub==='string'?t.pub.slice(0,2000):'',owner:String(t.owner||''),at:+t.at||0});
const cleanItem=(d)=>{const x=+d.x,y=+d.y,h=+d.h3,a=+d.a3;return{id:String(d.id),by:String(d.by||''),orn:WP.OM[d.orn]?d.orn:'red',wrap:WP.WM[d.wrap]?d.wrap:'red',x:isFinite(x)?Math.min(560,Math.max(40,x)):300,y:isFinite(y)?Math.min(690,Math.max(220,y)):520,h3:isFinite(h)?Math.min(.95,Math.max(.05,h)):.5,a3:isFinite(a)?a:0,from:String(d.from||'').slice(0,30),hide:!!d.hide,open:!!d.open,text:String(d.text||'').slice(0,1000),seal:typeof d.seal==='string'?d.seal.slice(0,4000):'',at:+d.at||0}};
const nameOf=w=>w.hide?'Anonymous':(w.from||'A friend');

/* ---------- 3D instance (one at a time) ---------- */
let G3=null;const kill3=()=>{if(G3){G3.dispose();G3=null}};
async function make3(host,opts){kill3();if(!WP.has3D())throw new Error('no webgl');await WP.load3D();kill3();G3=WP.create3D(host,opts);return G3}

/* ---------- views ---------- */
let view='',cur=null,wishes=[],gifts=[],unsub=[],myTree=null,priv=null,newId=null,ready=false;
const stopWatch=()=>{unsub.forEach(f=>{try{f()}catch(e){}});unsub=[]};
function show(v){document.body.classList.toggle('wizOn',v==='vCreate');['vHome','vCreate','vTree','vInvite'].forEach(id=>$('#'+id).hidden=id!==v);view=v;scrollTo(0,0)}
async function route(){const h=location.hash.slice(1);stopWatch();kill3();closeAll();place(null);
 if(h==='create'||h==='edit')return openWizard(h==='edit');
 const m=/^tree-([A-Z0-9]{4,8})$/i.exec(h);if(m){const c=m[1].toUpperCase();return(seenInv(c)||(myTree&&myTree.code===c))?openTree(c):openInvite(c)}
 openHome()}
addEventListener('hashchange',route);
$('#home').onclick=e=>{e.preventDefault();if(location.hash){history.replaceState(null,'',location.pathname+location.search);}route()};
const goMine=()=>{if(myTree)location.hash='tree-'+myTree.code;else location.hash='create'};
$('#mineBtn').onclick=goMine;$('#openMine').onclick=goMine;

/* home */
const SAMPLE=[['red',.62,-.5],['gold',.4,.35],['bell',.75,.55],['cane',.3,-.2],['heart',.5,.9],['flake',.2,-.9],['owl',.82,-.9],['blue',.55,.05],['ginger',.25,.7],['drop',.68,-.15]];
async function openHome(){show('vHome');const art=$('#heroSvg');const t={color:'green',top:'star',bg:'plain'};
 art.innerHTML=WP.miniScene(t,'h');
 if(WP.has3D()&&!RM){try{const g=await make3($('#heroT3'),{floorV:.885});if(view!=='vHome'||G3!==g)return;g.set({...t});g.setWishes(SAMPLE.map(([k,h,a],i)=>({id:'s'+i,orn:k,h3:h,a3:a,label:''})));g.setGifts(['red','green','blue','gold'].map((w,i)=>({id:'sg'+i,wrap:w,label:['Mum','Sam','Ivy','Raj'][i]})));g.start();art.innerHTML=''}catch(e){}}
 $('#openMine').hidden=!myTree;
 try{const list=(await S.list()).map(cleanTree).filter(t=>t&&t.code);$('#treesSec').hidden=!list.length;
  $('#trees').innerHTML=list.sort((a,b)=>(b.owner===me.id)-(a.owner===me.id)||b.at-a.at).map((t,i)=>`<a class="tcard" href="#tree-${esc(t.code)}"><div class="th"><svg viewBox="0 30 600 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${WP.miniScene(t,'c'+i)}</svg></div><b>${esc(ownerTitle(t.name))}</b><span>${t.owner===me.id?'Your tree':'Code '+esc(t.code)}</span></a>`).join('')}catch(e){$('#treesSec').hidden=true}}
$('#codeForm').onsubmit=e=>{e.preventDefault();const raw=$('#codeIn').value.trim();if(raw.length>30){try{const [uid,token]=atob(raw.replace(/\s+/g,'')).split('.');if(!/^u_[A-Za-z0-9_-]{8,60}$/.test(uid)||!token||token.length<16)throw 0;LS.set('wp3-me',{uid,token});toast('Access code accepted. Opening your tree…');setTimeout(()=>{location.hash='';location.reload()},700)}catch(er){toast('That access code does not look right. Check it and try again.')}return}const c=$('#codeIn').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){toast('Tree codes have 6 letters and numbers.');return}location.hash='tree-'+c};

/* ---------- create flow ---------- */
let wz=null,wi=0;
const STEPS=[{t:'What should we call you?',s:'It goes on your tree.'},{t:'Choose a tree style',s:'You can change it later in tree settings.'},{t:'Pick a colour'},{t:'Choose a tree topper'},{t:'Pick a background'}];
const WOPT=[null,null,()=>WP.TC,()=>WP.TOPS,()=>WP.BGS],WKEY=[null,'style','color','top','bg'];
function openWizard(edit){if(!me.canWrite){show('vHome');toast('You can view trees here. Ask the owner to share this page with you as an Editor to make your own.',5000);return}
 show('vCreate');wz=edit&&myTree?{...myTree}:{name:LS.get('wp3-name',''),style:WP.has3D()?'3d':'painted',color:'green',top:'star',bg:'window'};if(!WP.BM[wz.bg]||!WP.BM[wz.bg].photo)wz.bg='window';wz.edit=!!(edit&&myTree);wi=wz.edit?1:0;$('#wHd').textContent=wz.edit?'Edit tree':'New tree';wStep()}
function wLabel(){const L=WOPT[wi]&&WOPT[wi]();if(!L)return;const k=wz[WKEY[wi]],i=Math.max(0,L.findIndex(o=>o.k===k));$('#wSub').textContent=`${L[i].n} · ${i+1} / ${L.length}`;
 $$('#wBody .cth').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===k));const c=document.querySelector('#wBody .cth[aria-pressed=true]');if(c)c.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}
function wStep(){const st=STEPS[wi];$('#stepN').textContent=`${wi+1} / 5`;$('#wTitle').textContent=st.t;$('#wSub').textContent=st.s||'';$$('#prog i').forEach((e,i)=>e.classList.toggle('on',i<=wi));
 const AR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';$('#wNext').innerHTML=(wi<4?'Next':(wz.edit?'Save changes':'Save my tree'))+AR;
 const stage=wi>=2;$('#cStage').hidden=!stage;$('#wNm').hidden=!stage;$('#cMain').classList.toggle('mid',!stage);
 let h='';
 if(wi===0)h=`<div class="cin"><input id="wName" maxlength="30" placeholder="Your name" value="${esc(wz.name)}" autocomplete="given-name" aria-label="Your name"><span id="wCnt">${[...String(wz.name)].length} / 30</span></div><p class="hint" id="wHint">${wz.name.trim()?esc(ownerTitle(wz.name)):'&nbsp;'}</p>`;
 else if(wi===1){const op=(k,pic,label,sub,bdg)=>`<button type="button" class="op" data-v="${k}" aria-pressed="${k===wz.style}">${bdg?`<i class="bdg">${bdg}</i>`:''}<div class="pic">${pic}</div><span>${label}<small>${sub}</small></span></button>`;
  h=`<div class="styl" data-k="style">${op('painted',`<svg viewBox="70 150 460 600" aria-hidden="true">${WP.paintTree(wz.color,wz.top,{lo:1,pf:'sp'})}</svg>`,'Classic','Hand-painted')}${op('3d',`<img id="st3" alt="" style="width:100%;height:100%;object-fit:contain" src="${WP.tree3Icon||''}"${WP.tree3Icon?'':' hidden'}><svg id="st3s" viewBox="70 150 460 600" aria-hidden="true"${WP.tree3Icon?' hidden':''}>${WP.paintTree(wz.color,wz.top,{lo:1,pf:'s3'})}</svg>`,'3D','Rich light and depth','3D')}</div>${WP.has3D()?'':'<p class="hint" style="text-align:center">3D needs WebGL, which this browser doesn’t offer, so the classic tree will show.</p>'}`}
 else if(wi===2)h=`<div class="crow">${WP.TC.map(t=>`<button type="button" class="cth" data-v="${t.k}" aria-label="${t.n}"><i class="swc" style="background:radial-gradient(circle at 35% 30%,${t.c[3]},${t.c[2]} 35%,${t.c[1]} 70%,${t.c[0]})"></i></button>`).join('')}</div>`;
 else if(wi===3){h=`<div class="crow">${WP.TOPS.map(t=>`<button type="button" class="cth" data-v="${t.k}" aria-label="${t.n}">${WP.topIcons[t.k]?`<img src="${WP.topIcons[t.k]}" alt="">`:`<svg viewBox="-60 -60 120 120">${t.svg}</svg>`}</button>`).join('')}</div>`;
  if(WP.has3D()&&!RM)setTimeout(()=>WP.makeTopIcons(WP.TOPS.map(t=>t.k),(k,src)=>{const b=document.querySelector(`#wBody .cth[data-v="${k}"]`);if(b&&!b.querySelector('img'))b.innerHTML=`<img src="${src}" alt="">`}).catch(()=>{}),50)}
 else h=`<div class="crow">${WP.BGS.map(b=>`<button type="button" class="cth bgt" data-v="${b.k}" aria-label="${b.n}"><img src="${WP.bgURL(b.k,1)}" alt=""></button>`).join('')}</div>`;
 $('#wBody').innerHTML=h;wLabel();
 if(wi===0){const i=$('#wName');const upd=()=>{wz.name=i.value;$('#wCnt').textContent=`${[...i.value].length} / 30`;$('#wHint').innerHTML=i.value.trim()?esc(ownerTitle(i.value)):'&nbsp;';$('#wNext').disabled=!i.value.trim()};i.oninput=upd;upd();i.onkeydown=e=>{if(e.key==='Enter')$('#wNext').click()};setTimeout(()=>i.focus(),80)}
 else $('#wNext').disabled=false;
 if(wi===1){const box=$('#wBody .styl');box.onclick=e=>{const b=e.target.closest('.op');if(!b)return;wz.style=b.dataset.v;$$('#wBody .op').forEach(x=>x.setAttribute('aria-pressed',x===b));sfx.tap()};
  if(!WP.tree3Icon&&WP.has3D()&&!RM&&WP.snapTree)WP.snapTree(wz).then(src=>{WP.tree3Icon=src;const im=$('#st3');if(im){im.src=src;im.hidden=false;$('#st3s').hidden=true}}).catch(()=>{})}
 const row=$('#wBody .crow');if(row)row.onclick=e=>{const b=e.target.closest('.cth');if(!b)return;wz[WKEY[wi]]=b.dataset.v;sfx.tap();wLabel();wPrev()};
 if(stage)wPrev()}
function wCycle(d){const L=WOPT[wi]&&WOPT[wi]();if(!L)return;const k=WKEY[wi],i=Math.max(0,L.findIndex(o=>o.k===wz[k]));wz[k]=L[(i+d+L.length)%L.length].k;sfx.tap();wLabel();wPrev()}
$('#wL').onclick=()=>wCycle(-1);$('#wR').onclick=()=>wCycle(1);
{let sx=null;const st=$('#cStage');st.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});st.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)wCycle(dx<0?1:-1)},{passive:true})}
let wP3=null;
async function wPrev(){$('#wNm').textContent=ownerTitle(wz.name);const svg=$('#wSvg'),host=$('#wT3');
 if(wz.style==='3d'&&WP.has3D()){const live=G3&&wP3===G3;svg.innerHTML=WP.bgSVG(wz.bg,'p')+(live?'':`<g id="wPh" opacity=".5">${WP.paintTree(wz.color,wz.top,{lo:1,pf:'q'})}</g>`);host.hidden=false;
  if(!live){try{const g=await make3(host,{floorV:.885});if(view!=='vCreate'||G3!==g)return;wP3=g;wP3.start()}catch(e){wz.style='painted';host.hidden=true;return wPrev()}}
  if(G3===wP3){wP3.set({color:wz.color,top:wz.top,bg:wz.bg});const ph=$('#wPh');if(ph)ph.remove()}}
 else{host.hidden=true;if(wP3){kill3();wP3=null}svg.innerHTML=WP.bgSVG(wz.bg,'p')+WP.paintTree(wz.color,wz.top,{pf:'p'})}}
const wExit=()=>{kill3();wP3=null;history.length>1?history.back():(location.hash='')};
$('#wBack').onclick=()=>{if(wi>(wz.edit?1:0)){wi--;wStep()}else wExit()};
$('#wClose').onclick=wExit;
$('#wNext').onclick=()=>{actx();if(wi===0&&!String(wz.name).trim()){$('#wName').focus();return}
 if(wi<4){wi++;wStep();return}
 if(!wz.edit&&me.web)return openOv('saveOv');saveTree()};
$('#saveGuest').onclick=()=>{closeAll();saveTree()};
const accCode=()=>{const id=LS.get('wp3-me',null);return id&&id.uid?btoa(id.uid+'.'+id.token).replace(/=+$/,''):''};
async function saveTree(){const b=$('#wNext');b.disabled=true;b.textContent='Planting your tree…';
 try{let pub=wz.edit?myTree.pub:'';if(!pub&&CS){const k=await genKeys();pub=k.pub;await S.setKey({priv:k.priv});priv=k.priv}
  const t={name:String(wz.name).trim().slice(0,30),style:wz.style,color:wz.color,top:wz.top,bg:wz.bg,code:wz.edit?myTree.code:mkCode(),pub,at:Date.now()};
  const sv=await S.save(t);if(sv&&sv.code)t.code=sv.code;LS.set('wp3-name',t.name);LS.set('wp3-tree',t);myTree=cleanTree({...t,owner:me.id});$('#mineBtn').hidden=false;sfx.hang();
  const wasEdit=wz.edit;kill3();wP3=null;location.hash='tree-'+t.code;if(!wasEdit)setTimeout(openReady,500);else toast('Your tree is updated.')}
 catch(e){toast(e&&e.message&&e.message!=='Request failed'&&!/fetch|network/i.test(e.message)?e.message:'Your tree could not be saved. Check your connection and try again.',6000)}
 b.disabled=false;b.innerHTML=(wz.edit?'Save changes':'Save my tree')+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}

/* ---------- tree page ---------- */
const isOwner=()=>cur&&cur.owner===me.id;
const healed={};function nf(){$('#vTree').classList.add('nf');$('#nfBox').hidden=false}
function openTree(code){show('vTree');$('#vTree').classList.remove('nf');$('#nfBox').hidden=true;cur=null;wishes=[];gifts=[];$('#tName').textContent='Opening the tree…';$('#tCount').hidden=true;$('#scene').innerHTML='';$('#front').innerHTML='';$('#gifts').innerHTML='';$('#acts').hidden=true;$('#ownerActs').hidden=true;$('#friendActs').hidden=true;$('#tNote').textContent='';
 let first=true;
 unsub.push(S.watchTree(code,t=>{if(t===undefined){$('#tName').textContent='This tree could not be loaded';return}
  if(!t){const mine=LS.get('wp3-tree',null);
   if(mine&&mine.code===code&&me.web&&!healed[code]){healed[code]=1;S.save(mine).then(sv=>{const c=sv&&sv.code||code;myTree=cleanTree({...mine,code:c,owner:me.id});LS.set('wp3-tree',myTree);if(c!==code)location.hash='tree-'+c;else openTree(code)}).catch(()=>nf());return}
   return nf()}
  $('#vTree').classList.remove('nf');$('#nfBox').hidden=true;
  const prev=cur;cur=cleanTree(t);if(first||!prev||prev.style!==cur.style||prev.color!==cur.color||prev.top!==cur.top||prev.bg!==cur.bg)drawTree(first);first=false;renderHead();if(wantCompose){wantCompose=false;openCompose()}}));
 unsub.push(S.watch('ornaments',code,l=>{wishes=l.map(cleanItem).sort((a,b)=>a.at-b.at);renderWishes();renderHead()}));
 unsub.push(S.watch('gifts',code,l=>{gifts=l.map(cleanItem).sort((a,b)=>a.at-b.at);renderGifts()}))}
function renderHead(){if(!cur)return;$('#tName').textContent=ownerTitle(cur.name);const n=wishes.length;$('#tCount').hidden=false;$('#tCount span').textContent=n?`${n} ${n===1?'wish':'wishes'} on the tree`:'No wishes yet. Be the first!';
 $('#acts').hidden=false;$('#ownerActs').hidden=!isOwner();$('#friendActs').hidden=isOwner()||!me.canWrite;$('#ownLink').href=myTree?'#tree-'+myTree.code:'#create';$('#ownLink span').textContent=myTree?'Open my tree':'Create your own tree';$('#gTitle').textContent=`Gifts under ${cur.name||'the'}${cur.name?(/s$/i.test(cur.name)?"'":"'s"):''} tree`;
 $('#tNote').textContent=!me.canWrite?'You can read this tree. To hang a wish, ask its owner to share the page with you as an Editor.':me.local?'Preview mode: this tree is saved in this browser only.':'';
 document.title=ownerTitle(cur.name)+' · Wishing Pine'}
let mode='2d';
async function drawTree(first){const sc=$('#scene');const want3=cur.style==='3d'&&WP.has3D();
 sc.innerHTML=`<g id="bgL">${WP.bgSVG(cur.bg,'t')}</g><g id="tL"></g><g id="wl"></g><g id="pl"></g><g id="fx"></g>`;$('#front').innerHTML=`<defs>${WP.wrapDefs('g')}</defs><g id="gl"></g>`;
 if(want3){mode='3d';$('#t3').hidden=false;$('#load3').hidden=!!G3;$('#tL').innerHTML=G3?'':WP.paintTree(cur.color,cur.top,{lo:1,pf:'t'});$('#tL').style.opacity=.35;
  try{if(!G3)await make3($('#t3'),{interactive:true,floorV:.863,onTap:(k,id)=>k==='wish'?openRead(id):openGift(id)});if(view!=='vTree')return kill3();G3.set(cur);G3.start();$('#tL').innerHTML='';$('#load3').hidden=true}
  catch(e){$('#load3').hidden=true;$('#t3').hidden=true;mode='2d';toast('The 3D tree could not load here, so you’re seeing the painted one.');$('#tL').style.opacity=1;$('#tL').innerHTML=WP.paintTree(cur.color,cur.top,{pf:'t'})}}
 else{kill3();mode='2d';$('#t3').hidden=true;$('#load3').hidden=true;$('#tL').style.opacity=1;$('#tL').innerHTML=WP.paintTree(cur.color,cur.top,{pf:'t'})}
 renderWishes();renderGifts()}
function renderWishes(){if(!cur)return;
 if(mode==='3d'&&G3){G3.setWishes(wishes.map(w=>({id:w.id,orn:w.orn,h3:w.h3,a3:w.a3,label:nameOf(w)})),newId);newId=null;$('#wl')&&($('#wl').innerHTML='');return}
 const wl=$('#wl');if(!wl)return;
 wl.innerHTML=wishes.map((w,i)=>`<g class="it${w.id===newId?' new':''}" data-id="${esc(w.id)}" tabindex="0" role="button" aria-label="${esc('Wish from '+nameOf(w))}" transform="translate(${w.x} ${w.y})"><g class="dp"><g class="swy" style="animation-delay:${(-i*.7)%5}s"><path d="M0-44V-26" stroke="#e9dcc0" stroke-width="1.3" opacity=".8"/><g transform="translate(0 -4) scale(1.4)">${WP.OM[w.orn].svg}</g></g></g><text class="lab" y="50">${esc(nameOf(w).slice(0,14))}</text><circle class="hit" r="30"/></g>`).join('');newId=null}
$('#scene').addEventListener('click',e=>{const it=e.target.closest('.it');if(it&&!placing)openRead(it.dataset.id)});
$('#scene').addEventListener('keydown',e=>{const it=e.target.closest('.it');if(it&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openRead(it.dataset.id)}});
const SL=[[-160,818,74,54],[150,822,66,60],[-62,842,60,44],[66,846,80,40],[-232,846,54,64],[232,842,58,50],[-108,778,48,40],[118,782,52,42],[0,800,56,46]];
const xmas=()=>{const n=new Date();let y=n.getFullYear();const c=new Date(y,11,25);if(n>new Date(y,11,26))return{open:true,days:0};const d=Math.ceil((c-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);return{open:d<=0,days:Math.max(0,d)}};
function renderGifts(){if(!cur)return;const X=xmas();
 $('#days').innerHTML=X.open?'<b>Merry Christmas!</b><span>The gifts are open. Tap one to read it.</span>':`<b>${X.days}</b><span>${X.days===1?'day':'days'} until the gifts open on Christmas Day</span>`;
 $('#gifts').innerHTML=gifts.length?gifts.map(g=>`<button type="button" class="gc" data-id="${esc(g.id)}"><svg viewBox="-6 -24 92 104" aria-hidden="true"><defs>${WP.wrapDefs('c'+esc(g.id))}</defs>${WP.giftSVG(g.wrap,8,76,64,50,'c'+esc(g.id))}</svg>${esc(nameOf(g))}<small>${X.open?'Tap to open':'Opens on Christmas'}</small></button>`).join(''):`<div class="empty" style="grid-column:1/-1">No gifts yet. Leave one with a note inside.</div>`;
 if(mode==='3d'&&G3){G3.setGifts(gifts.map((g,i)=>({id:g.id,wrap:g.wrap,label:nameOf(g),n:i})));return}
 const gl=$('#gl');if(!gl)return;const order=gifts.slice(0,SL.length).map((g,i)=>({g,s:SL[i]})).sort((a,b)=>a.s[1]-b.s[1]);
 gl.innerHTML=order.map(({g,s})=>`<g style="pointer-events:auto;cursor:pointer" data-id="${esc(g.id)}">${WP.giftSVG(g.wrap,300+s[0]-s[2]/2,s[1],s[2],s[3],'g')}</g>`).join('')}
$('#gifts').onclick=e=>{const b=e.target.closest('.gc');if(b)openGift(b.dataset.id)};
$('#front').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b&&!placing)openGift(b.dataset.id)});

/* ---------- sheets ---------- */
function openOv(id){$$('.ov').forEach(o=>{if(o.id!==id)o.hidden=true});const o=$('#'+id);o.hidden=false;const f=o.querySelector('textarea,input:not([readonly]),[data-close]');setTimeout(()=>f&&matchMedia('(min-width:760px)').matches&&f.focus(),60)}
function closeAll(){$$('.ov').forEach(o=>o.hidden=true);killOV()}
$$('.ov').forEach(o=>{o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-close]')){o.hidden=true;if(o.id==='compose')killOV()}})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeAll();if(placing)place(null)}});

/* compose a wish */
let draft=null,inspI=Math.floor(Math.random()*INSP.length);
const dear=()=>`Dear ${cur&&cur.name?cur.name:'friend'},`;
function openCompose(){if(!cur)return;if(!me.canWrite){toast('To hang a wish, ask the tree’s owner to share this page with you as an Editor.',5000);return}
 draft=draft&&draft.tree===cur.code?draft:{tree:cur.code,text:'',from:LS.get('wp3-name',''),hide:false,open:true,orn:'red'};
 const nm=cur.name||'a friend';$('#cTitle').textContent='A wish for '+nm;$$('#compose .toName').forEach(e=>e.textContent='To '+ownerTitle(cur.name));$('#cDear').textContent=dear();$('#cText').value=draft.text;$('#cFrom').value=draft.from;$('#cHide').checked=draft.hide;$('#cOpen').checked=draft.open;cStep(1);upd();hints();openOv('compose')}
let cs=1,OV3=null;const killOV=()=>{if(OV3){try{OV3.dispose()}catch(e){}OV3=null}$('#ostage').classList.remove('has3')};
const NEXT=['Choose a decoration','Review your wish','Send wish'];
function cStep(n){cs=n;[1,2,3].forEach(i=>$('#cStep'+i).hidden=i!==n);$$('#compose .steps i').forEach((e,i)=>e.classList.toggle('on',i<n));$('#cStepN').textContent=n+' / 3';
 $('#cNext').innerHTML=esc(NEXT[n-1])+'<svg viewBox="0 0 24 24" aria-hidden="true" style="width:20px;height:20px"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 $('#compose .pbody').scrollTop=0;if(n===2)renderOrns();else killOV();if(n===3)renderReview();upd()}
async function orn3(){if(OV3||RM||!WP.has3D())return;try{await WP.load3D();if(cs!==2||$('#compose').hidden||OV3)return;OV3=WP.create3D($('#o3'),{viewer:true});OV3.showOrn(draft.orn);OV3.start();$('#ostage').classList.add('has3')}catch(e){killOV()}}
const LOCK='<rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/>',EYE='<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/>';
function renderReview(){const nm=cur&&cur.name||'the owner';$('#rvOrn').innerHTML='<path d="M0-26V-17" stroke="#e9dcc0" stroke-width="1"/>'+WP.OM[draft.orn].svg;$('#rvDear').textContent=dear();$('#rvBody').textContent=draft.text.trim();
 const who=draft.hide?'Anonymous':draft.from.trim();$('#rvFrom').textContent='From, '+who;$('#rvWho').textContent=draft.hide?'Your name is hidden':'From '+who;
 $('#rvLock').innerHTML=draft.open?EYE:LOCK;$('#rvVis').textContent=draft.open?'Everyone on the tree can read':'Only '+nm+' can read'}
$('#rvEdit').onclick=()=>cStep(1);
function upd(){const v=$('#cText').value;$('#cCount').textContent=v.length+'/1000';$('#cNext').disabled=cs===1&&!v.trim()}
function hints(){const o=cur&&cur.name||'the owner';$('#openHint').textContent=$('#cOpen').checked?'Everyone who opens this tree can read it.':`Sealed: only ${o} can read it.`;$('#hideHint').textContent=$('#cHide').checked?'Your ornament will say Anonymous.':'Your name shows under your ornament.'}
$('#cText').oninput=()=>{draft.text=$('#cText').value;upd()};$('#cFrom').oninput=()=>{draft.from=$('#cFrom').value};
$('#cHide').onchange=()=>{draft.hide=$('#cHide').checked;hints()};$('#cOpen').onchange=()=>{draft.open=$('#cOpen').checked;hints()};
$('#inspBtn').onclick=()=>{inspI=(inspI+1)%INSP.length;$('#cText').value=draft.text=INSP[inspI];upd();sfx.tap()};
$('#cNext').onclick=()=>{if(cs===1){if(!draft.text.trim())return;if(!draft.from.trim()&&!draft.hide){toast('Add your name, or turn on Hide my name.');$('#cFrom').focus();return}cStep(2)}else if(cs===2)cStep(3);else sendWish()};
$('#cBack').onclick=()=>{if(cs>1)cStep(cs-1);else{closeAll()}};
const OGRP=[['Classic','Glass baubles and bells',['red','gold','blue','silver','bell','drop','finial','star']],['Cosy','Felt, wood and sweets',['heart','ginger','cane','stocking','gift','cone','wreath']],['Friends','Little winter characters',['snowman','owl','flake']]];
function renderOrns(){const tile=k=>{const o=WP.OM[k];if(!o)return'';const ic=WP.icons[k];return`<button type="button" class="orn" data-k="${k}" aria-pressed="${k===draft.orn}" aria-label="${esc(o.n)}" title="${esc(o.n)}">${ic?`<img src="${ic}" alt="">`:`<svg viewBox="-24 -24 48 48" aria-hidden="true">${o.svg}</svg>`}</button>`};
 const seen=new Set(OGRP.flatMap(g=>g[2]));const rest=WP.ORN.map(o=>o.k).filter(k=>!seen.has(k));
 $('#orns').innerHTML=OGRP.map(([t,sub,ks],i)=>`<section class="ogrp"><h4>${t}<small>${sub}</small></h4><div class="orow">${ks.concat(i===OGRP.length-1?rest:[]).map(tile).join('')}</div></section>`).join('');prevO();orn3();
 if(WP.has3D()&&!RM)WP.makeIcons(WP.ORN.map(o=>o.k),(k,src)=>{const b=document.querySelector(`#orns .orn[data-k="${k}"]`);if(b&&!b.querySelector('img'))b.innerHTML=`<img src="${src}" alt="">`}).catch(()=>{})}
function prevO(){const o=WP.OM[draft.orn];$('#cPrevSvg').innerHTML=o.svg;$('#cPrevName').textContent=o.n;if(OV3)OV3.showOrn(draft.orn)}
$('#orns').onclick=e=>{const b=e.target.closest('.orn');if(!b)return;draft.orn=b.dataset.k;$$('#orns .orn').forEach(x=>x.setAttribute('aria-pressed',x===b));prevO();sfx.tap()};
$('#wishBtn').onclick=()=>{actx();openCompose()};

/* send: hang the wish at a free spot, then show the decorated tree */
async function sendWish(){const b=$('#cNext');if(b.disabled||!cur)return;b.disabled=true;const d=draft;const text=d.text.trim().slice(0,1000);
 const [x,y]=freeSpot();const [h3,a3]=WP.to3D(x,y);
 const o={tree:cur.code,by:me.id,orn:d.orn,x,y,h3:+h3.toFixed(4),a3:+a3.toFixed(4),from:d.hide?'':d.from.trim().slice(0,30),hide:d.hide,open:d.open,text:'',seal:'',at:Date.now()};
 try{if(d.open||!cur.pub||!CS)o.text=text;else o.seal=await seal(text,cur.pub);if(!d.open&&!o.seal)o.open=true,o.text=text;
  const id=await S.add('ornaments',o);newId=id;const mine=LS.get('wp3-mine',{});mine[id]=text;LS.set('wp3-mine',mine);if(d.from.trim())LS.set('wp3-name',d.from.trim());
  draft=null;closeAll();sfx.hang();if(mode==='3d'||me.local)renderWishes();burst(x,y);openDone(o,text)}
 catch(e){toast(e&&e.message&&e.message!=='Request failed'&&!/fetch|network/i.test(e.message)?e.message:'Your wish could not be sent. Check your connection and try again.',6000)}b.disabled=false}
function pcMark(code,open){const d=new Date(),day=d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}).toUpperCase(),yr=d.getFullYear();
 const wav=[0,1,2,3].map(i=>`<path d="M112 ${36+i*11}q10-6 20 0t20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#3b332c" stroke-width="1.6" opacity=".75"/>`).join('');
 return`<defs><path id="pcArc" d="M60 60m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs>${wav}
 <g fill="none" stroke="#3b332c"><circle cx="60" cy="60" r="48" stroke-width="1.6"/><circle cx="60" cy="60" r="30" stroke-width="1"/></g>
 <text font-family="Plus Jakarta Sans,sans-serif" font-size="9.5" font-weight="700" letter-spacing="2.2" fill="#3b332c"><textPath href="#pcArc" startOffset="0">WISHING PINE · TREE ${esc(code||'')} ·</textPath></text>
 <text x="60" y="57" text-anchor="middle" font-family="Instrument Serif,Georgia,serif" font-size="17" fill="#3b332c">${esc(day)}</text><text x="60" y="72" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-size="9" font-weight="700" letter-spacing="1.5" fill="#3b332c">${yr}</text>
 <g transform="translate(176 74) rotate(-8)"><ellipse rx="70" ry="38" fill="#8e1f2c"/><ellipse rx="64" ry="32" fill="none" stroke="#f1e6d8" stroke-width="1.2"/>
 <text y="-14" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-size="8.5" font-weight="700" letter-spacing="1.8" fill="#f1e6d8">WISHING PINE</text>
 <text y="7" text-anchor="middle" font-family="Caveat,cursive" font-size="23" font-weight="700" fill="#fbf3e6">${open?'With love':'Sealed wish'}</text>
 <path d="M-34 14H34" stroke="#f1e6d8" stroke-width=".8"/><text y="25" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-size="7" font-weight="700" letter-spacing="1.4" fill="#f1e6d8">${open?'OPEN ON THE TREE':'FOR THE OWNER ONLY'}</text></g>`}
function openDone(o,text){const nm=cur.name||'your friend';const bg=WP.BM[cur.bg]&&WP.BM[cur.bg].photo?cur.bg:'window';
 $('#pcBg').style.backgroundImage=`url(${WP.bgURL(bg)})`;
 $('#pcScene').innerHTML=WP.miniScene({...cur,bg},'pc');
 const ic=WP.icons&&WP.icons[o.orn];$('#pcOrn').innerHTML=ic?`<img src="${ic}" alt="">`:`<svg viewBox="-24 -26 48 50" aria-hidden="true">${WP.OM[o.orn].svg}</svg>`;
 $('#pcText').textContent=(text||'').trim()||'Merry Christmas!';$('#pcTo').textContent=nm;$('#pcFrom').textContent=o.hide||!o.from?'Anonymous':o.from;
 $('#pcMark').innerHTML=pcMark(cur.code,o.open);
 $('#doneP').textContent=o.open?`Your wish is on ${ownerTitle(cur.name)}. Everyone who visits can read it.`:`Your wish is on ${ownerTitle(cur.name)}, sealed so only ${nm} can read it.`;
 $('#doneMine').hidden=isOwner();$('#doneMine').textContent=myTree?'Open my tree':'Create my own tree';$('#doneBack').textContent='See '+ownerTitle(cur.name);openOv('doneOv')}
$('#doneMine').onclick=()=>{closeAll();location.hash=myTree?'tree-'+myTree.code:'create'};

/* invitation: the first screen a friend sees */
let wantCompose=false,musTouched=false,invCode=null;
const seenInv=c=>{try{return sessionStorage.getItem('wp-inv-'+c)==='1'}catch(e){return false}};const markInv=c=>{try{sessionStorage.setItem('wp-inv-'+c,'1')}catch(e){}};
async function openInvite(code){show('vInvite');invCode=code;$('#iTitle').textContent='Opening the invitation';$('#iLead').textContent='One moment while the tree loads.';$('#iCount span').textContent='Counting wishes';$('#iSvg').innerHTML='';
 let t;try{t=await S.find(code)}catch(e){t=undefined}if(view!=='vInvite'||invCode!==code)return;
 if(!t||t.owner===me.id){markInv(code);return openTree(code)}
 const tr=cleanTree(t),nm=tr.name||'Your friend';
 $('#iTitle').innerHTML=`Decorate <em>${esc(ownerTitle(tr.name).replace(/ tree$/,''))}</em> Christmas tree`;
 $('#iLead').textContent=`${nm} is collecting Christmas wishes. Write one, choose a decoration and hang it on the tree.`;
 document.title='Decorate '+ownerTitle(tr.name)+' · Wishing Pine';
 $('#iSvg').innerHTML=WP.miniScene(tr,'i');let g=null,ws=[];
 const put=()=>{if(g)g.setWishes(ws.map(w=>({id:w.id,orn:w.orn,h3:w.h3,a3:w.a3,label:''})))};
 unsub.push(S.watch('ornaments',code,l=>{ws=l.map(cleanItem);const n=ws.length;$('#iCount span').textContent=n?`${n} ${n===1?'wish':'wishes'} on the tree`:'Be the first to hang a wish';$('#iTag').textContent=n?'Live tree':'Waiting for wishes';put()}));
 if(tr.style==='3d'&&WP.has3D()&&!RM){try{const gg=await make3($('#iT3'),{floorV:.885});if(view!=='vInvite'||G3!==gg)return;g=gg;g.set(tr);put();g.start();$('#iSvg').innerHTML=WP.bgSVG(tr.bg,'i')}catch(e){}}}
$('#vInvite').addEventListener('pointerdown',e=>{if(!musTouched&&!mus&&!e.target.closest('#iMus')){musTouched=true;setMusic(true)}});
$('#iMus').onclick=()=>{musTouched=true;setMusic(!mus)};
const leaveInvite=compose=>{const c=invCode;if(!c)return;markInv(c);stopWatch();kill3();wantCompose=compose;actx();openTree(c)};
$('#iWish').onclick=()=>leaveInvite(true);$('#iView').onclick=()=>leaveInvite(false);

/* place on the tree */
let placing=false,pend=null;
function freeSpot(){for(let i=0;i<150;i++){const x=70+Math.random()*460,y=260+Math.random()*420;if(!WP.inTree(x,y))continue;if(wishes.every(w=>Math.hypot(w.x-x,w.y-y)>(i<100?64:40)))return[x|0,y|0]}return[300,560]}
function place(k){placing=!!k;$('#placeBar').hidden=!k;$('#stage').classList.toggle('placing',!!k);$('#acts').style.visibility=k?'hidden':'';
 if(mode==='3d'&&G3){G3.place(k,k?(draft.hide?'Anonymous':draft.from.trim()):null);$('#placeTxt').textContent='Drag your ornament onto the tree. Spin it to reach the back.';if(k){sfx.tap();$('#stage').scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}return}
 const pl=$('#pl');if(!pl)return;if(!k){pl.innerHTML='';pend=null;return}
 const [x,y]=freeSpot();pend={x,y};$('#placeTxt').textContent='Drag your ornament to a spot on the tree.';drawPend();sfx.tap();$('#stage').scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}
function drawPend(){const ok=WP.inTree(pend.x,pend.y);$('#pl').innerHTML=`<g class="pend${ok?'':' out'}" transform="translate(${pend.x} ${pend.y})"><circle class="ring" r="36"/><g transform="translate(0 -4) scale(1.25)">${WP.OM[draft.orn].svg}</g><text class="lab" y="50">${esc(draft.hide?'Anonymous':draft.from.trim()||'You')}</text><circle class="hit" r="44"/></g>`;$('#pHang').disabled=!ok}
{let drag=false;const sc=$('#scene');const pt=e=>{const p=sc.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(sc.getScreenCTM().inverse())};
 sc.addEventListener('pointerdown',e=>{if(!placing||mode==='3d'||!pend)return;const p=pt(e);if(Math.hypot(p.x-pend.x,p.y-pend.y)<80||WP.inTree(p.x,p.y)){drag=true;sc.setPointerCapture(e.pointerId);pend={x:p.x|0,y:p.y|0};drawPend()}});
 sc.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(e);pend={x:Math.max(40,Math.min(560,p.x|0)),y:Math.max(220,Math.min(700,p.y|0))};drawPend()});
 const end=()=>{drag=false};sc.addEventListener('pointerup',end);sc.addEventListener('pointercancel',end)}
$('#pCancel').onclick=()=>place(null);
$('#pHang').onclick=async()=>{let x,y,h3,a3;
 if(mode==='3d'&&G3){const p=G3.placed();if(!p)return;h3=p.h3;a3=p.a3;[x,y]=WP.to2D(h3,a3)}else{if(!pend||!WP.inTree(pend.x,pend.y))return;x=pend.x;y=pend.y;[h3,a3]=WP.to3D(x,y)}
 const b=$('#pHang');b.disabled=true;const d=draft;const text=d.text.trim().slice(0,1000);
 const o={tree:cur.code,by:me.id,orn:d.orn,x,y,h3:+h3.toFixed(4),a3:+a3.toFixed(4),from:d.hide?'':d.from.trim().slice(0,30),hide:d.hide,open:d.open,text:'',seal:'',at:Date.now()};
 try{if(d.open||!cur.pub||!CS)o.text=text;else o.seal=await seal(text,cur.pub);
  if(!d.open&&!o.seal)o.open=true,o.text=text;
  const id=await S.add('ornaments',o);newId=id;const mine=LS.get('wp3-mine',{});mine[id]=text;LS.set('wp3-mine',mine);if(d.from.trim())LS.set('wp3-name',d.from.trim());
  draft=null;place(null);sfx.hang();burst(x,y);toast(d.open?'Your wish is on the tree!':'Your sealed wish is on the tree. Only '+(cur.name||'the owner')+' can read it.',3800);
  if(mode==='3d'||me.local)renderWishes()}
 catch(e){toast('Your wish could not be hung. Check your connection and try again.',4500)}b.disabled=false};
function burst(x,y){const fx=$('#fx');if(!fx||mode==='3d')return;let s='';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;s+=`<circle class="spark" cx="${(x+Math.cos(a)*36).toFixed(1)}" cy="${(y+Math.sin(a)*36).toFixed(1)}" r="${3+i%3}" fill="${i%2?'#f2c35b':'#fff'}" style="animation-delay:${i*.02}s"/>`}fx.innerHTML=s;setTimeout(()=>fx.innerHTML='',1200)}

/* read a wish or gift */
let reading=null;
async function letterBody(w){const mine=LS.get('wp3-mine',{});if(w.open)return{text:w.text};if(isOwner()){if(!w.seal)return{text:w.text||''};try{if(!priv){const k=await S.key();priv=k&&k.priv}if(!priv)throw 0;return{text:await unseal(w.seal,priv)}}catch(e){return{err:'This letter is sealed with a key this browser does not have.'}}}
 if(mine[w.id]!=null)return{text:mine[w.id],note:'Only you and '+(cur.name||'the owner')+' can read this.'};return{sealed:true}}
async function openRead(id,kind='wish'){const list=kind==='wish'?wishes:gifts;const w=list.find(x=>x.id===id);if(!w)return;reading={w,kind};sfx.tap();
 $('#rKind').textContent=kind==='wish'?`A wish from ${nameOf(w)}`:`A gift from ${nameOf(w)}`;$('#rDear').textContent=dear();const b=$('#rBody');b.className='body';b.textContent='Opening the letter…';$('#rFrom').textContent='From, '+nameOf(w);
 $('#rMeta').textContent=(w.at?new Date(w.at).toLocaleDateString(undefined,{day:'numeric',month:'long'})+'. ':'')+(w.open?'Anyone on this tree can read it.':'Sealed for '+(cur.name||'the owner')+'.');
 $('#rDel').hidden=!(isOwner()||w.by===me.id);openOv('reader');
 const r=await letterBody(w);if(reading.w!==w)return;
 if(r.sealed){b.className='sealed';b.innerHTML='<svg viewBox="0 0 72 72" aria-hidden="true"><rect x="8" y="18" width="56" height="40" rx="4" fill="#fbf7ee" stroke="#c9b893" stroke-width="2"/><path d="M8 20L36 42L64 20" stroke="#c9b893" stroke-width="2" fill="none"/><circle cx="36" cy="40" r="9" fill="#d0364a"/><path d="M32 40h8" stroke="#fff" stroke-width="2"/></svg>';const s=document.createElement('span');s.textContent=`This letter is sealed. Only ${cur.name||'the owner'} can read it.`;b.append(s)}
 else if(r.err){b.className='sealed';b.textContent=r.err}else{b.textContent=r.text;if(r.note)$('#rMeta').textContent=r.note}}
function openGift(id){const g=gifts.find(x=>x.id===id);if(!g)return;const X=xmas();
 if(!X.open){reading={w:g,kind:'gift'};$('#rKind').textContent=`A gift from ${nameOf(g)}`;$('#rDear').textContent=dear();const b=$('#rBody');b.className='sealed';b.innerHTML=`<svg viewBox="-6 -24 92 104" aria-hidden="true"><defs>${WP.wrapDefs('r')}</defs>${WP.giftSVG(g.wrap,8,76,64,50,'r')}</svg>`;const s=document.createElement('span');s.textContent=`No peeking! This gift opens on Christmas Day, in ${X.days} ${X.days===1?'day':'days'}.`;b.append(s);$('#rFrom').textContent='From, '+nameOf(g);$('#rMeta').textContent='';$('#rDel').hidden=!(isOwner()||g.by===me.id);openOv('reader');sfx.gift();return}
 openRead(id,'gift')}
$('#rDel').onclick=async()=>{const {w,kind}=reading;closeAll();try{await S.del(kind==='wish'?'ornaments':'gifts',w.id);sfx.soft();toast(kind==='wish'?'The wish was taken down.':'The gift was removed.')}catch(e){toast('It could not be removed. Try again later.')}};

/* leave a gift */
let gd=null;
function openGiftSheet(){if(!cur)return;if(!me.canWrite){toast('To leave a gift, ask the tree’s owner to share this page with you as an Editor.',5000);return}
 gd={wrap:'red',text:'',from:LS.get('wp3-name',''),hide:false,open:false};$('#gDear').textContent=dear();$('#gText').value='';$('#gFrom').value=gd.from;$('#gHide').checked=false;$('#gOpen').checked=false;
 $('#gOpenHint').textContent=`Off: only ${cur.name||'the owner'} can read it on Christmas.`;renderWraps();$('#gSave').disabled=true;openOv('giftSheet')}
function renderWraps(){$('#wraps').innerHTML=WP.WRAPS.map(w=>`<button type="button" class="orn" data-k="${w.k}" aria-pressed="${w.k===gd.wrap}" aria-label="${w.n}"><svg viewBox="-6 -24 92 104" aria-hidden="true"><defs>${WP.wrapDefs('s'+w.k)}</defs>${WP.giftSVG(w.k,8,76,64,50,'s'+w.k)}</svg>${w.n.split(' ')[0]}</button>`).join('')}
$('#wraps').onclick=e=>{const b=e.target.closest('.orn');if(!b)return;gd.wrap=b.dataset.k;$$('#wraps .orn').forEach(x=>x.setAttribute('aria-pressed',x===b));sfx.tap()};
$('#gText').oninput=()=>{gd.text=$('#gText').value;$('#gSave').disabled=!gd.text.trim()};$('#gFrom').oninput=()=>gd.from=$('#gFrom').value;$('#gHide').onchange=()=>gd.hide=$('#gHide').checked;
$('#gOpen').onchange=()=>{gd.open=$('#gOpen').checked;$('#gOpenHint').textContent=gd.open?'After Christmas, anyone on this tree can read it.':`Off: only ${cur.name||'the owner'} can read it on Christmas.`};
$('#gSave').onclick=async()=>{if(!gd.from.trim()&&!gd.hide){toast('Add your name, or turn on Hide my name.');return}const b=$('#gSave');b.disabled=true;const text=gd.text.trim().slice(0,600);
 const o={tree:cur.code,by:me.id,wrap:gd.wrap,from:gd.hide?'':gd.from.trim().slice(0,30),hide:gd.hide,open:gd.open,text:'',seal:'',at:Date.now()};
 try{if(gd.open||!cur.pub||!CS)o.text=text,o.open=true;else o.seal=await seal(text,cur.pub);const id=await S.add('gifts',o);const mine=LS.get('wp3-mine',{});mine[id]=text;LS.set('wp3-mine',mine);closeAll();sfx.gift();toast('Your gift is under the tree. It opens on Christmas Day.',3800)}
 catch(e){toast('Your gift could not be saved. Try again.')}b.disabled=false};
$('#giftBtn').onclick=()=>{actx();openGiftSheet()};

/* ---------- share ---------- */
const ICON={wa:'<path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3z" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M9 8.5c.3 2.6 2.5 5.4 6 6.5l1-1.4-1.8-1-1 .8c-1-.5-2-1.5-2.5-2.5l.8-1-1-1.8z" fill="#fff"/>',x:'<path d="M5 4h4l10 16h-4z" fill="#fff"/><path d="M19 4l-6 7M5 20l6-7" stroke="#fff" stroke-width="2"/>',fb:'<path d="M13.5 21v-7h2.4l.4-3h-2.8V9.2c0-.8.3-1.4 1.4-1.4h1.5V5.2a19 19 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8V11H8v3h2.5v7z" fill="#fff"/>',tg:'<path d="M3.5 11.5l16-6.5-2.8 14-5-3.6-2.4 2.3.3-3.7 6.6-6-8.3 5z" fill="#fff"/>',cp:'<rect x="8" y="8" width="11" height="12" rx="2" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M5 15V6a2 2 0 0 1 2-2h8" fill="none" stroke="#fff" stroke-width="1.8"/>'};
function openReady(){if(!cur)return;const url=BASE+'#tree-'+cur.code,msg=`Hang a wish on ${ownerTitle(cur.name)}`;$('#linkIn').value=url;$('#codeOut').textContent=cur.code;
 $('#readySvg').innerHTML=WP.miniScene(cur,'r');$('#readyH').textContent=isOwner()&&Date.now()-cur.at<15000?'Your tree is ready!':'Share your tree';
 const e=encodeURIComponent;$('#soc').innerHTML=[['WhatsApp','#25d366','wa',`https://wa.me/?text=${e(msg+' '+url)}`],['X','#111','x',`https://twitter.com/intent/tweet?text=${e(msg)}&url=${e(url)}`],['Facebook','#1877f2','fb',`https://www.facebook.com/sharer/sharer.php?u=${e(url)}`],['Telegram','#2aa3e0','tg',`https://t.me/share/url?url=${e(url)}&text=${e(msg)}`]].map(([n,c,k,h])=>`<a href="${h}" target="_blank" rel="noopener"><i style="background:${c}"><svg viewBox="0 0 24 24">${ICON[k]}</svg></i>${n}</a>`).join('')+`<button type="button" id="copyMsg"><i style="background:#6b4b1f"><svg viewBox="0 0 24 24">${ICON.cp}</svg></i>Message</button>`;
 $('#readyNote').textContent=me.web?'Friends open the link, tap Leave a wish and hang an ornament. Anyone with the link can add one.':'Friends open the link, tap Leave a wish and hang an ornament. To let them write, share this page with them as Editors from the Share menu on claude.ai.';$('#copyMsg').onclick=()=>copy(msg+'\n'+url,'Message copied. Paste it anywhere.');const ac=me.web&&isOwner()?accCode():'';$('#accRow').hidden=!ac;$('#accOut').textContent=ac;openOv('readyOv')}
$('#copyAcc').onclick=()=>copy($('#accOut').textContent,'Access code copied. Keep it somewhere safe.');
async function copy(t,m){try{await navigator.clipboard.writeText(t);toast(m)}catch(e){toast('Copy did not work here. Select the text and copy it.')}}
$('#copyBtn').onclick=()=>{$('#linkIn').select();copy($('#linkIn').value,'Link copied!')};$('#copyCode').onclick=()=>copy(cur.code,'Tree code copied!');
$('#shareBtn').onclick=openReady;$('#editBtn').onclick=()=>{location.hash='edit'};

/* ---------- start ---------- */
async function boot(){
 let db=null;S=localStore();
 if(!(window.claude&&window.claude.use)&&/^https?:$/.test(location.protocol)){
  /* website: start the 3D library download right away, and only wait for the health check on hosts we have not seen before */
  const known=LS.get('wp3-host',null);if(known&&known.api){S=apiStore(!!known.live);BASE=location.origin+location.pathname;if(!window.WP_THREE)window.WP_THREE='/vendor/three/';if(WP.has3D())WP.load3D().catch(()=>{});
   fetch('/api/health',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(h=>LS.set('wp3-host',{api:!!(h&&h.ok),live:!!(h&&h.live)})).catch(()=>{})}
  else{try{const r=await fetch('/api/health',{cache:'no-store'});const hj=r.ok?await r.json():null;LS.set('wp3-host',{api:!!(hj&&hj.ok),live:!!(hj&&hj.live)});if(hj&&hj.ok){S=apiStore(hj.live!==false);BASE=location.origin+location.pathname;if(!window.WP_THREE)window.WP_THREE='/vendor/three/'}}catch(e){}}}
 if(WP.has3D())WP.load3D().catch(()=>{});
 if(!me.web&&window.claude&&window.claude.use){const timer=new Promise(r=>setTimeout(()=>r(null),10000));db=await Promise.race([window.claude.use('db').catch(()=>null),timer])}
 if(db){try{const user=await window.claude.use('user').catch(()=>null);const id=user?await user.id().catch(()=>null):null;const cw=user&&user.can?await user.can('data.write').catch(()=>null):null;
  if(id){me={id,canWrite:cw!==false,local:false};S=dbStore(db)}}catch(e){}}
 try{myTree=cleanTree(await S.mine());if(myTree){myTree.owner=me.id;if(me.web)LS.set('wp3-tree',myTree)}}catch(e){myTree=null}
 if(!myTree&&me.web){const lt=LS.get('wp3-tree',null);if(lt){S.save(lt).catch(()=>{});myTree=cleanTree({...lt,owner:me.id})}}
 $('#mineBtn').hidden=!myTree;ready=true;route()}
$('#heroSvg').innerHTML=WP.miniScene({color:'green',top:'star',bg:'plain'},'h');boot();
}
</script>
</body>
</html>

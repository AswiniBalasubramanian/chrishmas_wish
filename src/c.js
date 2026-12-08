<script>
{
/* ================= 3D: a real tree you can spin, with 3D ornaments, gifts and topper ================= */
const WP=window.WP;
const Y0=.55,H=6.1,R=2.45;
const rad=h=>{h=Math.max(0,Math.min(1,h));const f=(h*7)%1;return R*Math.pow(1-h,.95)*(.84+.16*Math.pow(1-f,1.4))+.05};
/* 2D <-> 3D mapping so a wish has a spot in both styles */
WP.to2D=(h,a)=>{const y=WP.BASEY-h*(WP.BASEY-WP.APEX-40)-20;return[Math.round(300+Math.sin(a)*WP.W(y)*.72),Math.round(y)]};
WP.to3D=(x,y)=>{const h=Math.max(.06,Math.min(.93,(WP.BASEY-20-y)/(WP.BASEY-WP.APEX-40)));const w=WP.W(y)*.72;return[h,Math.asin(Math.max(-1,Math.min(1,(x-300)/(w||1))))*.9]};
let loading=null;
WP.load3D=()=>{if(window.THREE&&THREE.OrbitControls)return Promise.resolve();if(loading)return loading;
 const base=window.WP_THREE||'https://cdn.jsdelivr.net/npm/three@0.147.0/';
 const add=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+src;s.onload=ok;s.onerror=no;document.head.append(s)});
 loading=add('build/three.min.js').then(()=>add('examples/js/controls/OrbitControls.js')).catch(e=>{loading=null;throw e});return loading};
WP.has3D=()=>{try{const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}};

/* ---------- canvas textures ---------- */
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function frondCanvas(){const rr=WP.mkR(99);return cv(256,512,(g,w,h)=>{
 g.lineCap='round';
 const needle=(x,y,a,l,v,wd)=>{g.strokeStyle=`rgb(${v},${v},${Math.min(255,v+6)})`;g.lineWidth=wd;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()};
 /* main stem bottom to tip */
 const stem=[];for(let i=0;i<=60;i++){const t=i/60;stem.push([128+Math.sin(t*3)*4,h-6-t*(h-14)])}
 const twig=(x,y,a,len,depth)=>{const n=Math.round(len/4.2);let px=x,py=y;
  for(let i=0;i<n;i++){const t=i/n;px+=Math.cos(a)*4.2;py+=Math.sin(a)*4.2;a+=(rr()-.5)*.06;
   const L=(15-8*t)*(.8+rr()*.4);const v=Math.round(120+90*t+rr()*45);
   needle(px,py,a-.75-rr()*.25,L,v,2.3);needle(px,py,a+.75+rr()*.25,L,v,2.3);
   if(depth&&i>2&&i%5===0)twig(px,py,a+(rr()<.5?-.8:.8),len*(1-t)*.45,0)}
  needle(px,py,a,9,235,2.4)};
 g.strokeStyle='#6a6a6a';g.lineWidth=4;g.beginPath();stem.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
 for(let i=2;i<58;i+=2){const [x,y]=stem[i],t=i/60,side=i%4?1:-1;const len=(118*Math.pow(1-t,.75)+16)*(.85+rr()*.3);twig(x,y,-Math.PI/2+side*(.95+rr()*.2),len,1)}
 for(let i=0;i<60;i++){const [x,y]=stem[i];const t=i/60,v=Math.round(110+120*t);needle(x,y,-Math.PI/2-.7,14,v,2.4);needle(x,y,-Math.PI/2+.7,14,v,2.4)}
 needle(stem[60][0],stem[60][1]+6,-Math.PI/2,12,245,3)})}
function glowCanvas(){return cv(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,250,230,1)');r.addColorStop(.18,'rgba(255,215,130,.85)');r.addColorStop(.45,'rgba(255,170,60,.25)');r.addColorStop(1,'rgba(255,150,40,0)');g.fillStyle=r;g.fillRect(0,0,128,128)})}
function barkCanvas(){const rr=WP.mkR(5);return cv(64,256,(g,w,h)=>{g.fillStyle='#5b3a22';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.strokeStyle=`rgba(${20+rr()*40|0},${12+rr()*20|0},6,${.4+rr()*.4})`;g.lineWidth=1+rr()*3;const x=rr()*w;g.beginPath();g.moveTo(x,rr()*h);g.lineTo(x+(rr()-.5)*6,rr()*h);g.stroke()}})}
function wrapCanvas(W){return cv(256,256,(g)=>{g.fillStyle=W.c;g.fillRect(0,0,256,256);g.fillStyle=W.r;g.strokeStyle=W.r;
 if(W.p==='dots'){for(let y=0;y<256;y+=32)for(let x=(y/32%2)*16;x<256;x+=32){g.beginPath();g.arc(x+8,y+8,5,0,7);g.fill()}}
 else if(W.p==='stripes'){g.globalAlpha=.4;g.strokeStyle='#fff';g.lineWidth=12;for(let i=-256;i<512;i+=40){g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.stroke()}}
 else if(W.p==='flakes'){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.5;for(let y=0;y<256;y+=64)for(let x=(y/64%2)*32;x<256;x+=64){for(let k=0;k<3;k++){const a=k*Math.PI/3;g.beginPath();g.moveTo(x+16-Math.cos(a)*11,y+16-Math.sin(a)*11);g.lineTo(x+16+Math.cos(a)*11,y+16+Math.sin(a)*11);g.stroke()}}}
 else if(W.p==='stars'){for(let y=0;y<256;y+=48)for(let x=(y/48%2)*24;x<256;x+=48){g.fillStyle=(x+y)%96?'rgba(255,255,255,.8)':W.r;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?4:10;g.lineTo(x+12+Math.cos(a)*r,y+12+Math.sin(a)*r)}g.fill()}}
 else{g.globalAlpha=.12;g.fillStyle='#fff';for(let i=0;i<256;i+=8)g.fillRect(0,i,256,3)}})}
function stripeCanvas(){return cv(128,128,(g)=>{g.fillStyle='#fffaf3';g.fillRect(0,0,128,128);g.strokeStyle='#d0283e';g.lineWidth=22;for(let i=-128;i<256;i+=64){g.beginPath();g.moveTo(i,128);g.lineTo(i+128,0);g.stroke()}g.strokeStyle='#2f8f5b';g.lineWidth=4;for(let i=-128+26;i<256;i+=64){g.beginPath();g.moveTo(i,128);g.lineTo(i+128,0);g.stroke()}})}
function flakeCanvas(c){return cv(256,128,(g)=>{g.fillStyle=c;g.fillRect(0,0,256,128);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;for(let y=16;y<128;y+=40)for(let x=(y%80?20:0)+10;x<256;x+=40){for(let k=0;k<3;k++){const a=k*Math.PI/3;g.beginPath();g.moveTo(x-Math.cos(a)*7,y-Math.sin(a)*7);g.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7);g.stroke()}}})}

function filigreeCanvas(){return cv(512,256,(g,w,h)=>{g.fillStyle='#b81f33';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,.15)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.strokeStyle='#f2c35b';g.lineWidth=5;[h*.38,h*.62].forEach(y=>{g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()});g.lineWidth=2.4;
 for(let x=0;x<w;x+=64){g.beginPath();g.moveTo(x,h*.5);g.bezierCurveTo(x+12,h*.4,x+28,h*.42,x+32,h*.5);g.bezierCurveTo(x+36,h*.58,x+52,h*.6,x+64,h*.5);g.stroke();g.beginPath();g.arc(x+32,h*.5,4,0,7);g.fillStyle='#fff2b8';g.fill();
  g.beginPath();g.moveTo(x+16,h*.3);g.lineTo(x+22,h*.22);g.lineTo(x+28,h*.3);g.lineTo(x+22,h*.38-4);g.closePath();g.stroke();g.beginPath();g.moveTo(x+48,h*.7);g.lineTo(x+54,h*.78);g.lineTo(x+48,h*.86);g.lineTo(x+42,h*.78);g.closePath();g.stroke()}
 g.fillStyle='rgba(255,236,170,.9)';for(let x=8;x<w;x+=32){g.beginPath();g.arc(x,h*.16,2.2,0,7);g.fill();g.beginPath();g.arc(x+16,h*.84,2.2,0,7);g.fill()}})}
function glitterCanvas(base,spark){const rr=WP.mkR(77);return cv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=rr();g.fillStyle=v>.97?spark:`rgba(${v>.5?255:0},${v>.5?240:0},${v>.5?200:0},${.12+rr()*.18})`;g.fillRect(rr()*w,rr()*h,1+rr()*2,1+rr()*2)}})}
function stripeRough(){return cv(64,256,(g,w,h)=>{for(let y=0;y<h;y+=32){g.fillStyle='#202020';g.fillRect(0,y,w,16);g.fillStyle='#c0c0c0';g.fillRect(0,y+16,w,16)}})}
function goldBandCanvas(rough){const rr=WP.mkR(31);return cv(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,rough?'#262626':'#f7d98a');gr.addColorStop(.5,rough?'#262626':'#e4b04a');gr.addColorStop(1,rough?'#262626':'#c58c2a');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.fillStyle=rough?'#a8a8a8':'#c99636';g.fillRect(0,h*.41,w,h*.18);for(let i=0;i<9000;i++){const v=rr(),x=rr()*w,y=h*.41+rr()*h*.18,s=1+rr()*2;if(rough){g.fillStyle=v>.6?'#303030':'#c8c8c8'}else g.fillStyle=v>.88?'#fffbe8':v>.5?'#ffe39a':'#7a4c0c';g.fillRect(x,y,s,s)}
 g.strokeStyle=rough?'#303030':'#fff3cf';g.lineWidth=3;[h*.41,h*.59].forEach(y=>{g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()});
 const star=(x,y,r)=>{g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.42:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
 g.fillStyle=rough?'#b8b8b8':'rgba(255,251,235,.95)';for(let x=16;x<w;x+=64){star(x,h*.29,9);star(x+32,h*.71,9)}
 for(let x=0;x<w;x+=32){g.beginPath();g.arc(x,h*.17,2.2,0,7);g.fill();g.beginPath();g.arc(x+16,h*.83,2.2,0,7);g.fill()}})}
function swirlCanvas(rough){const rr=WP.mkR(41);return cv(512,256,(g,w,h)=>{g.fillStyle=rough?'#262626':'#dfe6ee';g.fillRect(0,0,w,h);g.lineCap='round';
 for(let i=-8;i<14;i++){const path=()=>{g.beginPath();for(let y=-4;y<=h+4;y+=4){const x=i*64+y*1.15+Math.sin(y/h*Math.PI*2)*14;y>-4?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()};g.strokeStyle=rough?'#d8d8d8':'#ffffff';g.lineWidth=20;path();g.strokeStyle=rough?'#e0e0e0':'#f3f7fb';g.lineWidth=4;g.globalAlpha=rough?1:.5;path();g.globalAlpha=1}
 if(!rough){for(let i=0;i<4000;i++){g.fillStyle=rr()>.5?'rgba(255,255,255,.9)':'rgba(150,170,190,.35)';g.fillRect(rr()*w,rr()*h,1+rr()*1.5,1+rr()*1.5)}}})}
function featherCanvas(base,tip,line){return cv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let row=0;row<15;row++)for(let c=-1;c<13;c++){const x=c*22+(row%2)*11,y=row*18-6;const gr=g.createRadialGradient(x,y,2,x,y,14);gr.addColorStop(0,base);gr.addColorStop(.75,base);gr.addColorStop(1,tip);g.fillStyle=gr;g.beginPath();g.ellipse(x,y,11,14,0,0,Math.PI);g.closePath();g.fill();g.strokeStyle=line;g.lineWidth=1.2;g.beginPath();g.ellipse(x,y,11,14,0,.15,Math.PI-.15);g.stroke();g.beginPath();g.moveTo(x,y);g.lineTo(x,y+12);g.stroke()}})}
function knitCanvas(){return cv(256,512,(g,w,h)=>{g.fillStyle='#6e0f1c';g.fillRect(0,0,w,h);
 const C={r:'#c0213a',w:'#f6f1e8',g:'#2f7a52',d:'#9c1a2e'};
 const col=(u,v,cx,cy)=>{if(u>.74||(u<.27&&v<.33))return C.w;if(v>.56&&v<.74){const k=Math.round((v-.56)/.18*9);if(k===0||k===9)return C.r;if(k===1||k===8)return C.w;const zz=Math.abs(((cx%8)-4))+2;return(k===zz||k===zz+1)?C.g:(k===4&&cx%4===0?C.r:C.w)}return cy%14===0?C.d:C.r};
 const cw=12,ch=10;for(let cy=0;cy*ch<h+ch;cy++)for(let cx=0;cx*cw<w+cw;cx++){const x=cx*cw+6,y=cy*ch+5;const c=col(x/w,1-y/h,cx,cy);g.fillStyle=c;
  g.beginPath();g.ellipse(x-2.8,y,3.1,6,.5,0,7);g.fill();g.beginPath();g.ellipse(x+2.8,y,3.1,6,-.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.ellipse(x-3.2,y-1.5,1.2,3,.5,0,7);g.fill();g.beginPath();g.ellipse(x+2.4,y-1.5,1.2,3,-.5,0,7);g.fill()}})}
function finialCanvas(){const rr=WP.mkR(53);return cv(256,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#6a3cc0');gr.addColorStop(.45,'#9a6ae6');gr.addColorStop(1,'#4a2496');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.strokeStyle='rgba(246,206,110,.9)';g.lineWidth=2.2;for(let i=0;i<12;i++){const x=i*w/12+w/24;g.beginPath();g.moveTo(x,h*.2);g.lineTo(x,h*.5);g.stroke();g.fillStyle='#ffe9a8';g.beginPath();g.arc(x,h*.35,3,0,7);g.fill()}
 for(const [a,b] of[[.06,.12],[.54,.62]])for(let i=0;i<2600;i++){const v=rr();g.fillStyle=v>.85?'#fffbe8':v>.4?'#f2c35b':'#8a5a10';g.fillRect(rr()*w,h*(a+rr()*(b-a)),1+rr()*2,1+rr()*2)}})}
function labelCanvas(text){return cv(320,80,(g)=>{g.font='700 44px "Plus Jakarta Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=13;g.strokeStyle='rgba(10,20,16,.88)';g.strokeText(text,160,42);g.fillStyle='#fff';g.fillText(text,160,42)})}
function tagCanvas(text){return cv(256,128,(g)=>{g.fillStyle='#fbf6ea';g.beginPath();g.moveTo(30,6);g.lineTo(250,6);g.lineTo(250,122);g.lineTo(30,122);g.lineTo(6,64);g.closePath();g.fill();g.fillStyle='#c9b893';g.beginPath();g.arc(30,64,7,0,7);g.fill();g.fillStyle='#8a7559';g.font='700 26px "Plus Jakarta Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('From',140,36);g.fillStyle='#7a1f2c';g.font='700 42px Caveat,cursive';g.fillText(text.length>11?text.slice(0,10)+'…':text,140,80)})}

/* glossy rendered icons of the 3D ornaments, made once and kept */
WP.icons={};WP.topIcons={};let iconJob=null,topJob=null;
WP.makeTopIcons=(kinds,onEach)=>{if(topJob)return topJob.then(()=>kinds.forEach(k=>WP.topIcons[k]&&onEach(k,WP.topIcons[k])));
 topJob=(async()=>{await WP.load3D();const h=document.createElement('div');h.style.cssText='position:fixed;left:-10000px;top:0;width:176px;height:176px;pointer-events:none';document.body.append(h);
  const V=WP.create3D(h,{viewer:true,icon:true});V.spin(false);
  try{for(const k of kinds){if(!WP.topIcons[k]){try{WP.topIcons[k]=V.snapTop(k)}catch(e){}}if(WP.topIcons[k])onEach(k,WP.topIcons[k]);await new Promise(r=>setTimeout(r,16))}}finally{V.dispose();h.remove()}})();
 return topJob};
WP.snapTree=async t=>{await WP.load3D();const h=document.createElement('div');h.style.cssText='position:fixed;left:-10000px;top:0;width:300px;height:380px;pointer-events:none';document.body.append(h);
 const V=WP.create3D(h,{floorV:.9});try{V.set({color:t.color||'green',top:t.top||'star',bg:'window'});await new Promise(r=>setTimeout(r,120));return V.snapNow()}finally{V.dispose();h.remove()}};
WP.makeIcons=(kinds,onEach)=>{if(iconJob)return iconJob.then(()=>kinds.forEach(k=>WP.icons[k]&&onEach(k,WP.icons[k])));
 iconJob=(async()=>{await WP.load3D();const h=document.createElement('div');h.style.cssText='position:fixed;left:-10000px;top:0;width:176px;height:176px;pointer-events:none';document.body.append(h);
  const V=WP.create3D(h,{viewer:true,icon:true});V.spin(false);
  try{for(const k of kinds){if(!WP.icons[k]){WP.icons[k]=V.snap(k);}onEach(k,WP.icons[k]);await new Promise(r=>setTimeout(r,16))}}finally{V.dispose();h.remove()}})();
 return iconJob};
WP.create3D=(host,o={})=>{
 const T=THREE,I={};let alive=true;if(T.ColorManagement)T.ColorManagement.legacyMode=false;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setClearColor(0,0);
 host.append(renderer.domElement);
 const scene=new T.Scene();const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene((()=>{const e=new T.Scene();const room=new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:0x3a2c22,side:T.BackSide}));e.add(room);
  const panel=(w,h,c,k,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,2,0);e.add(m)};
  panel(8,5,0xffe2b8,6,6,12,8);panel(4,10,0xffc98a,3.5,-10,5,4);panel(4,10,0x9ec5ff,2.2,10,4,-6);panel(12,3,0xfff1dd,2.5,0,14,-8);panel(20,4,0x3a2a1c,1,0,-6,0);return e})(),.03).texture;
 const cam=new T.PerspectiveCamera(30,1,.1,100);
 const ctr=new T.OrbitControls(cam,renderer.domElement);ctr.enablePan=false;ctr.enableDamping=true;ctr.dampingFactor=.08;ctr.rotateSpeed=.7;ctr.minPolarAngle=Math.PI*.40;ctr.maxPolarAngle=Math.PI*.52;
 ctr.autoRotate=!matchMedia('(prefers-reduced-motion: reduce)').matches;ctr.autoRotateSpeed=o.viewer?2.2:.55;ctr.enableZoom=!!o.interactive;ctr.enableRotate=true;
 const tex=c=>{const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
 const TX={};const gtex=(k,f)=>TX[k]||(TX[k]=f());
 /* lights */
 scene.add(new T.HemisphereLight(0xfff1dd,0x1c2a22,.32));
 const key=new T.DirectionalLight(0xffe2b8,1.55);key.position.set(4,10,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-5,right:5,top:9,bottom:-2,near:1,far:30});key.shadow.bias=-.0008;key.shadow.radius=4;scene.add(key);
 const rim=new T.DirectionalLight(0x9ec5ff,.8);rim.position.set(-6,6,-7);scene.add(rim);
 const warm=new T.PointLight(0xffb347,1.1,7,1.6);warm.position.set(0,2.8,0);scene.add(warm);
 const world=new T.Group();scene.add(world);
 const shadowCatch=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.38}));shadowCatch.rotation.x=-Math.PI/2;shadowCatch.position.y=.002;shadowCatch.receiveShadow=true;world.add(shadowCatch);
 let treeG=null,groundG=null,wishG=new T.Group(),giftG=new T.Group(),topG=null,lightsPts=null,pend=null,ring=null,collider=null;
 world.add(wishG,giftG);
 const disposeTree=g=>{if(!g)return;g.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)[].concat(m.material).forEach(x=>x.dispose())});g.parent&&g.parent.remove(g)};
 const std=(p)=>new T.MeshStandardMaterial(p),phy=(p)=>new T.MeshPhysicalMaterial(p);
 const gold=()=>phy({color:0xe8b54a,metalness:.9,roughness:.25,emissive:0x5a3a00,emissiveIntensity:.4});
 const satin=c=>phy({color:new T.Color(c),roughness:.42,clearcoat:.35,clearcoatRoughness:.3});

 /* ---------- the tree ---------- */
 function buildTree(t){
  disposeTree(treeG);treeG=new T.Group();world.add(treeG);
  const P=(WP.TCM[t.color]||WP.TC[0]),C=P.c.map(c=>new T.Color(c)),rr=WP.mkR(4242);
  /* trunk */
  const bark=gtex('bark',()=>{const b=tex(barkCanvas());b.wrapS=b.wrapT=T.RepeatWrapping;b.repeat.set(2,3);return b});
  const trunk=new T.Mesh(new T.CylinderGeometry(.07,.22,H+.7,14),std({map:bark,roughness:.95}));trunk.position.y=(H+.7)/2-.05;trunk.castShadow=true;treeG.add(trunk);
  /* dark inner body so gaps read as depth */
  const core=new T.Mesh(new T.ConeGeometry(R*.62,H*.96,28,1,true),std({color:C[0].clone().multiplyScalar(.55),roughness:1,side:T.DoubleSide}));core.position.y=Y0+H*.48;treeG.add(core);
  /* frond cards: thousands of hand-painted branch tips, instanced */
  const ft=gtex('frond',()=>tex(frondCanvas()));
  const geo=new T.PlaneGeometry(1,1,1,6);geo.translate(0,.5,0);const pa=geo.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i);pa.setZ(i,-.16*y*y+.03*Math.abs(pa.getX(i)))}geo.computeVertexNormals();
  const mat=std({map:ft,color:C[1].clone().lerp(C[2],.5),alphaTest:.42,side:T.DoubleSide,roughness:.82,metalness:0,envMapIntensity:.35});
  const cards=[];const v=new T.Vector3(),up=new T.Vector3(0,1,0);
  const addCard=(pos,dir,roll,len,wid,shade)=>{cards.push({pos:pos.clone(),dir:dir.clone().normalize(),roll,len,wid,shade})};
  const LV=46;
  for(let li=0;li<LV;li++){const h=.015+.95*Math.pow(li/(LV-1),.92);const y=Y0+h*H,r=rad(h);const n=Math.max(3,Math.round(4+12*(1-h)));
   for(let k=0;k<n;k++){const yaw=li*2.399+k*Math.PI*2/n+(rr()-.5)*.4;const pitch=-(.12+.3*(1-h)*rr()+.08*h);
    const d=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    const L=r*(.92+rr()*.2);const s=new T.Vector3(Math.sin(yaw)*.05,y,Math.cos(yaw)*.05);
    const w=.3+.45*Math.min(1,L/1.6);
    addCard(s,d,(rr()-.5)*.5,L,w,.62+rr()*.32);
    const side=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    for(const sd of[-1,1]){const st=s.clone().addScaledVector(d,L*(.3+rr()*.15));const dd=d.clone().addScaledVector(side,sd*(.5+rr()*.25));addCard(st,dd,sd*(.35+rr()*.3),L*(.55+rr()*.15),w*.8,.8+rr()*.25)}
    addCard(s.clone().addScaledVector(d,L*.15),d.clone().add(new T.Vector3(0,.12,0)),1.25+rr()*.3,L*.8,w*.7,.42+rr()*.2);
   }}
  /* the leader at the very top */
  for(let k=0;k<5;k++){const a=k*1.26;addCard(new T.Vector3(0,Y0+H*.93,0),new T.Vector3(Math.sin(a)*.25,1,Math.cos(a)*.25),k,.7,.35,1)}
  const im=new T.InstancedMesh(geo,mat,cards.length);const m4=new T.Matrix4(),sc=new T.Matrix4(),col=new T.Color();
  cards.forEach((c,i)=>{const y=c.dir;let n=new T.Vector3().crossVectors(y,up);if(n.lengthSq()<1e-4)n.set(1,0,0);n.normalize();let z=new T.Vector3().crossVectors(n,y).normalize();
   const q=new T.Quaternion().setFromAxisAngle(y,c.roll);n.applyQuaternion(q);z.applyQuaternion(q);
   m4.makeBasis(n,y,z);sc.makeScale(c.wid,c.len,c.wid);m4.multiply(sc);m4.setPosition(c.pos);im.setMatrixAt(i,m4);
   const hh=(c.pos.y-Y0)/H;col.setRGB(1,1,1).multiplyScalar(c.shade*(.95+.2*hh));im.setColorAt(i,col)});
  im.castShadow=true;im.receiveShadow=true;treeG.add(im);
  /* ribbon: a satin band spiralling down */
  const band=(turns,ph,h0,h1,wd,off)=>{const N=420,pos=[],nor=[],idx=[];for(let i=0;i<=N;i++){const u=i/N,h=h1-(h1-h0)*u,a=ph+u*turns*Math.PI*2,r=rad(h)*off+.02;const p=new T.Vector3(Math.sin(a)*r,Y0+h*H+Math.sin(u*turns*Math.PI*4)*.05,Math.cos(a)*r);const out=new T.Vector3(Math.sin(a),.25,Math.cos(a)).normalize();const vv=new T.Vector3(0,1,0).multiplyScalar(wd/2);pos.push(p.x+vv.x,p.y+vv.y,p.z+vv.z,p.x-vv.x,p.y-vv.y,p.z-vv.z);nor.push(out.x,out.y,out.z,out.x,out.y,out.z);if(i<N){const b=i*2;idx.push(b,b+1,b+2,b+1,b+3,b+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g};
  const rib=new T.Mesh(band(3.1,.3,.1,.92,.13,.98),satin(new T.Color(P.rib)));rib.material.side=T.DoubleSide;rib.castShadow=true;treeG.add(rib);
  /* bead garland */
  const NB=520,beads=new T.InstancedMesh(new T.SphereGeometry(.026,10,8),phy({color:0xe8c066,metalness:1,roughness:.18}),NB);
  for(let i=0;i<NB;i++){const u=i/NB,h=.9-.78*u,a=Math.PI+u*2.7*Math.PI*2,r=rad(h)*.99+.03;m4.makeTranslation(Math.sin(a)*r,Y0+h*H-Math.abs(Math.sin(u*2.7*Math.PI*6))*.09,Math.cos(a)*r);beads.setMatrixAt(i,m4)}treeG.add(beads);
  /* decor baubles with caps */
  const ND=66,bg=new T.SphereGeometry(1,32,24),bb=new T.InstancedMesh(bg,phy({metalness:.55,roughness:.16,clearcoat:1,clearcoatRoughness:.08}),ND),cp=new T.InstancedMesh(new T.CylinderGeometry(.28,.28,.32,12),gold(),ND);
  for(let i=0;i<ND;i++){const h=.06+.84*rr(),a=rr()*Math.PI*2,s=.055+.065*rr()*(1-h*.4),r=rad(h)*.93+.04;const p=new T.Vector3(Math.sin(a)*r,Y0+h*H,Math.cos(a)*r);m4.makeScale(s,s,s).setPosition(p);bb.setMatrixAt(i,m4);bb.setColorAt(i,col.set(P.acc[i%3]));m4.makeScale(s,s,s).setPosition(p.x,p.y+s*.98,p.z);cp.setMatrixAt(i,m4)}
  bb.castShadow=true;treeG.add(bb,cp);

  /* velvet bows, pine cones and glitter snowflakes tucked into the branches */
  const bowM=phy({color:new T.Color(P.rib),roughness:.75,sheen:.6,sheenColor:new T.Color(P.rib).lerp(new T.Color(0xffffff),.3)});const loopG=new T.TorusGeometry(.075,.026,10,28),tailG=new T.BoxGeometry(.05,.16,.012),knotG=new T.SphereGeometry(.035,12,10);
  for(let i=0;i<16;i++){const h=.12+.76*(i/16)+rr()*.04,a=i*2.2+rr(),r=rad(h)*.98+.06;const b=new T.Group();b.position.set(Math.sin(a)*r,Y0+h*H,Math.cos(a)*r);b.rotation.y=a;
   for(const sd of[-1,1]){const lp=new T.Mesh(loopG,bowM);lp.position.x=sd*.08;lp.scale.set(1.3,.85,.5);lp.rotation.z=sd*.25;lp.castShadow=true;b.add(lp);const tl=new T.Mesh(tailG,bowM);tl.position.set(sd*.04,-.1,0);tl.rotation.z=sd*.35;b.add(tl)}b.add(new T.Mesh(knotG,bowM));treeG.add(b)}
  const NC=14,PERC=44,scl=new T.InstancedMesh(new T.SphereGeometry(.03,8,6),std({color:0x7a4a24,roughness:.85}),NC*PERC),q4=new T.Object3D();let si=0;
  for(let c=0;c<NC;c++){const h=.1+.8*rr(),a=rr()*Math.PI*2,r=rad(h)*.9+.03;const base=new T.Vector3(Math.sin(a)*r,Y0+h*H,Math.cos(a)*r);
   for(let i=0;i<PERC;i++){const t=i/PERC,y=-t*.26,rr2=Math.sin(Math.PI*(.12+t*.82))*.075+.012,aa=i*2.4;q4.position.set(base.x+Math.cos(aa)*rr2,base.y+y,base.z+Math.sin(aa)*rr2);q4.scale.set(1,.45,.8);q4.lookAt(base.x+Math.cos(aa)*rr2*3,base.y+y+.1,base.z+Math.sin(aa)*rr2*3);q4.updateMatrix();scl.setMatrixAt(si++,q4.matrix)}}
  scl.castShadow=true;treeG.add(scl);
  const fm=phy({color:0xf4faff,roughness:.2,metalness:.3,emissive:0xbfe0ff,emissiveIntensity:.3,clearcoat:1});
  for(let i=0;i<10;i++){const h=.15+.72*rr(),a=rr()*Math.PI*2,r=rad(h)*.99+.05;const f=flakeGroup(.3,fm);f.position.set(Math.sin(a)*r,Y0+h*H,Math.cos(a)*r);f.rotation.y=a;treeG.add(f)}
  /* fairy lights: wires, bulbs and twinkling glow */
  const NS=5,PER=78,bulbs=[],ph=[];
  for(let s=0;s<NS;s++){const pts=[];for(let i=0;i<=PER;i++){const u=i/PER,h=.95-.9*u,a=s*Math.PI*2/NS+u*Math.PI*2*2.3,r=rad(h)*.96+.04;const sag=Math.abs(Math.sin(u*PER*Math.PI/3))*.06;const p=new T.Vector3(Math.sin(a)*r,Y0+h*H-sag,Math.cos(a)*r);pts.push(p);if(i%1===0){bulbs.push(p);ph.push(rr()*6.28)}}
   const wire=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),PER*4,.007,4),std({color:0x16301f,roughness:.6}));treeG.add(wire)}
  const bm=new T.InstancedMesh(new T.SphereGeometry(.03,10,8),new T.MeshBasicMaterial({color:0xffffff}),bulbs.length);const LC=[0xfff0c0,0xffd27a,0xffe7a8];
  bulbs.forEach((p,i)=>{m4.makeTranslation(p.x,p.y,p.z);bm.setMatrixAt(i,m4);bm.setColorAt(i,col.set(LC[i%3]))});treeG.add(bm);
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(bulbs.flatMap(p=>[p.x,p.y,p.z]),3));pg.setAttribute('ph',new T.Float32BufferAttribute(ph,1));
  const glowT=gtex('glow',()=>tex(glowCanvas()));
  const pmat=new T.ShaderMaterial({uniforms:{t:{value:0},map:{value:glowT},sz:{value:230*renderer.getPixelRatio()}},vertexShader:'attribute float ph;uniform float t;uniform float sz;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vA=.55+.45*sin(t*1.7+ph*3.);gl_PointSize=sz*(.6+.4*vA)/-mv.z;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform sampler2D map;varying float vA;void main(){vec4 c=texture2D(map,gl_PointCoord);gl_FragColor=vec4(c.rgb*vA,c.a*vA);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  lightsPts=new T.Points(pg,pmat);treeG.add(lightsPts);
  /* invisible cone used to place ornaments */
  collider=new T.Mesh(new T.ConeGeometry(R*1.02,H*1.0,40,8,true),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false,side:T.DoubleSide}));collider.position.y=Y0+H*.5;treeG.add(collider);
  buildTop(t.top);buildGround(t.bg);tame(world)}
 const tame=g=>g.traverse(m=>{if(m.material&&!m.material.isShaderMaterial&&!m.material.isSpriteMaterial&&!m.material.isShadowMaterial)[].concat(m.material).forEach(x=>{if(x.envMapIntensity!==undefined&&!x.userData.envSet){x.envMapIntensity=x.envMapIntensity===.35?.25:(x.metalness>.5?1.2:.6);x.userData.envSet=1}})});

 /* ---------- topper ---------- */
 function starShape(ro,ri,n=5){const s=new T.Shape();for(let i=0;i<n*2;i++){const a=Math.PI/2+i*Math.PI/n,r=i%2?ri:ro;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return s}
 function heartShape(k=1){const s=new T.Shape();s.moveTo(0,-.42*k);s.bezierCurveTo(-.08*k,-.32*k,-.42*k,-.12*k,-.42*k,.12*k);s.bezierCurveTo(-.42*k,.36*k,-.12*k,.44*k,0,.26*k);s.bezierCurveTo(.12*k,.44*k,.42*k,.36*k,.42*k,.12*k);s.bezierCurveTo(.42*k,-.12*k,.08*k,-.32*k,0,-.42*k);return s}
 const ext=(sh,d,bv)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.9,bevelSegments:4,curveSegments:24});g.center();return g};
 function flakeGroup(s,m){const g=new T.Group();for(let k=0;k<6;k++){const a=new T.Group();a.rotation.z=k*Math.PI/3;const arm=new T.Mesh(new T.BoxGeometry(.05*s,.5*s,.035*s),m);arm.position.y=.25*s;a.add(arm);for(const [y,l] of[[.3,.16],[.17,.1]])for(const sd of[-1,1]){const b=new T.Mesh(new T.BoxGeometry(.035*s,l*s,.03*s),m);b.position.set(sd*l*.32*s,y*s+l*.38*s,0);b.rotation.z=-sd*.75;a.add(b)}g.add(a)}const c=new T.Mesh(new T.CylinderGeometry(.07*s,.07*s,.04*s,6),m);c.rotation.x=Math.PI/2;g.add(c);return g}
 function bellGeo(s){const p=[];for(let i=0;i<=24;i++){const t=i/24;const y=(1-t)*.5*s;const r=(.06+.18*Math.pow(t,1.6)+.08*Math.pow(t,6))*s;p.push(new T.Vector2(r,y-.25*s))}p.push(new T.Vector2(.31*s,-.27*s),new T.Vector2(.27*s,-.28*s));const g=new T.LatheGeometry(p,40);return g}
 function glowSprite(sz,op=1){const m=new T.SpriteMaterial({map:gtex('glow',()=>tex(glowCanvas())),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:op});const s=new T.Sprite(m);s.scale.set(sz,sz,1);return s}
 /* faceted solid star: every point is a ridge, like cut metal */
 function facetStar(ro,ri,d,n=5){const pos=[],rim=[];for(let i=0;i<n*2;i++){const a=Math.PI/2+i*Math.PI/n,r=i%2?ri:ro;rim.push([Math.cos(a)*r,Math.sin(a)*r])}
  for(let i=0;i<n*2;i++){const A=rim[i],B=rim[(i+1)%(n*2)];pos.push(0,0,d,A[0],A[1],0,B[0],B[1],0, 0,0,-d,B[0],B[1],0,A[0],A[1],0)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
 function leafShape(l=.2,w=.09){const s=new T.Shape();s.moveTo(0,0);const pts=7;for(let i=1;i<=pts;i++){const t=i/pts,y=t*l,x=Math.sin(t*Math.PI)*w*(i%2?1.15:.8);s.lineTo(x,y)}for(let i=pts-1;i>=1;i--){const t=i/pts,y=t*l,x=-Math.sin(t*Math.PI)*w*(i%2?1.15:.8);s.lineTo(x,y)}s.lineTo(0,0);return s}
 function holly(g,x,y,z,sc=1,rot=0){const lm=phy({color:0x1f6b3a,roughness:.35,clearcoat:.8,clearcoatRoughness:.2});const bm=phy({color:0xc4162c,roughness:.12,clearcoat:1});const h=new T.Group();h.position.set(x,y,z);h.rotation.z=rot;h.scale.setScalar(sc);
  for(const [r,ry] of[[-.9,.3],[.9,-.3],[0,.1]]){const lf=new T.Mesh(ext(leafShape(),.008,.006),lm);lf.geometry.translate(0,.1,0);lf.rotation.set(-.35,ry,r);h.add(lf)}
  [[-.025,.02],[.025,.025],[0,-.015]].forEach(([bx,by])=>{const b=new T.Mesh(new T.SphereGeometry(.028,16,12),bm);b.position.set(bx,by,.04);h.add(b)});g.add(h);return h}
 function glitterMat(base,spark,o={}){const t=tex(glitterCanvas(base,spark));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(o.rep||2,o.rep||2);return phy({map:t,color:0xffffff,metalness:o.metal??.8,roughness:o.rough??.3,clearcoat:1,clearcoatRoughness:.08,emissive:new T.Color(o.em||0x000000),emissiveIntensity:o.ei||0})}
 function ribbonLoop(m,w,h,dir){const c=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(dir*w*.45,h*.55,.02),new T.Vector3(dir*w,h*.42,0),new T.Vector3(dir*w*.95,-h*.05,0),new T.Vector3(dir*w*.4,-h*.12,.02)],true);const g=new T.TubeGeometry(c,100,.085,18,true);const mm=new T.Mesh(g,m);mm.scale.z=.3;return mm}
 function buildTop(k){if(topG){disposeTree(topG)}topG=new T.Group();topG.position.set(0,Y0+H+(k==='hat'?.05:.18),0);treeG.add(topG);const G=topG;
  const stem=()=>{const m=gold();const sp=new T.Mesh(new T.CylinderGeometry(.035,.05,.32,16),m);sp.position.y=-.02;sp.userData.stem=1;G.add(sp);const c=new T.Mesh(new T.TorusGeometry(.06,.016,10,28),m);c.rotation.x=Math.PI/2;c.position.y=.13;c.userData.stem=1;G.add(c)};
  if(k==='star'){stem();const gm=phy({color:0xf2b844,metalness:1,roughness:.16,emissive:0xb87a10,emissiveIntensity:.35,clearcoat:1,clearcoatRoughness:.05});gm.flatShading=true;
   const st=new T.Mesh(facetStar(.5,.21,.13),gm);st.position.y=.42;G.add(st);
   const rimPts=[];for(let i=0;i<=10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.215:.515;rimPts.push(new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,0))}
   const rimM=glitterMat('#f6d27a','#fffbe8',{rep:6,ei:.25,em:0x6a4810});const rim=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rimPts,true,'catmullrom',0),200,.018,8,true),rimM);rim.position.y=.42;G.add(rim);
   const inner=new T.Mesh(ext(starShape(.2,.085),.015,.012),glitterMat('#fff1c2','#ffffff',{rep:3,metal:.4,rough:.25,em:0xffd27a,ei:.5}));inner.position.set(0,.42,.115);G.add(inner);
   const gem=new T.Mesh(new T.OctahedronGeometry(.055,0),phy({color:0xd0283e,roughness:0,metalness:.1,clearcoat:1,emissive:0x5a0010,emissiveIntensity:.4}));gem.scale.z=.55;gem.position.set(0,.42,.15);G.add(gem);
   for(let i=0;i<5;i++){const a=Math.PI/2+i*2*Math.PI/5;const d=new T.Mesh(new T.SphereGeometry(.022,12,10),phy({color:0xfff6e0,roughness:.05,clearcoat:1}));d.position.set(Math.cos(a)*.3,.42+Math.sin(a)*.3,.075);G.add(d)}
   const g=glowSprite(1.9,.8);g.position.y=.42;G.add(g);const l=new T.PointLight(0xffd27a,1,4);l.position.set(0,.42,.5);G.add(l)}
  else if(k==='hat'){const velvet=phy({color:0xb81d33,roughness:.85,sheen:1,sheenColor:new T.Color(0xff9aa6),sheenRoughness:.35});
   const c=new T.Mesh(new T.ConeGeometry(.32,.9,48,24),velvet);{const pa=c.geometry.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i)+.45,t=y/.9;const x=pa.getX(i),z=pa.getZ(i);const wob=1+.06*Math.sin(Math.atan2(z,x)*5+y*9)*(1-t);pa.setX(i,x*wob+Math.pow(t,2.2)*.36);pa.setZ(i,z*wob);pa.setY(i,pa.getY(i)-Math.pow(t,3)*.18)}c.geometry.computeVertexNormals()}c.position.y=.52;G.add(c);
   const fur=std({color:0xfbf8f2,roughness:1});const brG=new T.TorusGeometry(.32,.095,24,72);{const pa=brG.attributes.position;for(let i=0;i<pa.count;i++){const v=new T.Vector3().fromBufferAttribute(pa,i);const n=1+.12*(Math.sin(v.x*41)*Math.cos(v.y*37+v.z*29));const cx=v.clone();cx.z=0;cx.setLength(.32);const d=v.clone().sub(cx).multiplyScalar(n);pa.setXYZ(i,cx.x+d.x,cx.y+d.y,v.z*n)}brG.computeVertexNormals()}
   const br=new T.Mesh(brG,fur);br.rotation.x=Math.PI/2;br.position.y=.11;G.add(br);
   const ppG=new T.SphereGeometry(.13,64,48);{const pa=ppG.attributes.position;for(let i=0;i<pa.count;i++){const v=new T.Vector3().fromBufferAttribute(pa,i);v.multiplyScalar(1+.035*Math.sin(v.x*90)*Math.sin(v.y*85)*Math.sin(v.z*80));pa.setXYZ(i,v.x,v.y,v.z)}ppG.computeVertexNormals()}
   const pp=new T.Mesh(ppG,fur);pp.position.set(.37,.76,0);G.add(pp);
   holly(G,-.06,.16,.36,1.1,.2);
}
  else if(k==='bow'){const vel=phy({color:0xb3182e,roughness:.55,sheen:1,sheenColor:new T.Color(0xff8090),sheenRoughness:.3,clearcoat:.3,clearcoatRoughness:.3});const edge=glitterMat('#e2ae48','#fffbe8',{rep:8,ei:.3,em:0x4a3000});
   for(const sd of[-1,1]){const lp=ribbonLoop(vel,.46,.42,sd);lp.position.set(0,.4,0);G.add(lp);
    const tl=new T.Shape();tl.moveTo(-.07,0);tl.lineTo(.07,0);tl.lineTo(.09,-.48);tl.lineTo(0,-.4);tl.lineTo(-.09,-.48);tl.closePath();const tg=new T.Mesh(ext(tl,.015,.01),vel);tg.position.set(sd*.14,.18,.04);tg.rotation.z=sd*.42;tg.rotation.y=sd*.25;G.add(tg)}
   const kn=new T.Mesh(new T.SphereGeometry(.1,24,18),vel);kn.scale.set(.9,1,.6);kn.position.set(0,.4,.04);G.add(kn);const kb=new T.Mesh(new T.TorusGeometry(.085,.012,8,30),edge);kb.position.set(0,.4,.06);kb.scale.set(.85,1,1);G.add(kb);
   const p=new T.Mesh(new T.SphereGeometry(.035,16,12),phy({color:0xfff6e6,roughness:.08,clearcoat:1}));p.position.set(0,.4,.11);G.add(p)}
  else if(k==='heart'){const hs=heartShape(1);const hg=new T.ExtrudeGeometry(hs,{depth:.06,bevelEnabled:true,bevelThickness:.14,bevelSize:.09,bevelSegments:12,curveSegments:48});hg.center();
   const h=new T.Mesh(hg,glitterMat('#c4142c','#ffe9b8',{rep:5,metal:.25,rough:.12,em:0x2a0004,ei:.6}));h.position.y=.45;G.add(h);
   const pts=hs.getSpacedPoints(160).map(v=>new T.Vector3(v.x,v.y,0));const pip=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),260,.022,10,true),glitterMat('#e2ae48','#fffbe8',{rep:10,ei:.4,em:0x4a3000}));pip.position.set(0,.45+.07,0);pip.scale.setScalar(.98);G.add(pip);
   for(let i=0;i<14;i++){const t=i/14;const v=hs.getPoint(t);const b=new T.Mesh(new T.SphereGeometry(.018,10,8),phy({color:0xfff6e6,roughness:.05,clearcoat:1}));b.position.set(v.x*.78,.45+v.y*.78+.07,.15);G.add(b)}
   holly(G,0,.82,.1,.9,0);stem();const g=glowSprite(2.2,.6);g.position.y=.45;G.add(g)}
  else if(k==='flake'){stem();const fm=phy({map:tex(glitterCanvas('#eef6ff','#ffffff')),color:0xffffff,roughness:.2,metalness:.3,clearcoat:1,iridescence:1,iridescenceIOR:1.35,iridescenceThicknessRange:[250,600],emissive:0xa8d0ff,emissiveIntensity:.45});
   const f=flakeGroup(1.25,fm);f.position.y=.5;G.add(f);const f2=flakeGroup(.62,phy({color:0xe2f0ff,roughness:.1,metalness:.6,clearcoat:1,emissive:0x7fa6d0,emissiveIntensity:.3}));f2.rotation.z=Math.PI/6;f2.position.set(0,.5,.04);G.add(f2);
   const bm=phy({color:0xf4fbff,roughness:0,metalness:.05,clearcoat:1,iridescence:1,emissive:0x7fa6d0,emissiveIntensity:.3});for(let i=0;i<6;i++){const a=i*Math.PI/3;for(const [r,sz] of[[.64,.04],[.46,.022],[.3,.018]]){const b=new T.Mesh(new T.SphereGeometry(sz,14,10),bm);b.position.set(-Math.sin(a)*r,.5+Math.cos(a)*r,0);G.add(b)}}
   const cg=new T.Mesh(new T.IcosahedronGeometry(.085,0),phy({color:0xdff0ff,roughness:0,metalness:.1,clearcoat:1,iridescence:1,emissive:0x6d93c0,emissiveIntensity:.35}));cg.scale.z=.6;cg.position.set(0,.5,.05);G.add(cg);
   const g=glowSprite(2.4,.7);g.position.y=.5;G.add(g)}
  else if(k==='bell'){const bandT=tex(goldBandCanvas()),bandR=new T.CanvasTexture(goldBandCanvas(1));const bm=phy({map:bandT,roughnessMap:bandR,roughness:1,metalness:.85,emissive:0x5a3a00,emissiveIntensity:.35,clearcoat:.7,clearcoatRoughness:.1});
   for(const sd of[-1,1]){const b=new T.Mesh(bellGeo(1.1),bm);b.material.side=T.DoubleSide;b.position.set(sd*.3,.3,-.02);b.rotation.z=-sd*.2;b.rotation.y=sd*.25;G.add(b);const lip=new T.Mesh(new T.TorusGeometry(.33,.022,10,48),gold());lip.rotation.x=Math.PI/2;lip.position.set(0,-.295,0);b.add(lip);const cl=new T.Mesh(new T.SphereGeometry(.065,18,14),gold());cl.position.set(0,-.3,0);b.add(cl)}
   const r=phy({color:0xb3182e,roughness:.55,sheen:1,sheenColor:new T.Color(0xff8090),sheenRoughness:.3});for(const sd of[-1,1]){const lp=ribbonLoop(r,.26,.24,sd);lp.position.set(0,.64,.05);G.add(lp)}
   const kn=new T.Mesh(new T.SphereGeometry(.065,18,14),r);kn.scale.set(.9,1,.6);kn.position.set(0,.64,.07);G.add(kn);holly(G,0,.6,.1,.9,0)}
  else if(k==='crown'){const bandT=tex(goldBandCanvas()),bandR=new T.CanvasTexture(goldBandCanvas(1));bandT.wrapS=bandR.wrapS=T.RepeatWrapping;bandT.repeat.x=bandR.repeat.x=3;const gm=phy({map:bandT,roughnessMap:bandR,roughness:1,metalness:.9,emissive:0x5a3a00,emissiveIntensity:.35,clearcoat:.6});
   const ring=new T.Mesh(new T.CylinderGeometry(.36,.32,.22,64,1,true),gm);ring.material.side=T.DoubleSide;ring.position.y=.14;G.add(ring);
   const cap=new T.Mesh(new T.SphereGeometry(.31,40,20,0,Math.PI*2,0,Math.PI/2),phy({color:0x5e0a1a,roughness:.75,sheen:1,sheenColor:new T.Color(0xb03048),sheenRoughness:.4}));cap.position.y=.2;cap.scale.y=.85;G.add(cap);
   for(const y of[.03,.25]){const t=new T.Mesh(new T.TorusGeometry(y<.1?.322:.36,.018,10,80),gold());t.rotation.x=Math.PI/2;t.position.y=y;G.add(t)}
   const pm=phy({color:0xfff4e4,roughness:.08,clearcoat:1,sheen:.6});for(let i=0;i<8;i++){const a=i*Math.PI/4;const sh=new T.Shape();sh.moveTo(-.08,0);sh.quadraticCurveTo(-.05,.14,0,.24);sh.quadraticCurveTo(.05,.14,.08,0);sh.closePath();const sp=new T.Mesh(ext(sh,.02,.012),gold());sp.position.set(Math.sin(a)*.355,.36,Math.cos(a)*.355);sp.rotation.y=a;G.add(sp);
    const pe=new T.Mesh(new T.SphereGeometry(.04,16,12),pm);pe.position.set(Math.sin(a)*.355,.5,Math.cos(a)*.355);G.add(pe);
    const gem=new T.Mesh(new T.SphereGeometry(.045,18,12),phy({color:[0xd0283e,0x2f63c4,0x2f8f5b][i%3],roughness:0,metalness:.05,clearcoat:1,transmission:.2,emissive:[0x5a0010,0x0a1f55,0x0a3a20][i%3],emissiveIntensity:.5}));gem.scale.z=.5;gem.position.set(Math.sin(a)*.37,.14,Math.cos(a)*.37);gem.rotation.y=a;G.add(gem)}
   const orb=new T.Mesh(new T.SphereGeometry(.07,24,16),gold());orb.position.y=.5;G.add(orb);const cr=new T.Mesh(ext(starShape(.08,.035),.02,.01),gold());cr.position.y=.62;G.add(cr);const g=glowSprite(2,.5);g.position.y=.35;G.add(g)}
  else if(k==='moon'){stem();const pts=[];const r1=.44,c2=new T.Vector2(-.18,.06),r2=.37;for(let i=0;i<=90;i++){const a=Math.PI+i/90*Math.PI*2;const p=new T.Vector2(Math.cos(a)*r1,Math.sin(a)*r1);if(p.distanceTo(c2)>=r2)pts.push(p)}for(let i=0;i<=90;i++){const a=Math.PI*.95-i/90*Math.PI*1.9;const p=new T.Vector2(c2.x+Math.cos(a)*r2,c2.y+Math.sin(a)*r2);if(p.length()<r1)pts.push(p)}
   const sh=new T.Shape(pts);const mg=new T.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelThickness:.06,bevelSize:.045,bevelSegments:8,curveSegments:48});mg.center();
   const m=new T.Mesh(mg,glitterMat('#f6d97a','#fffbe8',{rep:4,ei:.45,em:0x6a5200}));m.position.set(.05,.48,0);G.add(m);
   const lash=new T.Mesh(new T.TorusGeometry(.05,.008,8,20,Math.PI),phy({color:0x5a3a10,roughness:.6}));lash.position.set(.18,.52,.1);lash.rotation.z=Math.PI;G.add(lash);
   const ch=new T.Mesh(new T.SphereGeometry(.035,12,10),std({color:0xff8f9c,transparent:true,opacity:.6}));ch.scale.set(1,.6,.3);ch.position.set(.2,.42,.095);G.add(ch);
   const sg=gold();for(const [x,y,len,sz] of[[-.1,.36,.22,.07],[.06,.3,.32,.055],[-.2,.5,.14,.05]]){const str=new T.Mesh(new T.CylinderGeometry(.004,.004,len,4),std({color:0xe9dcc0}));str.position.set(x,y-len/2+.06,-.02);G.add(str);const s2=new T.Mesh(ext(starShape(sz,sz*.42),.02,.012),glitterMat('#f6d27a','#ffffff',{rep:2,ei:.5,em:0x6a4810}));s2.position.set(x,y-len+.06,-.02);G.add(s2)}
   const g=glowSprite(2.2,.65);g.position.y=.45;G.add(g)}
  G.traverse(m=>{if(m.isMesh)m.castShadow=true})}

 /* ---------- ground ---------- */
 function aoCanvas(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(20,10,4,.55)');g.addColorStop(.55,'rgba(20,10,4,.25)');g.addColorStop(1,'rgba(20,10,4,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return c}
 function buildGround(bg){disposeTree(groundG);groundG=new T.Group();world.add(groundG);const B=WP.BM[bg]||{},out=B.out;
  if(B.photo||B.plain){const sh=new T.Mesh(new T.CircleGeometry(2.6,64),new T.ShadowMaterial({opacity:.38}));sh.rotation.x=-Math.PI/2;sh.position.y=.005;sh.receiveShadow=true;groundG.add(sh);const ao=new T.Mesh(new T.CircleGeometry(1.5,48),new T.MeshBasicMaterial({map:tex(aoCanvas()),transparent:true,depthWrite:false}));ao.rotation.x=-Math.PI/2;ao.position.y=.008;groundG.add(ao)}
  else if(out){const g=new T.SphereGeometry(2.6,64,16,0,Math.PI*2,0,Math.PI/2);const m=new T.Mesh(g,std({color:0xf4f8fb,roughness:.85}));m.scale.y=.12;m.receiveShadow=true;groundG.add(m)}
  else{const sk=new T.Mesh(new T.CylinderGeometry(2.05,2.15,.04,72),phy({color:0x9e1b2c,roughness:.85,sheen:1,sheenColor:new T.Color(0xff7d8c),sheenRoughness:.6}));sk.position.y=.02;sk.receiveShadow=true;const pa=sk.geometry.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),a=Math.atan2(z,x);if(Math.hypot(x,z)>1.9)pa.setY(i,pa.getY(i)+Math.sin(a*14)*.025)}
   const trim=new T.Mesh(new T.TorusGeometry(2.12,.1,16,120),std({color:0xf8f5ef,roughness:1}));trim.rotation.x=Math.PI/2;trim.position.y=.07;trim.receiveShadow=true;groundG.add(sk,trim)}}

 /* ---------- ornaments ---------- */
 const OCACHE={};
 function makeOrn(k){const g=new T.Group();const add=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  const capM=gold();const capG=new T.CylinderGeometry(.042,.046,.055,32,2);{const pa=capG.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),a=Math.atan2(z,x),k=1+.08*Math.cos(a*16);pa.setX(i,x*k);pa.setZ(i,z*k)}capG.computeVertexNormals()}add(new T.Mesh(capG,capM),0,-.035);const capRing=add(new T.Mesh(new T.TorusGeometry(.046,.007,8,32),capM),0,-.062);capRing.rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(new T.Mesh(new T.ConeGeometry(.008,.02,6),capM),Math.cos(a)*.04,-.005,Math.sin(a)*.04)}const loop=add(new T.Mesh(new T.TorusGeometry(.024,.006,8,20),capM),0,0);
  const ball=(m,extra)=>{const b=add(new T.Mesh(new T.SphereGeometry(.17,48,32),m),0,-.22);if(extra)extra(b);return b};
  if(k==='red'){const ft=tex(filigreeCanvas());ball(phy({map:ft,metalness:.25,roughness:.14,clearcoat:1,clearcoatRoughness:.04}));const gm=add(new T.Mesh(new T.OctahedronGeometry(.022),phy({color:0xfff4d0,roughness:.02,metalness:.1,clearcoat:1})),0,-.22,.172);gm.scale.z=.5}
  else if(k==='gold'){const gt=tex(goldBandCanvas()),grf=new T.CanvasTexture(goldBandCanvas(1));ball(phy({map:gt,roughnessMap:grf,roughness:1,metalness:.7,emissive:0x6a4810,emissiveIntensity:.45,clearcoat:.6,clearcoatRoughness:.12}));const b=satin(0xc8283c);for(const sd of[-1,1]){const lp=add(new T.Mesh(new T.TorusGeometry(.045,.014,12,28),b),sd*.05,-.075,.03);lp.scale.set(1.3,.8,.5);lp.rotation.z=sd*.3;const tl=add(new T.Mesh(new T.BoxGeometry(.026,.09,.008),b),sd*.025,-.12,.1);tl.rotation.z=sd*.35;tl.rotation.x=-.5}add(new T.Mesh(new T.SphereGeometry(.02,12,10),b),0,-.075,.035)}
  else if(k==='blue'){const t=tex(flakeCanvas('#2f63c4'));ball(phy({map:t,metalness:.3,roughness:.12,clearcoat:1}))}
  else if(k==='silver'){const st=tex(swirlCanvas()),sr=new T.CanvasTexture(swirlCanvas(1));ball(phy({map:st,roughnessMap:sr,roughness:1,metalness:.95,clearcoat:.7,clearcoatRoughness:.1}));const gm=phy({color:0xeaf4ff,roughness:0,metalness:.1,clearcoat:1,iridescence:1,iridescenceIOR:1.4,emissive:0x6f8fb0,emissiveIntensity:.25});const gg=new T.OctahedronGeometry(.016);for(let i=0;i<18;i++){const a=i/18*Math.PI*2;const m=add(new T.Mesh(gg,gm),Math.sin(a)*.172,-.22,Math.cos(a)*.172);m.rotation.y=a;m.scale.z=.6}const rg=add(new T.Mesh(new T.TorusGeometry(.171,.006,8,64),gold()),0,-.22);rg.rotation.x=Math.PI/2}
  else if(k==='bell'){const b=add(new T.Mesh(bellGeo(.62),gold()),0,-.2);b.material.side=T.DoubleSide;add(new T.Mesh(new T.SphereGeometry(.035,14,10),gold()),0,-.38);const r=satin(0xc8283c);for(const sd of[-1,1]){const lp=add(new T.Mesh(new T.TorusGeometry(.05,.018,10,24),r),sd*.06,-.06,.02);lp.scale.set(1.3,.8,.6)}}
  else if(k==='cane'){loop.visible=false;g.children[0].visible=false;const st=tex(stripeCanvas());st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(9,1);const cu=new T.CurvePath();cu.add(new T.LineCurve3(new T.Vector3(.08,-.5,0),new T.Vector3(.08,-.08,0)));cu.add(new T.CubicBezierCurve3(new T.Vector3(.08,-.08,0),new T.Vector3(.08,.06,0),new T.Vector3(-.12,.06,0),new T.Vector3(-.12,-.08,0)));add(new T.Mesh(new T.TubeGeometry(cu,64,.034,14),phy({map:st,roughness:.25,clearcoat:1})),0,-.02);add(new T.Mesh(new T.SphereGeometry(.034,14,10),phy({color:0xfffaf3,roughness:.25,clearcoat:1})),.08,-.52);add(new T.Mesh(new T.SphereGeometry(.034,14,10),phy({color:0xfffaf3,roughness:.25,clearcoat:1})),-.12,-.1)}
  else if(k==='ginger'){loop.visible=false;g.children[0].visible=false;const m=std({color:0xa65c27,roughness:.8});const ic=std({color:0xffffff,roughness:.5});
   const head=add(new T.Mesh(new T.SphereGeometry(.085,28,20),m),0,-.1);head.scale.z=.45;const body=add(new T.Mesh(new T.CapsuleGeometry(.075,.11,8,20),m),0,-.27);body.scale.z=.45;
   for(const sd of[-1,1]){const a=add(new T.Mesh(new T.CapsuleGeometry(.032,.1,6,12),m),sd*.11,-.23);a.rotation.z=sd*1.2;a.scale.z=.55;const l=add(new T.Mesh(new T.CapsuleGeometry(.036,.11,6,12),m),sd*.055,-.42);l.rotation.z=sd*.35;l.scale.z=.55;add(new T.Mesh(new T.SphereGeometry(.011,8,6),std({color:0x2a1408})),sd*.03,-.09,.04);{const ch=add(new T.Mesh(new T.SphereGeometry(.014,12,8),std({color:0xff8f9c,roughness:.9,transparent:true,opacity:.7})),sd*.05,-.115,.036);ch.scale.set(1,.6,.3)}for(const dy of[0,.02])add(new T.Mesh(new T.BoxGeometry(.035,.007,.006),ic),sd*.15,-.25+dy,.02).rotation.z=sd*1.2}
   const sm=add(new T.Mesh(new T.TorusGeometry(.03,.006,6,16,Math.PI),ic),0,-.12,.04);sm.rotation.z=Math.PI;
   [[-.24,0xd0283e],[-.29,0x2f8f5b],[-.34,0xd0283e]].forEach(([y,c])=>add(new T.Mesh(new T.SphereGeometry(.014,10,8),phy({color:c,roughness:.2,clearcoat:1})),0,y,.034));
   const tw=new T.Mesh(new T.TorusGeometry(.025,.005,8,16),std({color:0xd0283e}));tw.position.y=-.005;g.add(tw)}
  else if(k==='flake'){loop.position.y=0;g.children[0].visible=false;const gl=tex(glitterCanvas('#eef6ff','#ffffff'));const fm=phy({map:gl,color:0xffffff,roughness:.22,metalness:.25,clearcoat:1,iridescence:1,iridescenceIOR:1.35,iridescenceThicknessRange:[250,600],emissive:0xa8d0ff,emissiveIntensity:.4});const f=flakeGroup(.55,fm);f.position.y=-.3;g.add(f);
   const bm=phy({color:0xf4fbff,roughness:0,metalness:.05,clearcoat:1,iridescence:1,emissive:0x7fa6d0,emissiveIntensity:.3});for(let i=0;i<6;i++){const a=i*Math.PI/3;for(const [r,s] of[[.285,.022],[.2,.012]]){const b=new T.Mesh(new T.SphereGeometry(s,14,10),bm);b.position.set(-Math.sin(a)*r,Math.cos(a)*r,0);f.add(b)}}
   const cg=new T.Mesh(new T.IcosahedronGeometry(.045,0),phy({color:0xdff0ff,roughness:0,metalness:.1,clearcoat:1,iridescence:1,emissive:0x6d93c0,emissiveIntensity:.3}));cg.scale.z=.6;f.add(cg);f.traverse(m=>{if(m.isMesh)m.castShadow=true})}
  else if(k==='heart'){g.children[0].visible=false;const hs=heartShape(.5);const hg=new T.ExtrudeGeometry(hs,{depth:.04,bevelEnabled:true,bevelThickness:.075,bevelSize:.05,bevelSegments:10,curveSegments:48});hg.computeBoundingBox();const c0=new T.Vector3();hg.boundingBox.getCenter(c0);hg.translate(-c0.x,-c0.y,-c0.z);
   const gl=tex(glitterCanvas('#c4142c','#ffe9b8'));gl.wrapS=gl.wrapT=T.RepeatWrapping;gl.repeat.set(5,5);const h=add(new T.Mesh(hg,phy({map:gl,color:0xffffff,roughness:.12,metalness:.25,clearcoat:1,clearcoatRoughness:.02,emissive:0x2a0004,emissiveIntensity:.6})),0,-.2);
   const pts=hs.getSpacedPoints(140),ring=[];for(let i=0;i<pts.length-1;i++){const a=pts[(i+pts.length-2)%(pts.length-1)],b=pts[(i+1)%(pts.length-1)],p=pts[i];const n=new T.Vector2(b.y-a.y,-(b.x-a.x)).normalize();ring.push(new T.Vector3(p.x+n.x*.05-c0.x,p.y+n.y*.05-c0.y,0))}
   const cent=ring.reduce((s,v)=>s.add(v),new T.Vector3()).multiplyScalar(1/ring.length);ring.forEach(v=>{const d=new T.Vector3(v.x-cent.x,v.y-cent.y,0);if(d.length()>0){}});
   const pip=add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ring,true),240,.014,10,true),phy({map:tex(glitterCanvas('#e2ae48','#fffbe8')),metalness:.9,roughness:.32,emissive:0x4a3000,emissiveIntensity:.4})),0,-.2);
}
  else if(k==='gift'){g.children[0].visible=false;const W=WP.WM.green;const m=std({map:tex(wrapCanvas(W)),roughness:.6});add(new T.Mesh(new T.BoxGeometry(.24,.2,.24),m),0,-.2);const lid=add(new T.Mesh(new T.BoxGeometry(.26,.05,.26),m),0,-.08);const r=satin(0xd0283e);add(new T.Mesh(new T.BoxGeometry(.05,.255,.265),r),0,-.18);add(new T.Mesh(new T.BoxGeometry(.265,.255,.05),r),0,-.18);for(const sd of[-1,1]){const lp=add(new T.Mesh(new T.TorusGeometry(.05,.016,10,24),r),sd*.05,-.02);lp.rotation.y=sd*.4;lp.scale.set(1.2,.9,.6)}}
  else if(k==='drop'){const p=[];for(let i=0;i<=40;i++){const t=i/40,a=t*Math.PI;const r=Math.sin(a)*(.05+.12*t*t*1.25);p.push(new T.Vector2(Math.max(.001,r),-t*.44))}const dg=new T.LatheGeometry(p,64);
   {const pa=dg.attributes.position,cl=[];const c1=new T.Color(0x7fe6e2),c2=new T.Color(0x0d6f86),cc=new T.Color();for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),t=-y/.44,an=Math.atan2(z,x),f=1+.09*Math.cos(an*8+t*7)*Math.sin(t*Math.PI);pa.setX(i,x*f);pa.setZ(i,z*f);cc.copy(c1).lerp(c2,Math.min(1,t*1.2));cl.push(cc.r,cc.g,cc.b)}dg.setAttribute('color',new T.Float32BufferAttribute(cl,3));dg.computeVertexNormals()}
   add(new T.Mesh(dg,phy({vertexColors:true,metalness:.25,roughness:.05,clearcoat:1,clearcoatRoughness:0,iridescence:.7,iridescenceIOR:1.3,envMapIntensity:1.6})),0,-.06);
   const gb=phy({map:tex(glitterCanvas('#e0ad46','#fffbe8')),metalness:.85,roughness:.35,emissive:0x4a3000,emissiveIntensity:.4});const rr1=add(new T.Mesh(new T.TorusGeometry(.105,.011,10,48),gb),0,-.3);rr1.rotation.x=Math.PI/2;add(new T.Mesh(new T.SphereGeometry(.016,14,10),gold()),0,-.51)}
  else if(k==='owl'){g.children[0].visible=false;const ft=tex(featherCanvas('#f6f1e6','#c9a76c','rgba(150,110,60,.55)'));ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(2,2);const w=std({map:ft,roughness:.85});
   const wt=tex(featherCanvas('#9a7653','#e6d2ab','rgba(60,35,15,.6)'));wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(1.5,2);const wm=std({map:wt,roughness:.8});
   const b=add(new T.Mesh(new T.SphereGeometry(.15,40,30),w),0,-.25);b.scale.set(1,1.15,.9);const hd=add(new T.Mesh(new T.SphereGeometry(.115,40,30),w),0,-.08);hd.scale.z=.9;
   const fc=std({color:0xfffcf6,roughness:.9});const eyeG=new T.SphereGeometry(.05,24,16);
   for(const sd of[-1,1]){const disc=add(new T.Mesh(eyeG,fc),sd*.047,-.075,.07);disc.scale.set(1.05,1.05,.45);
    add(new T.Mesh(new T.SphereGeometry(.03,20,14),phy({color:0xf2b630,roughness:.1,clearcoat:1,emissive:0x5a3800,emissiveIntensity:.3})),sd*.047,-.075,.088).scale.z=.5;
    add(new T.Mesh(new T.SphereGeometry(.016,14,10),phy({color:0x0b0b0b,roughness:.05,clearcoat:1})),sd*.047,-.075,.1).scale.z=.5;add(new T.Mesh(new T.SphereGeometry(.0055,8,6),std({color:0xffffff,emissive:0xffffff,emissiveIntensity:.8})),sd*.047+.007,-.068,.108);
    const br=add(new T.Mesh(new T.TorusGeometry(.04,.007,8,20,Math.PI*.8),phy({map:tex(glitterCanvas('#d9a23a','#fffbe8')),metalness:.8,roughness:.35,emissive:0x4a3000,emissiveIntensity:.4})),sd*.047,-.075,.085);br.rotation.z=Math.PI*.1+(sd>0?0:Math.PI*.0);
    const ear=add(new T.Mesh(new T.ConeGeometry(.032,.08,14),wm),sd*.075,.025,0);ear.rotation.z=-sd*.45;
    const wing=add(new T.Mesh(new T.SphereGeometry(.08,24,18),wm),sd*.135,-.26,-.005);wing.scale.set(.42,1.05,.8);wing.rotation.z=sd*.15;
    for(let t=-1;t<=1;t++)add(new T.Mesh(new T.CapsuleGeometry(.008,.02,4,8),gold()),sd*.05+t*.016,-.42,.07).rotation.x=Math.PI/2.4}
   const belly=add(new T.Mesh(new T.SphereGeometry(.1,28,20),std({map:tex(featherCanvas('#fffaf0','#e3cfa6','rgba(170,130,80,.4)')),roughness:.9})),0,-.27,.06);belly.scale.set(.95,1.1,.62);
   add(new T.Mesh(new T.ConeGeometry(.016,.045,10),phy({color:0xe0902c,roughness:.3,clearcoat:.6})),0,-.11,.11).rotation.x=Math.PI}
  else if(k==='star'){g.children[0].visible=false;const fs=(ro,ri,d)=>{const P=[],pos=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?ri:ro;P.push([Math.cos(a)*r,Math.sin(a)*r])}for(let i=0;i<10;i++){const a=P[i],b=P[(i+1)%10];pos.push(0,0,d,a[0],a[1],0,b[0],b[1],0,0,0,-d,b[0],b[1],0,a[0],a[1],0)}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.computeVertexNormals();return ge};
   const gm=phy({color:0xffd27a,metalness:.8,roughness:.2,emissive:0x8a5a10,emissiveIntensity:.55,clearcoat:1,clearcoatRoughness:.05});add(new T.Mesh(fs(.21,.088,.075),gm),0,-.21);
   const ig=phy({map:tex(glitterCanvas('#d8a338','#fffbe8')),metalness:.8,roughness:.4,emissive:0x5a3a00,emissiveIntensity:.4});const inner=add(new T.Mesh(fs(.12,.05,.05),ig),0,-.21,.03);
   const rb=add(new T.Mesh(new T.OctahedronGeometry(.03),phy({color:0xd0102e,roughness:0,metalness:.2,clearcoat:1,emissive:0x40000a,emissiveIntensity:.6})),0,-.21,.085);rb.scale.z=.55;
   for(let i=0;i<5;i++){const a=Math.PI/2+i*Math.PI*2/5;add(new T.Mesh(new T.SphereGeometry(.012,12,10),phy({color:0xfff8ea,roughness:.05,clearcoat:1})),Math.cos(a)*.2,-.21+Math.sin(a)*.2,0)}}
  else if(k==='cone'){loop.position.y=0;g.children[0].visible=false;const sm=std({color:0x7a4a24,roughness:.85}),tip=std({color:0xf4f8fb,roughness:.9});add(new T.Mesh(new T.SphereGeometry(.07,16,12),std({color:0x4a2a12,roughness:1})),0,-.24).scale.set(1,1.9,1);
   for(let i=0;i<70;i++){const t=i/70,y=-.06-t*.36,rr2=Math.sin(Math.PI*(.15+t*.8))*.1+.02,a=i*2.4;const sc=add(new T.Mesh(new T.SphereGeometry(.034,10,6),i<18?tip:sm),Math.cos(a)*rr2,y,Math.sin(a)*rr2);sc.scale.set(1,.45,.8);sc.lookAt(Math.cos(a)*rr2*3,y+.12,Math.sin(a)*rr2*3)}
   const lf=std({color:0x2f8f5b,roughness:.6});for(const sd of[-1,1]){const l=add(new T.Mesh(new T.SphereGeometry(.035,12,8),lf),sd*.04,-.03,.02);l.scale.set(1.3,.35,.6);l.rotation.z=sd*.4}add(new T.Mesh(new T.SphereGeometry(.016,10,8),phy({color:0xd0283e,clearcoat:1,roughness:.1})),0,-.025,.04)}
  else if(k==='stocking'){g.children[0].visible=false;const sh=new T.Shape();sh.moveTo(-.08,0);sh.lineTo(.06,0);sh.lineTo(.06,-.18);sh.bezierCurveTo(.06,-.22,.09,-.24,.13,-.26);sh.bezierCurveTo(.2,-.29,.19,-.38,.11,-.38);sh.bezierCurveTo(.03,-.38,-.04,-.33,-.07,-.29);sh.bezierCurveTo(-.09,-.26,-.08,-.22,-.08,-.18);sh.lineTo(-.08,0);
   const sg=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelThickness:.025,bevelSize:.016,bevelSegments:5,curveSegments:28});sg.translate(0,0,-.025);const kt=tex(knitCanvas());kt.repeat.set(1/.3,1/.4);kt.offset.set(.09/.3*(1/.3)*.3,.39/.4*(1/.4)*.4);add(new T.Mesh(sg,phy({map:kt,roughness:.95,sheen:.4,sheenColor:new T.Color(0xffb0b8),sheenRoughness:.8})),0,-.07);
   const cg=new T.CapsuleGeometry(.048,.13,8,24);{const pa=cg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i);const n=1+.13*(Math.sin(x*140)*Math.sin(y*120+1)*Math.sin(z*150+2));pa.setXYZ(i,x*n,y,z*n)}cg.computeVertexNormals()}
   const cuff=add(new T.Mesh(cg,std({color:0xfbf8f2,roughness:1})),-.01,-.06);cuff.rotation.z=Math.PI/2;cuff.scale.z=.9;
   const lf=std({color:0x2f8f5b,roughness:.45});for(const sd of[-1,1]){const l=add(new T.Mesh(new T.SphereGeometry(.03,14,10),lf),.04+sd*.026,-.04,.065);l.scale.set(1.45,.5,.35);l.rotation.z=sd*.6}for(const [x,y] of[[.035,-.048],[.048,-.04],[.04,-.032]])add(new T.Mesh(new T.SphereGeometry(.011,10,8),phy({color:0xd0102e,clearcoat:1,roughness:.08})),x,y,.08);
   const bl=add(new T.Mesh(bellGeo(.16),gold()),-.045,-.115,.065);bl.material.side=T.DoubleSide;add(new T.Mesh(new T.SphereGeometry(.007,8,6),gold()),-.045,-.14,.065)}
  else if(k==='snowman'){g.children[0].visible=false;const w=std({color:0xf8f9fb,roughness:.85});const b=add(new T.Mesh(new T.SphereGeometry(.13,32,24),w),0,-.34);const hd=add(new T.Mesh(new T.SphereGeometry(.095,32,24),w),0,-.15);
   const blk=std({color:0x1d1d1d,roughness:.5});add(new T.Mesh(new T.CylinderGeometry(.11,.11,.012,32),blk),0,-.07);add(new T.Mesh(new T.CylinderGeometry(.065,.07,.1,32),blk),0,-.015);const band=add(new T.Mesh(new T.CylinderGeometry(.071,.071,.02,32),satin(0xc8283c)),0,-.05);
   for(const sd of[-1,1]){add(new T.Mesh(new T.SphereGeometry(.013,12,10),phy({color:0x151515,roughness:.1,clearcoat:1})),sd*.033,-.135,.085);add(new T.Mesh(new T.SphereGeometry(.004,8,6),std({color:0xffffff,emissive:0xffffff,emissiveIntensity:.8})),sd*.033+.004,-.13,.097);const ch=add(new T.Mesh(new T.SphereGeometry(.018,14,10),std({color:0xff8f9c,roughness:.9,transparent:true,opacity:.75})),sd*.058,-.165,.072);ch.scale.set(1,.6,.3);ch.lookAt(sd*.2,-.165,.5)}for(let i=0;i<5;i++){const a=-.5+i*.25;add(new T.Mesh(new T.SphereGeometry(.0055,8,6),blk),Math.sin(a)*.035,-.19-Math.cos(a)*.008,.087)}{const hl=std({color:0x2f8f5b,roughness:.45});for(const sd of[-1,1]){const l=add(new T.Mesh(new T.SphereGeometry(.022,12,8),hl),.045+sd*.018,-.03,.06);l.scale.set(1.4,.45,.35);l.rotation.z=sd*.5}for(const [x,y] of[[.04,-.035],[.05,-.028]])add(new T.Mesh(new T.SphereGeometry(.009,10,8),phy({color:0xd0102e,clearcoat:1,roughness:.08})),x,y,.07)}const nose=add(new T.Mesh(new T.ConeGeometry(.014,.08,12),std({color:0xe0782c,roughness:.6})),0,-.155,.12);nose.rotation.x=Math.PI/2;
   const sc=add(new T.Mesh(new T.TorusGeometry(.085,.022,10,32),phy({color:0xc8283c,roughness:.9,sheen:.6,sheenColor:new T.Color(0xff8a96)})),0,-.225);sc.rotation.x=Math.PI/2+.15;const tl=add(new T.Mesh(new T.BoxGeometry(.04,.11,.018),sc.material),.05,-.29,.09);tl.rotation.z=-.3;
   [-.3,-.36,-.42].forEach(y=>add(new T.Mesh(new T.SphereGeometry(.012,10,8),blk),0,y,Math.sqrt(Math.max(0,.13*.13-(y+.34)**2))+.004));
   for(const sd of[-1,1]){const arm=add(new T.Mesh(new T.CylinderGeometry(.006,.008,.12,6),std({color:0x5a3a22})),sd*.15,-.29);arm.rotation.z=sd*.85}}
  else if(k==='wreath'){g.children[0].visible=false;add(new T.Mesh(new T.TorusGeometry(.13,.04,12,40),std({color:0x123d27,roughness:1})),0,-.2);const lg=new T.SphereGeometry(.04,10,6);const l1=std({color:0x2f8f5b,roughness:.55}),l2=std({color:0x1f6b45,roughness:.55});
   for(let i=0;i<54;i++){const a=i/54*Math.PI*2,r=.13+(i%3-1)*.03;const l=add(new T.Mesh(lg,i%2?l1:l2),Math.cos(a)*r,-.2+Math.sin(a)*r,(i%3-1)*.015+.02);l.scale.set(1.3,.42,.25);l.rotation.z=a+.9+(i%2)*.4}
   const br=phy({color:0xd0283e,roughness:.12,clearcoat:1});for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.2,r=.13+((i*7)%3-1)*.035;add(new T.Mesh(new T.SphereGeometry(.014,10,8),br),Math.cos(a)*r,-.2+Math.sin(a)*r,.05)}
   const pc=std({color:0x7a4a24,roughness:.9});[[.1,-.31],[-.11,-.3]].forEach(([x,y])=>add(new T.Mesh(new T.SphereGeometry(.028,10,8),pc),x,y,.05).scale.set(.8,1.3,.8));
   const bw=satin(0xc8283c);for(const sd of[-1,1]){const lp=add(new T.Mesh(new T.TorusGeometry(.04,.013,10,24),bw),sd*.045,-.34,.06);lp.scale.set(1.3,.8,.5)}add(new T.Mesh(new T.SphereGeometry(.018,10,8),bw),0,-.34,.065)}
  else if(k==='finial'){const G2=(t,c,s)=>Math.exp(-Math.pow((t-c)/s,2));const p=[];for(let i=0;i<=80;i++){const t=i/80;const r=t<.52?.026+.034*G2(t,.1,.03)+.088*G2(t,.31,.08)+.026*G2(t,.5,.025):.039*Math.pow(Math.max(0,1-(t-.52)/.36),1.35);p.push(new T.Vector2(Math.max(.002,r),-t*.62))}
   const fg=new T.LatheGeometry(p,64);{const pa=fg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),t=-y/.62,an=Math.atan2(z,x),f=1+.07*Math.cos(an*12)*G2(t,.31,.09);pa.setX(i,x*f);pa.setZ(i,z*f)}fg.computeVertexNormals()}
   add(new T.Mesh(fg,phy({map:tex(finialCanvas()),metalness:.55,roughness:.1,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.5})),0,-.06);
   const gm=phy({map:tex(glitterCanvas('#e0ad46','#fffbe8')),metalness:.85,roughness:.3,emissive:0x4a3000,emissiveIntensity:.4});for(const [t,r] of[[.17,.034],[.45,.036],[.565,.034]]){add(new T.Mesh(new T.TorusGeometry(r,.007,8,40),gm),0,-.06-t*.62).rotation.x=Math.PI/2}add(new T.Mesh(new T.SphereGeometry(.013,12,10),gold()),0,-.06-.62*.89)}
  else ball(phy({color:0xc8283c,roughness:.15,clearcoat:1}));
  if(!g.children[0].visible)for(let i=1;i<10;i++)g.children[i].visible=false;
  return g}
 function labelSprite(text){const t=tex(labelCanvas(text));const m=new T.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false});const s=new T.Sprite(m);s.scale.set(1.36,.34,1);s.renderOrder=10;return s}
 const posOn=(h,a,off=.06)=>{const r=rad(h)*1.0+off;return new T.Vector3(Math.sin(a)*r,Y0+h*H,Math.cos(a)*r)};
 const thread=()=>{const m=new T.Mesh(new T.CylinderGeometry(.003,.003,.14,4),std({color:0xe9dcc0}));m.position.y=.07;return m};
 const wishObjs=new Map();
 I.setWishes=(list,newId)=>{const keep=new Set();list.forEach(w=>{keep.add(w.id);let o2=wishObjs.get(w.id);const sig=w.orn+'|'+w.h3+'|'+w.a3+'|'+w.label;if(o2&&o2.sig===sig)return;if(o2){disposeTree(o2.g)}
   const g=new T.Group();const orn=makeOrn(w.orn);orn.scale.setScalar(1.35);g.add(orn,thread());let lab=null;if(w.label){lab=labelSprite(w.label);lab.position.y=-.86;g.add(lab)}g.position.copy(posOn(w.h3,w.a3));g.userData={kind:'wish',id:w.id,a:w.a3,lab,orn,ph:Math.random()*6,by:g.position.y};
   if(w.id===newId){g.userData.drop=1}tame(g);wishG.add(g);wishObjs.set(w.id,{g,sig})});
  for(const [id,v] of wishObjs)if(!keep.has(id)){disposeTree(v.g);wishObjs.delete(id)}};
 /* ---------- gifts ---------- */
 const SLOTS=[[-1.25,1.25,.5],[1.3,1.05,-.4],[.05,2.05,.15],[-2.25,.35,.9],[2.25,.45,-.8],[-.95,2.6,-.3],[1.15,2.55,.5],[-2.75,1.55,.2],[2.8,1.65,-.25],[-1.85,-.75,.6],[1.95,-.65,-.6],[0,-1.9,0],[-3.2,.2,.4],[3.25,.4,-.3]];
 const SIZES=[[.7,.5,.6],[.56,.62,.56],[.8,.36,.6],[.5,.44,.5],[.62,.7,.5],[.66,.4,.66]];
 const giftObjs=new Map();
 function makeGift(W,sz,name){const g=new T.Group();const [w,h,d]=sz;const t=tex(wrapCanvas(W));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w*1.6,h*1.6);const m=std({map:t,roughness:.55});
  const add=(geo,mm,x,y,z)=>{const o3=new T.Mesh(geo,mm);o3.position.set(x,y,z);o3.castShadow=true;o3.receiveShadow=true;g.add(o3);return o3};
  add(new T.BoxGeometry(w,h,d),m,0,h/2,0);add(new T.BoxGeometry(w+.04,.09,d+.04),m,0,h+.025,0);
  const r=satin(new T.Color(W.r));const rw=Math.min(w,d)*.13;add(new T.BoxGeometry(rw,h+.1,d+.05),r,0,h/2+.035,0);add(new T.BoxGeometry(w+.05,h+.1,rw),r,0,h/2+.035,0);
  for(const sd of[-1,1]){const lp=add(new T.TorusGeometry(rw*1.25,rw*.38,12,32),r,sd*rw*1.15,h+.12+rw*.6,0);lp.rotation.set(0,sd*.5,sd*.35);lp.scale.set(1.25,.9,.55);const tl=add(new T.BoxGeometry(rw*.8,.012,rw*2.4),r,sd*rw*.9,h+.075,rw*1.1);tl.rotation.y=sd*.5}
  add(new T.SphereGeometry(rw*.5,16,12),r,0,h+.1,0);
  const tg=new T.Mesh(new T.PlaneGeometry(.26,.13),new T.MeshStandardMaterial({map:tex(tagCanvas(name)),roughness:.9,transparent:true}));tg.position.set(w*.12,h*.55,d/2+.012);tg.rotation.z=-.12;g.add(tg);return g}
 I.setGifts=list=>{const keep=new Set();list.slice(0,SLOTS.length).forEach((x,i)=>{keep.add(x.id);let v=giftObjs.get(x.id);const sig=x.wrap+'|'+i+'|'+x.label;if(v&&v.sig===sig)return;if(v)disposeTree(v.g);
   const s=SLOTS[i];const g=makeGift(WP.WM[x.wrap]||WP.WRAPS[0],SIZES[(x.n||i)%SIZES.length],x.label);g.position.set(s[0],0,s[1]);g.rotation.y=s[2];g.userData={kind:'gift',id:x.id};tame(g);giftG.add(g);giftObjs.set(x.id,{g,sig})});
  for(const [id,v] of giftObjs)if(!keep.has(id)){disposeTree(v.g);giftObjs.delete(id)}};

 /* ---------- framing ---------- */
 let fit={d:16,ty:3};const floorV=o.floorV||.863;
 function resize(){const w=host.clientWidth||300,h=host.clientHeight||400;renderer.setSize(w,h,false);cam.aspect=w/h;
  if(o.viewer){const tf=Math.tan(cam.fov*Math.PI/360);const d=(o.icon?.31:.36)/tf/Math.min(1,cam.aspect);cam.near=.05;cam.updateProjectionMatrix();ctr.target.set(0,0,0);const az=ctr.getAzimuthalAngle?ctr.getAzimuthalAngle():0;cam.position.set(Math.sin(az)*d,.12,Math.cos(az)*d);ctr.minDistance=d*.9;ctr.maxDistance=d*1.1;ctr.update();return}
  const tf=Math.tan(cam.fov*Math.PI/360);const k=(floorV-.5)*2;const hh=Math.max(7.8/(1+k),3.5/(cam.aspect));const d=hh/tf;const ty=k*hh;
  cam.near=.1;cam.updateProjectionMatrix();
  const az=ctr.getAzimuthalAngle?ctr.getAzimuthalAngle():0;fit={d,ty};ctr.target.set(0,ty,0);cam.position.set(Math.sin(az)*d,ty+.9,Math.cos(az)*d);ctr.minDistance=d*.78;ctr.maxDistance=d*1.12;ctr.update()}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();

 /* ---------- interaction ---------- */
 const ray=new T.Raycaster(),ndc=new T.Vector2();let down=null,dragging=false,idle=null;
 const setNdc=e=>{const b=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(ndc,cam)};
 const pause=()=>{ctr.autoRotate=false;clearTimeout(idle);idle=setTimeout(()=>{if(!pend&&!matchMedia('(prefers-reduced-motion: reduce)').matches)ctr.autoRotate=true},6000)};
 const el=renderer.domElement;
 el.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:Date.now()};pause();if(pend){setNdc(e);const hit=ray.intersectObject(collider,false)[0];if(hit){dragging=true;ctr.enabled=false;movePend(hit.point);el.setPointerCapture(e.pointerId)}}},{passive:true});
 el.addEventListener('pointermove',e=>{if(dragging){setNdc(e);const hit=ray.intersectObject(collider,false)[0];if(hit)movePend(hit.point)}});
 el.addEventListener('pointerup',e=>{if(dragging){dragging=false;ctr.enabled=true;return}if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);if(moved<8&&Date.now()-down.t<600&&o.onTap&&!pend){setNdc(e);const hits=ray.intersectObjects([wishG,giftG],true);for(const h of hits){let p=h.object;while(p&&!p.userData.kind)p=p.parent;if(p){o.onTap(p.userData.kind,p.userData.id);break}}}down=null});
 el.addEventListener('pointercancel',()=>{dragging=false;ctr.enabled=true});
 function movePend(pt){const l=treeG.worldToLocal(pt.clone());let h=(l.y-Y0)/H;h=Math.max(.06,Math.min(.92,h));const a=Math.atan2(l.x,l.z);pend.userData.h=h;pend.userData.a=a;pend.position.copy(posOn(h,a,.12))}
 I.place=(k,label)=>{if(pend){disposeTree(pend);pend=null}if(!k){ctr.autoRotate=!matchMedia('(prefers-reduced-motion: reduce)').matches;return}
  ctr.autoRotate=false;pend=new T.Group();const orn=makeOrn(k);orn.scale.setScalar(1.35);pend.add(orn,thread());const lab=labelSprite(label);lab.position.y=-.86;pend.add(lab);
  ring=new T.Mesh(new T.TorusGeometry(.3,.012,8,48),new T.MeshBasicMaterial({color:0xf2c35b,transparent:true,opacity:.9,depthTest:false}));ring.position.y=-.24;ring.renderOrder=11;pend.add(ring);
  const az=Math.atan2(cam.position.x,cam.position.z);pend.userData={h:.5,a:az,kind:'pend'};pend.position.copy(posOn(.5,az,.12));tame(pend);wishG.add(pend)};
 I.placed=()=>pend?{h3:+pend.userData.h.toFixed(4),a3:+(((pend.userData.a%(Math.PI*2))+Math.PI*3)%(Math.PI*2)-Math.PI).toFixed(4)}:null;
 I.set=t=>{buildTree(t)};
 I.snapNow=()=>{ctr.update();renderer.render(scene,cam);return renderer.domElement.toDataURL('image/png')};
 I.snap=k=>{I.showOrn(k);ctr.update();renderer.render(scene,cam);return renderer.domElement.toDataURL('image/png')};
 I.snapTop=k=>{shadowCatch.visible=false;if(viewG){disposeTree(viewG);viewG=null}if(!treeG){treeG=new T.Group();world.add(treeG)}buildTop(k);const g=topG;treeG.remove(g);world.add(g);g.rotation.y=0;g.traverse(m=>{if(m.isSprite||m.isLight||m.userData.stem)m.visible=false});tame(g);
  g.position.set(0,0,0);g.updateMatrixWorld(true);const b=new T.Box3();g.traverse(m=>{if(m.isMesh&&m.visible){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))}});const sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());const sc=.56/Math.max(sz.x,sz.y,.001);g.scale.setScalar(sc);g.position.set(-c.x*sc,-c.y*sc,-c.z*sc);
  ctr.update();renderer.render(scene,cam);const url=renderer.domElement.toDataURL('image/png');disposeTree(g);topG=null;return url};
 let viewG=null;I.showOrn=k=>{shadowCatch.visible=false;if(viewG)disposeTree(viewG);viewG=new T.Group();const orn=makeOrn(k);viewG.add(orn);world.add(viewG);tame(viewG);{const b=new T.Box3();orn.traverse(m=>{if(m.isMesh&&m.visible&&m.parent.visible){m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);b.union(bb)}});orn.updateMatrixWorld(true);b.makeEmpty();orn.traverse(m=>{if(m.isMesh&&m.visible&&m.parent.visible){const bb=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);b.union(bb)}});const sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());const sc=.56/Math.max(sz.x,sz.y,.001);orn.scale.setScalar(sc);orn.position.set(-c.x*sc,-c.y*sc,-c.z*sc)}if(!vis||!raf)I.start()};
 I.spin=on=>{ctr.autoRotate=!!on};

 /* ---------- loop ---------- */
 let raf=0,vis=true,t0=performance.now();const camDir=new T.Vector3(),tmp=new T.Vector3();
 const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf)loop()});io.observe(host);
 function loop(){raf=0;if(!alive)return;if(!vis||document.hidden){return}
  const t=(performance.now()-t0)/1000;ctr.update();if(lightsPts)lightsPts.material.uniforms.t.value=t;
  camDir.copy(cam.position).setY(0).normalize();
  wishG.children.forEach(g=>{const u=g.userData;if(u.orn){u.orn.rotation.z=Math.sin(t*1.3+u.ph)*.06;if(u.drop){u.drop=0;u.dy=1}if(u.dy>0){u.dy=Math.max(0,u.dy-.025);g.position.y=u.by+u.dy*u.dy*1.4}}
   if(u.lab){tmp.set(Math.sin(u.a),0,Math.cos(u.a));const f=tmp.dot(camDir);u.lab.material.opacity=Math.max(0,Math.min(1,(f-.05)*3))}});
  if(ring){ring.rotation.z=t*2;ring.material.opacity=.55+.4*Math.sin(t*4)}
  if(topG)topG.rotation.y=Math.sin(t*.6)*.25;
  renderer.render(scene,cam);raf=requestAnimationFrame(loop)}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!raf)loop()});
 I.start=()=>{if(!raf)loop()};
 I.dispose=()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();ctr.dispose();disposeTree(world);Object.values(TX).forEach(t=>t.dispose());scene.environment&&scene.environment.dispose();pm.dispose();renderer.dispose();renderer.forceContextLoss&&renderer.forceContextLoss();renderer.domElement.remove()};
 I.canvas=renderer.domElement;
 I._dbg={T,makeOrn,world,cam,ctr,scene,renderer};
 return I};
}
</script>

{
const FILE={},$=i=>document.getElementById(i),v=$('v'),c=$('c'),g=c.getContext('2d'),fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
let D=null,byF=new Map(),show={box:1,trail:1,hole:1},frame=0;const COL={enter:'#ff6f9f',exit:'#6db1ff',other:'#ffcf33'};
const words={ok:'Matches the human reviewers',extra:'System only: reviewers did not list it',missed:'Missed by the system: people saw it',visit:'At the doorway, did not leave or go in',start:'Already at the doorway when the clip began'};
const name=e=>e.type==='visit'?`Stayed at ${e.hole}`:`${e.type==='exit'?'Left':'Entered'} ${e.hole||'a hole'}`;
async function load(id){v.pause();D=await(await fetch(`clips/${FILE[id]}.json`)).json();byF=new Map();
 for(const k of D.tracks){k.ev=D.events.filter(e=>e.track===k.id&&e.type!=='visit');k.b.forEach((b,i)=>{(byF.get(b[0])||byF.set(b[0],[]).get(b[0])).push([k,i])})}
 c.width=D.w;c.height=D.h;v.src=`clips/${FILE[id]}.mp4`;frame=0;
 $('sum').textContent=`People saw ${D.real} entries and exits. The system reported ${D.ours}; ${D.matched} match${D.late?`, and ${D.late} more match with a timing difference`:''}.`;$('lh').textContent=`${D.events.length} events`;
 $('list').replaceChildren(...D.events.map((e,i)=>{const b=document.createElement('button');b.className='ev '+e.status;b.dataset.i=i;const a=document.createElement('span'),w=document.createElement('span'),s=document.createElement('small');a.textContent=fmt(e.t);w.textContent=name(e);w.style.color=COL[e.type]||COL.other;s.textContent=e.status==='late'?`Matches, but timed ${Math.abs(e.off)} s ${e.off>0?'later':'earlier'} than the reviewers`:words[e.status];w.append(s);b.append(a,w);b.onclick=()=>go(e);return b}));
 $('bar').querySelectorAll('i').forEach(x=>x.remove());for(const e of D.events){const i=document.createElement('i');i.className=e.status;i.style.left=e.t/D.duration*100+'%';i.style.background=COL[e.type]||COL.other;i.title=`${fmt(e.t)} ${name(e)}`;$('bar').append(i)}draw()}
function seek(t){v.currentTime=Math.max(0,Math.min(D.duration-.05,t))}
function go(e){seek(e.t-2);v.play().catch(()=>{})}
function kind(k){const t=frame/D.fps,ex=k.ev.find(e=>e.type==='exit'),en=k.ev.find(e=>e.type==='enter');if(ex&&en)return t<(ex.t+en.t)/2?ex:en;return ex||en||null}
function label(s,x,y,col){g.font='600 17px system-ui';const w=g.measureText(s).width+10;x=Math.min(Math.max(2,x),D.w-w-2);y=y<24?y+44:y;g.fillStyle='rgba(20,17,8,.85)';g.fillRect(x,y-20,w,24);g.fillStyle=col;g.fillText(s,x+5,y-3)}
function draw(){if(!D)return;g.clearRect(0,0,c.width,c.height);const t=frame/D.fps;
 if(show.hole){g.font='600 13px system-ui';g.textAlign='center';for(const[l,x,y,r]of D.holes){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(l,x,y-r-4);g.fillStyle='#fff';g.fillText(l,x,y-r-4)}g.textAlign='left'}
 for(const e of D.events){const d=t-e.t;if(e.hole&&d>-.3&&d<1.2){const h=D.holes.find(q=>q[0]===e.hole);g.lineWidth=5;g.strokeStyle=COL[e.type]||COL.other;g.setLineDash(e.status==='missed'?[8,6]:[]);g.beginPath();g.arc(h[1],h[2],h[3]+8+Math.max(0,d)*8,0,7);g.stroke();g.setLineDash([]);if(e.status==='missed')label('Missed: '+name(e),h[1]+30,h[2],'#fff')}}
 for(const[k,i]of byF.get(frame)||[]){const e=kind(k),col=e?COL[e.type]:COL.other,b=k.b[i];
  if(show.trail){g.strokeStyle=col;g.lineWidth=3;g.globalAlpha=.8;g.beginPath();for(let j=Math.max(0,i-45);j<=i;j++)g.lineTo(k.b[j][1],k.b[j][2]);g.stroke();g.globalAlpha=1}
  if(show.box){g.strokeStyle=col;g.lineWidth=3;g.strokeRect(b[1]-b[3]/2,b[2]-b[4]/2,b[3],b[4]);label(e?`${e.type==='exit'?(t<e.t?'at ':'left '):(t<e.t-.1?'to ':'in ')}${e.hole} ${b[5]}%`:`insect ${b[5]}%`,b[1]-b[3]/2,b[2]-b[4]/2-4,col)}}
 $('clock').textContent=`${fmt(t)} / ${fmt(D.duration)}`;$('head').style.left=t/D.duration*100+'%';$('bar').setAttribute('aria-valuetext',fmt(t));
 let n=null;for(const e of $('list').children){const x=D.events[e.dataset.i],on=Math.abs(t-x.t)<1;if(on&&!n)n=e;e.classList.toggle('now',on)}if(n&&!v.paused){const L=$('list'),y=n.offsetTop-L.offsetTop;if(y<L.scrollTop||y>L.scrollTop+L.clientHeight-60)L.scrollTop=y-80}}
const sync=t=>{const f=Math.round(t*D.fps);if(f!==frame||!v.played.length){frame=f;draw()}};
if('requestVideoFrameCallback'in v){const cb=(_,m)=>{D&&sync(m.mediaTime);v.requestVideoFrameCallback(cb)};v.requestVideoFrameCallback(cb)}else{const l=()=>{D&&sync(v.currentTime-.5/D.fps);requestAnimationFrame(l)};l()}
v.addEventListener('play',()=>$('play').textContent='Pause');v.addEventListener('pause',()=>$('play').textContent='Play');v.preload='metadata';v.addEventListener('loadeddata',()=>{v.playbackRate=+$('rate').value});
const toggle=()=>v.paused?v.play():v.pause(),jump=d=>{const t=frame/D.fps,a=D.events.map(e=>e.t),x=d>0?D.events.find(e=>e.t-2>t+.05):D.events.filter(e=>e.t-2<t-1).at(-1);x&&go(x)};
$('play').onclick=toggle;$('next').onclick=()=>jump(1);$('prev').onclick=()=>jump(-1);$('rate').onchange=e=>v.playbackRate=+e.target.value;$('full').onclick=()=>($('wrap').requestFullscreen||$('wrap').webkitRequestFullscreen)?.call($('wrap'));
for(const k of['box','trail','hole'])$('t-'+k).onclick=e=>{show[k]^=1;e.target.setAttribute('aria-pressed',!!show[k]);draw()};
let drag=0;const at=e=>{const r=$('bar').getBoundingClientRect();seek((e.clientX-r.left)/r.width*D.duration)};$('bar').onpointerdown=e=>{drag=1;$('bar').setPointerCapture(e.pointerId);at(e)};$('bar').onpointermove=e=>drag&&at(e);$('bar').onpointerup=()=>drag=0;
addEventListener('keydown',e=>{if(!e.target.closest?.('#viewer')||e.target.tagName==='SELECT'||e.metaKey||e.ctrlKey)return;const k=e.key;if(k===' '){e.preventDefault();e.target.blur?.();toggle()}else if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();v.pause();seek((frame+(k==='ArrowRight'?1:-1)+.5)/D.fps)}else if(k==='n'||k==='N')jump(1);else if(k==='p'||k==='P')jump(-1)});
fetch('clips/index.json').then(r=>r.json()).then(a=>{a.forEach(x=>FILE[x.id]=x.file);$('clip').replaceChildren(...a.map(x=>{const o=document.createElement('option');o.value=x.id;o.textContent=x.label;return o}));$('clip').onchange=e=>load(e.target.value);return load($('clip').value)}).catch(e=>$('sum').textContent='Could not load clips: '+e.message);
self.viewer={seek,get frame(){return frame}};
}

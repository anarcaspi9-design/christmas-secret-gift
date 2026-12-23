const $=s=>document.querySelector(s), stage=$('main'),form=$('form'),who=$('input'),music=$('#music')
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
function fit(){
 const css=getComputedStyle(document.body)
 const height=document.body.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)
 const scale=Math.min(innerWidth/360,height/640)
 const keyboard=document.activeElement===who&&window.visualViewport
 const lift=keyboard?Math.max(0,height/2+295*scale-visualViewport.height-visualViewport.offsetTop):0
 stage.style.transform='translateY('+-lift+'px) scale('+scale+')'
}
fit();window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit)
who.onblur=who.onfocus=()=>setTimeout(fit,120)
function add(parent,tag,x,y){
 const el=document.createElement(tag)
 el.style.left=x+'px';el.style.top=y+'px';parent.append(el);return el
}
for(let n=0;n<40;n++){
 const s=add($('#flakes'),'i',Math.random()*390-30,0).style
 s.width=s.height=1+Math.random()*3+'px';s.animationDuration=10+Math.random()*14+'s';s.animationDelay=-Math.random()*25+'s'
}
document.querySelectorAll('section').forEach((scene,n)=>{
 const lights=[[15,40],[49,45],[85,39],[121,25],[153,7]]
 if(n===0)lights.push([180,198],[190,238],[124,330],[182,294],[204,302],[174,323])
 if(n===1)lights.push([180,145],[202,176],[156,205],[209,236])
 if(n===2)lights.splice(0,5,[9,36],[34,37],[57,30],[180,84])
 for(const [x,y] of lights)add(scene,'b',x-12,y-12).style.animationDelay=-Math.random()*5+'s'
 const [x,y]=[[69,407],[62,415],[289,453]][n],wing=add(scene,'div',x,y)
 wing.className='wing';wing.style.setProperty('--pos',-x+'px '+-y+'px')
})
let ctx,master,started=false,on=true,busy=false
const localTrack='' // 如需替换，可填写 './music.mp3'
const track=localTrack?new Audio(localTrack):null
function christmasDance(){
 const bars=[
 [48,64,67,72,0,76,74,72,67],[53,69,72,77,0,76,72,69,0],
 [55,71,74,79,76,74,0,71,67],[48,72,0,67,69,72,0,76,0],
 [57,76,72,69,72,76,0,81,0],[53,77,76,72,69,65,0,69,72],
 [55,74,0,71,74,79,0,77,74],[48,76,74,72,0,67,0,0,0],
 [53,69,0,72,77,81,77,76,72],[48,67,0,72,76,79,76,72,0],
 [50,65,69,74,77,76,74,69,0],[55,71,0,74,0,79,0,74,71],
 [48,72,67,72,76,79,0,76,72],[53,77,72,69,72,77,0,81,77],
 [55,79,0,74,71,67,71,74,77],[48,76,74,72,0,0,0,0,0]]
 let j=0,next=ctx.currentTime+.04
 setInterval(()=>{
   if(!on||document.hidden||ctx.state!=='running')return
   next=Math.max(next,ctx.currentTime+.01)
   while(next<ctx.currentTime+.16){
     const bar=bars[Math.floor(j/8)],beat=j%8,t=next-ctx.currentTime
     if(bar[beat+1])bell(bar[beat+1],t,.031,.55)
     if(beat%4===0)bell(bar[0]+(beat?7:0),t,.042,.46)
     if(beat%4===2){
       bell(bar[0]+12,t,.016,.2)
       bell(bar[0]+19,t,.012,.2)
       for(const n of [95,102,108,113])bell(n,t,.0025,.14)
     }
     next+=(beat%2?.44:.56)*60/116
     j=(j+1)%(bars.length*8)
   }
 },60)
}
function bell(note,delay=0,volume=.045,duration=2){
 if(!ctx||!on)return
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=440*2**((note-69)/12)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(master);o.start(t);o.stop(t+duration+.01)
}
function sound(){
 if(!on)return
 try{
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination)}
 ctx.resume();master.gain.value=1
 if(track){track.loop=true;track.volume=.35;track.play().catch(()=>{})}
 else if(!started)christmasDance()
 started=true
 }catch{}
}
music.onclick=()=>{on=!on;music.setAttribute('aria-pressed',on)
 if(!on){track?.pause();if(master)master.gain.value=0}else if(started||!$('#home').classList.contains('active'))sound()}
function show(id){
 for(const s of document.querySelectorAll('section')){
 const visible=s.id===id;s.classList.toggle('active',visible);s.toggleAttribute('inert',!visible);s.style.visibility=visible?'visible':''
 for(const c of s.querySelectorAll('button,input'))c.disabled=!visible
 }}
show('home')
const wait=t=>new Promise(r=>setTimeout(r,reduced?1:t))
function move(id,frames,time,origin='180px 320px'){
 const e=$(id);e.style.transformOrigin=origin
 return e.animate(frames,{duration:reduced?1:time,easing:'ease-in-out',fill:'forwards'})
}
$('#start').onclick=async()=>{
 if(busy)return
 busy=true;sound()
 const animations=[]
 animations.push(move('#gift',['rotate(0deg)','rotate(-4deg)','rotate(4deg)','rotate(0deg)'].map(transform=>({transform})),420,'180px 490px'))
 await wait(320)
 bell(79);bell(86,.15)
 $('#gift').style.clipPath='none';$('#gift').style.background='none'
 animations.push(move('#bow',[{}, {transform:'scale(1.65,.45)',opacity:0}],460,'180px 388px'))
 await wait(180)
 animations.push(move('#lid',[{}, {transform:'translate(-60px,-110px) rotate(-32deg)',opacity:0}],750,'180px 413px'))
 show('claim')
 animations.push(move('#light',[{opacity:1},{opacity:1},{opacity:0}],1370))
 animations.push(move('#mail',[{transform:'translateY(123px) scale(.12)',opacity:0},{transform:'translateY(-6px) scale(1.02)',opacity:1},{transform:'none'}],1300,'180px 312px'))
 animations.push(move('form',[{opacity:0},{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],1500))
 for(let j=0;j<18&&!reduced;j++){
 const e=document.createElement('em');e.textContent='✦';stage.append(e)
 e.animate([{opacity:0},{opacity:1,offset:.25},{opacity:0,transform:'translate('+(Math.random()*260-130)+'px,'+(-80-Math.random()*165)+'px) rotate(130deg)'}],{duration:1300,delay:Math.random()*260}).onfinish=()=>e.remove()
 }
 await wait(300);[72,76,79,84].forEach((v,i)=>bell(v,i*.13))
 await wait(1230);animations.forEach(a=>a.cancel());$('#gift').removeAttribute('style');busy=false
}
const error=t=>$('output').textContent=t
who.oninput=()=>error('')
async function unlock(){
 const token=location.hash.slice(1)
 if(!/^[0-5][a-f0-9]{64}$/.test(token))throw Error()
 const list=await (await fetch('./mail.json',{cache:'no-store'})).json()
 const data=Uint8Array.from(atob(list[token[0]]),x=>x.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(token.slice(1).match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt'])
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))))
}
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return
 const name=who.value.trim().toLowerCase()
 if(!name)return error('请先填写你的姓名哦！')
 busy=true
 let letter
 try{letter=await unlock()}catch{busy=false;return error('请使用完整的专属链接打开礼物。')}
 const [names,title,...lines]=letter
 if(!names.some(n=>n.toLowerCase()===name)){busy=false;return error('还没有找到你的专属来信，请检查一下姓名哦。')}
 error('');who.blur()
 const h=$('h1'),article=$('article')
 h.textContent=title;h.style.fontSize='20px'
 while(h.offsetWidth>253&&parseFloat(h.style.fontSize)>13)h.style.fontSize=parseFloat(h.style.fontSize)-1+'px'
 article.replaceChildren(...lines.map(line=>{const p=document.createElement('p');p.textContent=line;return p}));article.scrollTop=0
 bell(81);bell(88,.2)
 await unfoldLetter();busy=false

}
$('#back').onclick=()=>{if(busy)return;form.reset();error('');show('home');$('article').replaceChildren();$('h1').textContent=''}
window.onhashchange=()=>location.reload()
async function unfoldLetter(){
 if(reduced){show('read');return}
 const layer=$('#unfold'),read=$('#read'),effects=[]
 const play=(selector,frames,duration,delay=0,easing='cubic-bezier(.32,0,.18,1)')=>{
  const a=$(selector).animate(frames,{duration,delay,easing,fill:'both'})
  effects.push(a)
  return a
 }
 read.classList.add('revealing')
 layer.hidden=false
 $('#seal').style.transformOrigin='181px 314px'
 play('#seal',[{transform:'none'},{transform:'translate(5px,-9px) rotate(13deg) scale(1.16)',offset:.48},{transform:'translate(25px,24px) rotate(32deg)',opacity:0}],430)
 form.style.pointerEvents='none'
 play('.flap',[{transform:'rotate(-10deg) rotateX(0deg) rotate(10deg)'},{transform:'rotate(-10deg) rotateX(164deg) rotate(10deg)'}],520,235)
 play('.pocket',[{opacity:0},{opacity:1}],120,315)
 play('.sheet',[
  {transform:'translate(-4px,181px) rotate(-10deg) scale(.46)',opacity:0},
  {transform:'translate(-5px,148px) rotate(-10deg) scale(.46)',opacity:1,offset:.18},
  {transform:'translate(-12px,45px) rotate(-6deg) scale(.53)',offset:.48},
  {transform:'translate(0,-11px) rotate(1.2deg) scale(.92)',offset:.82},
  {transform:'none'}
 ],1270,475,'cubic-bezier(.35,0,.28,1)')
 for(const selector of ['.flap','.pocket'])play(selector,[{opacity:1},{opacity:0}],350,1100)
 for(const [selector,angle,delay] of [['.middle',-102,1130],['.lower',108,1470]]){
  play(selector,[{transform:'rotateX('+angle+'deg)',opacity:0},{transform:'rotateX('+(angle*.7)+'deg)',opacity:1,offset:.2},{transform:'rotateX('+(-angle*.042)+'deg)',offset:.8},{transform:'rotateX(0deg)'}],700,delay)
  play(selector,[{'--shade':'1'},{'--shade':'0'}],620,delay)
 }
 play('#read',[{opacity:0},{opacity:1}],550,1660)
 play('#unfold',[{opacity:1},{opacity:0}],220,2110)
 for(const [selector,delay] of [['h1',2150],['article',2220],['#back',1660]]){
  if(selector==='#back'){play(selector,[{opacity:1},{opacity:1}],550,delay);continue}
  play(selector,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],350,delay)
 }
 ;[72,79,83,88].forEach((n,i)=>bell(n,1.05+i*.21,.028))
 await wait(2240);show('read')
 await wait(390)
 form.style.pointerEvents=''
 layer.hidden=true
 read.classList.remove('revealing')
 effects.forEach(a=>a.cancel())
}

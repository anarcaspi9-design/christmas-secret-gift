;(async()=>{
const token=location.hash.slice(1),owner=token.startsWith('admin-'),enc=new TextEncoder()
const hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)))
const auth=owner?token.slice(6):Array.from(await hash('reply:'+token),x=>x.toString(16).padStart(2,'0')).join('')
async function api(path,data={}){
 const bases=['https://snowpost-9c57a6.pages.dev','https://christmas-post-2026.anarcaspi9-design.workers.dev']
 for(const base of bases){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),8000)
  try{
   const res=await fetch(base+'/'+path,{method:'POST',redirect:'error',signal:controller.signal,headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},body:JSON.stringify(data)})
   if(path==='send'&&res.status===409)return {duplicate:true}
   if(!res.ok)continue
   const result=await res.json()
   if(path==='send'&&result.sent!==true)continue
   return result
  }catch{}finally{clearTimeout(timer)}
 }
 throw Error('Delivery unavailable')
}
function offerCopy(field,note){
 field.disabled=false
 const b=document.createElement('button')
 b.id='copyReply';b.className='paperBtn';b.textContent='复制回信'
 note.parentNode.append(b)
 b.onclick=async()=>{
  try{await navigator.clipboard.writeText(field.value);note.textContent='已复制，可粘贴到备忘录保存'}
  catch{field.focus();field.select();note.textContent='请长按选中的文字复制'}
 }
}

const panel=document.createElement('section')
panel.id='post';panel.inert=true
stage.insertBefore(panel,$('#flakes'))
function render(title,markup){
 panel.innerHTML='<h2></h2><div class="inside">'+markup+'</div><button id="closePost"></button>'
 panel.querySelector('h2').textContent=title
 show('post')
}
function close(label,fn){$('#closePost').textContent=label;$('#closePost').onclick=fn}
if(owner){
 async function inbox(){
 let items
 try{items=await api('inbox')}catch{render('无法打开邮局','请检查私密入口或本机服务。');close('重新连接',inbox);return}
 const count=items.filter(x=>x.stamp).length
 render('圣诞邮局','<div class="summary">已收到 '+count+' / 6 封回信</div><div id="letters"></div>')
 close('锁定邮局',()=>location.replace('/'))
 items.forEach((item,id)=>{
 const b=document.createElement('button')
 b.className='row';b.disabled=!item.stamp
 b.textContent=item.name
 const tag=document.createElement('span');tag.textContent=!item.stamp?'等待回信':item.seen?'已阅读':'✉ 未读来信'
 b.append(tag);$('#letters').append(b)
 b.onclick=async()=>{
 try{await api('seen',{id})}catch{tag.textContent='请重试';return}
 render('来自'+item.name+'的回信','<small></small><div class="body"></div><button class="paperBtn">保存为文本</button>')
 panel.querySelector('small').textContent=new Date(item.stamp).toLocaleString()
 $('.body').textContent=item.text
 $('.paperBtn').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([item.text],{type:'text/plain;charset=utf-8'}));a.download=item.name+'的回信.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 close('返回邮局',inbox)
 }
 })

 }
 await inbox();return
}
if(!/^[0-5][a-f0-9]{64}$/.test(token))return
const draftKey=await crypto.subtle.importKey('raw',await hash('draft:'+token),'AES-GCM',false,['encrypt','decrypt'])
const slot='post-'+auth
let sent=false,writer='',saving=Promise.resolve()
const mark=document.createElement('div');mark.id='stamp';mark.textContent='📮 你的心意已寄出';mark.hidden=true;$('#home').append(mark)
const quick=document.createElement('button')
quick.id='quickReply';quick.className='paperBtn'
quick.textContent='✎ 写一封回信'
quick.onclick=()=>{if(!sent)compose()}
$('#read').append(quick)
function update(value){
 if(!value)return
 sent=true;mark.hidden=false
 quick.textContent='✉ 回信已寄出'
 quick.onclick=null
 const invitation=$('.invitation')
 if(invitation)invitation.textContent='✉ 你的心意已寄出'
}
api('status').then(r=>update(r.sent)).catch(()=>{})
const article=$('article')
const original=unfoldLetter
unfoldLetter=async()=>{
 await original()
 const end=document.createElement('div');end.className='invitation'
 end.textContent=sent?'✉ 你的心意已寄出':'见字如晤，展信舒颜。\n你也有什么想对我说的吗？'
 article.append(end)
}
async function compose(){
 writer=(await unlock())[0][0]
 render('致圣诞礼物的主人','<textarea maxlength="4000" aria-label="回信正文" placeholder="在这里写下你想对我说的话吧……"></textarea><div id="signature"></div><div id="note" role="status"></div><button class="paperBtn" id="send">寄出回信</button>')
 const field=$('textarea'),note=$('#note'),send=$('#send')
 $('#signature').textContent='From：'+writer
 close('返回来信',()=>show('read'))
 field.disabled=true
 await saving
 try{
 const saved=localStorage.getItem(slot)
 if(saved){
 const data=Uint8Array.from(atob(saved),c=>c.charCodeAt(0))
 field.value=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},draftKey,data.slice(12)))
 note.textContent='已恢复本机草稿'
 }
 }catch{note.textContent='本机草稿不可用'}
 field.disabled=false
 field.onfocus=()=>{document.body.classList.add('typing');adjust()}
 field.onblur=()=>setTimeout(()=>{if(document.activeElement!==field)document.body.classList.remove('typing')},350)
 send.onmousedown=e=>e.preventDefault()
 field.oninput=()=>{
 const text=field.value
 saving=saving.then(async()=>{
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},draftKey,enc.encode(text))
 if(text)localStorage.setItem(slot,btoa(String.fromCharCode(...iv,...new Uint8Array(data))))
 else localStorage.removeItem(slot)
 note.textContent=text.length+' / 4000 · 草稿已存本机'
 }).catch(()=>note.textContent='未能保存草稿，请勿关闭')
 }
 send.onclick=async()=>{
 if(!field.value.trim()){note.textContent='写点什么再寄出吧！';return}
 if(!confirm('每人可以寄一封，寄出后不能修改。确认寄出吗？'))return
 send.disabled=field.disabled=$('#closePost').disabled=true
 await saving;document.getElementById('copyReply')?.remove();note.textContent='正在投递…'
 try{const r=await api('send',{text:field.value});if(r.duplicate){update(true);send.hidden=true;offerCopy(field,note);note.textContent='这封来信已回复，未重复寄出';$('#closePost').disabled=false;return}}catch{
 note.textContent='未确认送达，请重试或复制备份';offerCopy(field,note);send.disabled=field.disabled=$('#closePost').disabled=false;return
 }
 update(true);try{localStorage.removeItem(slot)}catch{}
 if(!reduced){
 const letter=$('.inside')
 await letter.animate([{transform:'none'},{transform:'perspective(650px) rotateX(76deg) scale(.54)',opacity:.1}],480).finished
 letter.innerHTML='<div class="fly">💌<sup>🦋</sup></div>'
 await $('.fly').animate([{transform:'translateY(90px) scale(.5)'},{transform:'translateY(55px) rotate(-8deg)'},{transform:'translate(54px,-160px) rotate(14deg) scale(.3)',opacity:0}],1150).finished
 }
 render('你的回信已成功寄出','<div class="thanks">✧　💌　✧<br><br>穿过漫天飞雪，越过圣诞小镇，<br>你的心意正在奔赴一个期待它的人。<br><br>Merry Christmas<br></div>')
 close('返回圣诞小镇',()=>$('#back').onclick())
 }
}
function adjust(){
 if(document.activeElement!==$('textarea')||!window.visualViewport)return
 const vv=visualViewport
 stage.style.transform='translateY('+(vv.offsetTop+vv.height/2-innerHeight/2)+'px) scale('+Math.min(innerWidth/360,vv.height/360)+')'
}
window.visualViewport?.addEventListener('resize',adjust)
document.addEventListener('focusout',()=>setTimeout(fit,100))
})()

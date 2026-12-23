(()=>{
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
const pages=all('[data-page]'),cards=all('article'),tabs=all('[data-cat]'),input=$('query')
const edition=document.body.dataset.edition
const archived=location.pathname.split('/').pop()===edition+'.html'
$('edition').hidden=!archived
let cat='0',timer,playing
function toast(s){clearTimeout(timer);$('notice').textContent=s;$('notice').hidden=false;timer=setTimeout(()=>$('notice').hidden=true,2100)}
function read(k,f){try{return JSON.parse(localStorage.getItem('aifxb:'+k))??f}catch{return f}}
function write(k,v){try{localStorage.setItem('aifxb:'+k,JSON.stringify(v))}catch{toast('浏览器未允许保存，仅本次生效')}}
let saved=read('saved',[]),history=read('recent',[])
function info(a){return {title:a.querySelector('h2').textContent,url:a.querySelector('.source a').href,id:a.id,key:edition}}
function refresh(){
 for(const a of cards){
   const active=saved.some(x=>x.url===info(a).url),btn=a.querySelector('.mark')
   btn.setAttribute('aria-pressed',String(active));btn.title=active?'取消收藏':'收藏'
   btn.setAttribute('aria-label',btn.title+'《'+info(a).title+'》')
 }
}
function showList(list,target){
 const box=$(target);box.replaceChildren()
 if(!list.length){const p=document.createElement('p');p.textContent=target==='saved'?'轻触新闻右上角的书签即可收藏。':'打开过的原文会显示在这里。';box.append(p)}
 list.forEach(x=>{
   if(!/^https:\/\//.test(x.url)||!/^[\da-z-]+$/.test(x.key))return
   const div=document.createElement('div'),link=document.createElement('a')
   div.className='row';link.textContent=x.title;link.href=x.key+'.html#'+encodeURIComponent(x.id);div.append(link)
   if(target==='saved'){
    const btn=document.createElement('button');btn.textContent='移除';btn.onclick=()=>{saved=saved.filter(z=>z.url!==x.url);write('saved',saved);refresh();showList(saved,'saved')};div.append(btn)
   }
   box.append(div)
 })
}
function stop(){if(playing){playing.setAttribute('aria-pressed','false');playing=null;speechSynthesis.cancel()}}
function page(k){
 stop()
 for(const p of pages){let on=p.dataset.page===k;$(p.dataset.page).hidden=!on;if(on)p.setAttribute('aria-current','page');else p.removeAttribute('aria-current')}
 if(k!=='home')search(false)
 if(k==='mine'){showList(saved,'saved');showList(history,'history')}
 window.scrollTo(0,0)
}
for(const p of pages)p.onclick=()=>{
 if(p.dataset.page==='home'&&archived){location.href='index.html';return}
 page(p.dataset.page)
}
function redraw(){
 const q=input.value.toLowerCase().trim();let count=0
 for(const t of tabs)t.setAttribute('aria-pressed',String(cat===t.dataset.cat))
 for(const a of cards){a.hidden=(cat!=='0'&&a.dataset.type!==cat)||!a.textContent.toLowerCase().includes(q);if(!a.hidden)count++}
 $('feed').classList.toggle('lead',cat==='0'&&!q)
 $('empty').hidden=count>0;$('state').hidden=!q;$('state').textContent='搜索结果 · '+count+' 条'
}
for(const t of tabs)t.onclick=()=>{stop();cat=t.dataset.cat;redraw()}
function search(open){
 $('searchbar').hidden=!open;$('toggleSearch').setAttribute('aria-expanded',String(open))
 if(open){page('home');input.focus()}else{input.value='';redraw()}
}
$('toggleSearch').onclick=()=>search($('searchbar').hidden)
$('closeSearch').onclick=()=>search(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')search(false)})
$('reset').onclick=()=>{cat='0';search(false)}
$('favorites').onclick=()=>page('mine')
$('back').onclick=()=>window.scrollTo(0,0)
input.oninput=redraw
function setting(id,cls,v){document.body.classList.toggle(cls,v);$(id).checked=v;write(id,v)}
for(const [k,c] of [['dark','night'],['large','large']]){setting(k,c,read(k,false));$(k).onchange=()=>setting(k,c,$(k).checked)}
$('theme').onclick=()=>setting('dark','night',!$('dark').checked)
function speak(a){
 if(!window.speechSynthesis){toast('当前浏览器不支持朗读');return}
 const btn=a.querySelector('.listen'),isOn=playing===btn;stop();if(isOn)return
 const s=new SpeechSynthesisUtterance([info(a).title,a.querySelector('.summary').textContent,a.querySelector('.point').textContent].join('。'))
 s.lang='zh-CN';playing=btn;btn.setAttribute('aria-pressed','true')
 s.onend=s.onerror=e=>{if(playing===btn){playing=null;btn.setAttribute('aria-pressed','false');if(e.type==='error')toast('无法播放，请检查设备语音设置')}}
 speechSynthesis.speak(s)
}
async function poster(a){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),img=a.querySelector('img')
 await img.decode()
 canvas.width=900;canvas.height=1460
 ctx.fillStyle='#fff';ctx.fillRect(0,0,900,1460)
 const ratio=Math.max(900/img.naturalWidth,510/img.naturalHeight),w=img.naturalWidth*ratio,h=img.naturalHeight*ratio
 ctx.save();ctx.beginPath();ctx.rect(0,0,900,510);ctx.clip();ctx.drawImage(img,(900-w)/2,(510-h)/2,w,h);ctx.restore()
 ctx.fillStyle='#225dea';ctx.font='bold 34px sans-serif';ctx.fillText('AI 风向标    /    '+a.querySelector('.tag').textContent,54,580)
 let y=665
 function lines(str,font,height,limit,color){
   ctx.fillStyle=color;ctx.font=font;let l='',rows=[]
   for(const ch of str.match(/[a-zA-Z0-9]+(?:[.-][a-zA-Z0-9]+)*|./gu)||[]){if(l&&ctx.measureText(l+ch).width>786){rows.push(l);l=''}l+=ch}
   rows.push(l);rows.slice(0,limit).forEach((s,i)=>{ctx.fillText(i===limit-1&&rows.length>limit?s.slice(0,-1)+'…':s,54,y);y+=height});y+=15
 }
 lines(info(a).title,'bold 48px sans-serif',62,3,'#132039')
 lines(a.querySelector('.summary').textContent,'32px sans-serif',48,5,'#42536c')
 lines(a.querySelector('.point').textContent.replace('核心看点','核心看点  '),'bold 30px sans-serif',44,4,'#225dea')
 ctx.fillStyle='#51617a';ctx.font='27px sans-serif';ctx.fillText(a.querySelector('.source span').textContent+'  ·  '+a.querySelector('time').dateTime,54,1345,775)
 ctx.fillText('maoanchen05-ui.github.io/ABAN/',54,1402)
 $('picture').src=$('download').href=canvas.toDataURL()
 $('share').onclick=async()=>{try{
   const file=new File([await new Promise(r=>canvas.toBlob(r))],'AI风向标.png',{type:'image/png'})
   const url=new URL(edition+'.html#'+a.id,location.href).href
   if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],text:info(a).title+' '+url})
   else if(navigator.share)await navigator.share({title:info(a).title,url})
   else{await navigator.clipboard.writeText(url);$('share').textContent='链接已复制'}
 }catch(e){if(e.name!=='AbortError')$('share').textContent='请保存图片'}}
 $('share').textContent=navigator.share?'分享':'复制链接';$('preview').showModal()
}
$('dismiss').onclick=()=>$('preview').close()
const old=read('2026-12-23',[])
if(!read('migrated',false)&&edition==='2026-12-23'){
 for(const a of cards)if(old.includes(a.id)&&!saved.some(x=>x.url===info(a).url))saved.push(info(a))
 write('saved',saved);write('migrated',true)
}
for(const a of cards){
 if(a.dataset.new==='0')a.querySelector('time').prepend('回顾 · ')
 a.querySelector('.mark').onclick=()=>{
  const item=info(a),remove=saved.some(x=>x.url===item.url)
  saved=remove?saved.filter(x=>x.url!==item.url):[item,...saved]
  toast(remove?'已取消收藏':'已加入我的收藏');write('saved',saved);refresh()
 }
 a.querySelector('.source a').onclick=()=>{const item=info(a);history=[item,...history.filter(x=>x.url!==item.url)].slice(0,50);write('recent',history)}
 a.querySelector('.listen').onclick=()=>speak(a)
 a.querySelector('.poster').onclick=()=>poster(a).catch(()=>toast('海报生成失败，请重试'))
}
refresh();redraw()
window.addEventListener('pagehide',stop)
})();

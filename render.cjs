const fs=require('fs')
const icons={
 home:'<path d="M3 10 12 3l9 7v10H15v-7H9v7H3Z"/>',
 explore:'<circle cx="12" cy="12" r="9.5"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
 rank:'<path d="M3 20V10h6v10M9 20V4h6v16M15 12h6v8H3"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-8 16-8 16 0"/>',
 audio:'<path d="M3 15v-3a9 9 0 1 1 18 0v3M3 14h4v6H5q-2 0-2-2ZM21 14h-4v6h2q2 0 2-2Z"/>',
 share:'<path d="M12 15V3M8 7l4-4 4 4M5 11H3v10h18V11h-2"/>',
 moon:'<path d="M20.8 14a9 9 0 0 1-10.9-11A9 9 0 1 0 20.8 14Z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  save:'<path d="M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.6L5 21V4.5A1.5 1.5 0 0 1 6.5 3Z"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
  all:'<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
  model:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10M7.6 4.5l8.9 5"/>',
  industry:'<path d="M3 20V4m0 16h18M6.5 14.5l5-5 3.5 3.4 6-7"/>',
  robot:'<rect x="3" y="7" width="18" height="13" rx="4"/><path d="M12 3v4M9 12v2m6-2v2M1 12v3m22-3v3M11 3h2"/>',
  dev:'<path d="m7 7-5 5 5 5M17 7l5 5-5 5m-3-13-4 16"/>',
  science:'<path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-11zM14 3v6h5M8 13h8M8 17h6"/>',
  bulb:'<path d="M9 17h6c0-3 3.4-3.8 3.4-8.2a6.4 6.4 0 1 0-12.8 0C5.6 13.2 9 14 9 17Zm1 4h4M9 9c0-1.4.9-2.5 2-2.8"/>',
  link:'<path d="m10 13 4-4M8.5 9.5l-2 0a4.7 4.7 0 0 0 0 9.4h4a4.7 4.7 0 0 0 4.7-4.7M15.5 14.5h2a4.7 4.7 0 0 0 0-9.4h-4a4.7 4.7 0 0 0-4.7 4.7" transform="rotate(-45 12 12)"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  hot:'<path stroke="none" fill="currentColor" d="M12 1c.1 6.7-8.4 9-8.4 14A8.4 8.4 0 0 0 20.4 15c0-3.3-1.4-6.1-3.5-7.7.4 2.2-.3 3.6-1.6 4.1C16.5 7 15 3.4 12 1Z"/><path fill="#ff693e" stroke="none" d="M12 12c.1 3-3.5 4.1-3.5 6.9a3.5 3.5 0 0 0 7 0c0-2.4-1.3-4.6-3.5-6.9Z"/>'
}
const svg=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">'+icons[k]+'</svg>'
const cats=['全部','大模型发布','行业动态','机器人','开发者玩法','论文研究'], keys=['all','model','industry','robot','dev','science']
const tabs=cats.map((n,i)=>`<button type="button" data-cat="${i}" aria-pressed="${!i}">${svg(keys[i])}${n}</button>`).join('')

function render(posts,headline,fresh){
const articles=posts.map(({id,c,d,s,t,b,f,alt,url,img},i)=>`<article class="c${c}${i===0?" featured":""}" data-type="${c}" data-new="${i<fresh?1:0}" id="${id}">
<div class="art"><img src="data:image/webp;base64,${img}" alt="${alt}" ${i>3?'loading="lazy"':''}>${i<Math.min(3,fresh)?'<span class="focus">'+svg('hot')+headline+' '+(i+1)+'</span>':''}</div>
<div class="body">
<div class="meta"><span class="tag">${cats[c]}</span><time datetime="${d}">${+d.slice(5,7)}月${+d.slice(8)}日</time><button class="mark" aria-pressed="false" aria-label="收藏《${t}》" title="收藏">${svg('save')}</button></div>
<h2>${t}</h2>
<p class="summary">${b}</p>
<p class="point"><strong>${svg('bulb')}核心看点</strong>${f}</p>
<div class="source"><span>${s}</span><button class="listen" title="朗读" aria-label="朗读本条新闻">${svg("audio")}</button><button class="poster" title="生成分享海报" aria-label="生成分享海报">${svg("share")}</button><a rel="noopener noreferrer" target="_blank" href="${url}" aria-label="阅读原文《${t}》">阅读原文${svg('link')}</a></div>
</div></article>`).join('\n')

return articles
}
module.exports={render,svg,tabs,cats}

const fs=require('node:fs'), assert=require('node:assert/strict')
const {render,svg,tabs,cats}=require('./render.cjs')
const files=fs.readdirSync('issues').filter(s=>/^(daily-|weekly-)?\d{4}-\d\d-\d\d\.json$/.test(s))
const issues=files.map(f=>({key:f.slice(0,-5),date:f.slice(-15,-5),day:f.startsWith('daily-'),items:JSON.parse(fs.readFileSync('issues/'+f,'utf8'))})).sort((a,b)=>b.date.localeCompare(a.date)||Number(b.day)-Number(a.day))
const first=issues.find(i=>i.day)||issues[0]
const seed=issues.find(i=>i.key==='2026-12-23')
const gallery={...require('./illustrations.json'),...Object.fromEntries(seed.items.map(x=>[x.id,x.img]))}
const format=d=>d.replaceAll('-','.')
function start(d){return new Date(Date.parse(d)-6*86400000).toISOString().slice(0,10)}
function label(i){return i.day?format(i.date):format(start(i.date))+' – '+format(i.date).slice(start(i.date).slice(0,4)===i.date.slice(0,4)?5:0)}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
fs.mkdirSync('public',{recursive:true})
const template=fs.readFileSync('template.html','utf8').replace(/@@(\w+)/g,(_,k)=>svg(k))
const script=fs.readFileSync('ui.js','utf8'),style=fs.readFileSync('ui.css','utf8')
const archive=day=>issues.filter(x=>x.day===day).map(i=>'<a class="row" href="'+i.key+'.html"><b>'+label(i)+'</b><span>'+i.items.length+' 条</span></a>').join('')
let projects=''
if(fs.existsSync('projects.json')){
 const picks=JSON.parse(fs.readFileSync('projects.json','utf8')).filter(x=>/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i.test(x.full_name)&&Number.isInteger(x.stargazers_count))
 if(picks.length)projects='<h3>近期热门开源项目</h3><p>近 30 天新建的 AI 项目，按 GitHub 星标数排序。</p><div class="box">'+picks.map(x=>'<a class="row" target="_blank" rel="noopener noreferrer" href="https://github.com/'+x.full_name+'"><b>'+x.full_name+'</b><span>★ '+x.stargazers_count+'</span></a>').join('')+'</div>'
}
const days=archive(true),weeks=archive(false)
for(const issue of issues){
  const {date:d,key,items,day}=issue
  assert(items.length>0)
  const rows=items.slice()
  const recent=new Map()
  for(const other of issues){
    if(other.date>d||other.date<start(d)||other.key.startsWith('weekly-'))continue
    for(const p of other.items)if(p.d>=start(d)&&p.d<=d&&!recent.has(p.url))recent.set(p.url,p)
  }
  const pool=[...recent.values()].sort((a,b)=>b.d.localeCompare(a.d))
  if(day&&issue===first){
    for(const x of pool)if(!rows.some(y=>y.c===x.c))rows.push(x)
    for(const x of pool)if(rows.length<10&&!rows.some(y=>y.url===x.url))rows.push(x)
  }
  const ids=new Set(),urls=new Set()
  const posts=rows.map(row=>{
    const p={...row,img:row.img||gallery[row.art]}
    assert(Number.isInteger(p.c)&&p.c>=1&&p.c<=5)
    assert(/^[a-z][a-z0-9-]{1,64}$/.test(p.id)&&!ids.has(p.id))
    const u=new URL(p.url)
    assert(u.protocol==='https:'&&!u.username&&!u.password&&u.pathname!=='/'&&!urls.has(u.href))
    assert(p.d>=start(d)&&p.d<=d&&new Date(p.d).toISOString().startsWith(p.d))
    const buf=Buffer.from(p.img,'base64')
    assert(buf.toString('base64')===p.img&&buf.length>500&&buf.toString('ascii',8,12)==='WEBP')
    ids.add(p.id);urls.add(u.href)
    for(const k of ['t','b','s','f','alt','url']){assert(p[k].trim());p[k]=escape(p[k])}
    return p
  })
  const freq=cats.slice(1).map((name,i)=>({name,n:pool.filter(p=>p.c===i+1).length})).sort((a,b)=>b.n-a.n)
  const rankings=freq.map(({name,n},i)=>`<div class="row"><em>${i+1}</em><b>${name}</b><meter min="0" max="${Math.max(freq[0].n,1)}" value="${n}"></meter><span>${n} 条</span></div>`).join('')
  const timeline=pool.slice(0,12).map(p=>`<a class="row" rel="noopener noreferrer" target="_blank" href="${escape(p.url)}"><time>${p.d.slice(5).replace('-','.')}</time><b>${escape(p.t)}</b></a>`).join('')
  const slots={TABS:tabs,PROJECTS:projects,DAYS:days||'<p>首期日报将在采编完成后显示。</p>',WEEKS:weeks,RANK:rankings,TIME:timeline,
    POSTS:render(posts,day?'日报头条':'周刊精选',items.length),COUNT:items.length,RANGE:(day?'日报 · ':'周刊 · ')+label(issue),DATE:key,MONTH:format(d),SCRIPT:script,STYLE:style}
  const out=template.replace(/%%([A-Z]+)%%/g,(_,k)=>{assert(k in slots,k);return slots[k]})
  new Function(out.split('<script>')[1].split('</script>')[0])
  fs.writeFileSync('public/'+key+'.html',out)
  if(issue===first)fs.writeFileSync('public/index.html',out)
  console.log(key,items.length,'articles')
}

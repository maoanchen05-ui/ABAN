const fs=require('node:fs'), assert=require('node:assert/strict')
const {render,svg,tabs}=require('./render.cjs')
const dates=fs.readdirSync('issues').filter(s=>/^\d{4}-\d\d-\d\d\.json$/.test(s)).map(s=>s.slice(0,10)).sort().reverse()
assert(dates.length)
const format=d=>d.replaceAll('-','.')
function start(d){return new Date(Date.parse(d)-6*86400000).toISOString().slice(0,10)}
function range(d){return format(start(d))+' – '+format(d).slice(start(d).slice(0,4)===d.slice(0,4)?5:0)}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
fs.mkdirSync('public',{recursive:true})
const template=fs.readFileSync('template.html','utf8').replace(/@@(\w+)/g,(_,k)=>svg(k))
for(const d of dates){
  const ids=new Set(), urls=new Set()
  const rows=JSON.parse(fs.readFileSync('issues/'+d+'.json','utf8'))
  assert.equal(new Set(rows.map(p=>p.c)).size,5)
  const posts=rows.map(p=>{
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
  const archive=dates.map((date,i)=>'<a href="'+(i?date:'index')+'.html"'+(date===d?' aria-current="page"':'')+'>'+(i?'':'最新 · ')+range(date)+'</a>').join('')
  const slots={TABS:tabs,ARCHIVE:archive,POSTS:render(posts),COUNT:posts.length,RANGE:range(d),DATE:d}
  const out=template.replace(/%%([A-Z]+)%%/g,(_,k)=>slots[k])
  new Function(out.split('<script>')[1].split('</script>')[0])
  assert.equal(out.split('target="_blank"').length-1,posts.length)
  fs.writeFileSync('public/'+d+'.html',out)
  if(d===dates[0]) fs.writeFileSync('public/index.html',out)
  console.log(d,posts.length,'articles')
}

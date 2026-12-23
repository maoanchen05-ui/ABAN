const fs=require('node:fs'), assert=require('node:assert/strict')
const dates=fs.readdirSync('issues').filter(f=>f.endsWith('.json')).sort().reverse().map(f=>f.slice(0,-5))
for(const d of dates){
 const page=fs.readFileSync('public/'+d+'.html','utf8')
 const posts=JSON.parse(fs.readFileSync('issues/'+d+'.json','utf8'))
 assert(page.includes('aifxb:'+d))
 assert(!page.includes('%%POSTS%%'))
 assert.equal((page.match(/data-cat="/g)||[]).length,6)
 assert.equal((page.match(/src="data:image\/webp;base64,/g)||[]).length,posts.length)
 assert.equal((page.match(/target="_blank" rel=|rel="noopener noreferrer" target="_blank" href="https:\/\//g)||[]).length,posts.length)
 for(const [i,date] of dates.entries())assert(page.includes('href="'+(i?date:'index')+'.html"'))
 if(d===dates[0])assert.equal(fs.readFileSync('public/index.html','utf8'),page)
}
console.log('Verified '+dates.length+' issues')

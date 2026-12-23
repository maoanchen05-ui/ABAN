const fs=require('node:fs'), assert=require('node:assert/strict')
const keys=fs.readdirSync('issues').filter(f=>f.endsWith('.json')).sort().reverse().map(f=>f.slice(0,-5))
for(const key of keys){
 const page=fs.readFileSync('public/'+key+'.html','utf8')
 const posts=JSON.parse(fs.readFileSync('issues/'+key+'.json','utf8'))
 assert(page.includes('data-edition="'+key+'"'))
 assert(!page.includes('%%POSTS%%'))
 assert.equal((page.match(/data-cat="/g)||[]).length,6)
 assert.equal((page.match(/data-page="/g)||[]).length,5)
 const n=(page.match(/<article class=/g)||[]).length
 assert(n>=posts.length)
 assert.equal((page.match(/src="data:image\/webp;base64,/g)||[]).length,n)
 assert.equal((page.match(/aria-label="阅读原文《/g)||[]).length,n)
 for(const k of keys)assert(page.includes('href="'+k+'.html"'))
}
const newest=keys.find(x=>x.startsWith('daily-'))||'2026-12-23'
assert.equal(fs.readFileSync('public/index.html','utf8'),fs.readFileSync('public/'+newest+'.html','utf8'))
console.log('Verified '+keys.length+' issues')

import datetime as dt, json, tempfile, unittest, os
from pathlib import Path
from unittest.mock import patch
import weekly as w

class Weekly(unittest.TestCase):
    def test_beijing(self):
        self.assertEqual(tuple(map(str,w.period(dt.date(2027,1,4)))),('2026-12-28','2027-01-03'))
        self.assertEqual(w.period(dt.date(2026,12,28))[1],dt.date(2026,12,27))
        page=w.Page()
        page.feed('<meta property="article:published_time" content="2026-12-20T16:02:03Z"><script>hidden</script>')
        self.assertTrue(w.date_evidence(page,'',dt.date(2026,12,21)))
        self.assertFalse(w.date_evidence(page,'Dec 20, 2026',dt.date(2026,12,20)))
        self.assertTrue(w.date_evidence(w.Page(),'Dec 21, 2026',dt.date(2026,12,21)))
    def test_byline(self):
        page=w.Page()
        page.feed('<meta property="article:published_time" content="2026-12-23"><h1>News</h1><span>December 21, 2026</span><p>Article</p><time datetime="2026-12-24">Other story</time>')
        self.assertTrue(w.date_evidence(page,'',dt.date(2026,12,21)))
        self.assertFalse(w.date_evidence(page,'',dt.date(2026,12,23)))
    def test_urls(self):
        for url in ('http://openai.com/demo','https://openai.com/','https://example.org/demo','https://arxiv.org/list/recent'):
            self.assertFalse(w.canonical(url))
        self.assertEqual(w.canonical('https://openai.com/index/test/?utm_source=test#main'),'https://openai.com/index/test')
    def test_sources(self):
        url='https://openai.com/index/example/'
        rows=[dict(url=url),dict(url=url+'?utm_source=example'),dict(url='https://example.com/fake')]
        with patch.object(w,'api',return_value={'results':rows}) as api,patch.object(w,'inspect_url',return_value=(url,'正文','2026-12-23')):
            self.assertEqual(len(w.candidates(w.CATS[0],*w.period(dt.date(2026,12,28)),set())),1)
            self.assertEqual(api.call_args.args[0],'v1/tools/search')
            self.assertIn('before:2026-12-28',api.call_args.args[1]['query'])
    def test_deepseek_and_gallery(self):
        doc=dict(url='https://openai.com/index/sample/',body='example',d='2026-12-24')
        article=dict(i='0',s='机构',t='标题',b='摘要',f='看点',art='video',url='https://example.org/invalid')
        def reply(text): return {'choices':[{'finish_reason':'stop','message':{'content':text}}]}
        with patch.object(w,'api',side_effect=[reply(' '),reply(json.dumps({'items':[article,article,dict(i='3')]}))]) as api:
            selected=w.select(w.CATS[0],[doc],[])
            self.assertEqual(len(selected),1)
            self.assertEqual(selected[0]['url'],doc['url'])
            self.assertEqual(api.call_args.args[0],'chat/completions')
            self.assertEqual(api.call_args.args[1]['response_format']['type'],'json_object')
            self.assertEqual(w.image(selected[0]),w.gallery()['video'])
        for k in w.ART: self.assertTrue(w.image({'art':k}))
    def test_daily_and_digest(self):
        day=dt.date(2026,12,27)
        with tempfile.TemporaryDirectory() as tmp,patch.object(w,'ROOT',Path(tmp)),patch.dict(os.environ,{'DEEPSEEK_API_KEY':'mock'}),patch.object(w,'candidates',return_value=[]),patch.object(w,'select',return_value=[]) as selector:
            old=Path(tmp)/'2026-12-23.json'
            old.write_text('[]')
            with self.assertRaises(RuntimeError): w.main(day)
            self.assertEqual(list(Path(tmp).iterdir()),[old])
            row=dict(c=1,d=str(day),url='https://openai.com/index/test',art='neural',t='title')
            selector.side_effect=lambda cat,*args:[row] if cat==w.CATS[0] else []
            w.main(day)
            selector.reset_mock()
            w.main(day)
            selector.assert_not_called()
            self.assertEqual(w.read_issue(Path(tmp)/'daily-2026-12-27.json'),[row])
            selector.side_effect=None
            w.main(day+w.DAY)
            self.assertEqual(w.read_issue(Path(tmp)/'weekly-2026-12-27.json'),[row])
            self.assertEqual(old.read_text(),'[]')
            self.assertFalse(w.digest(day+w.DAY))
    def test_duplicates(self):
        x=dict(d='2026-12-25',url='https://openai.com/index/test')
        self.assertEqual(w.spread([[x],[dict(x,url=x['url']+'?utm_source=abc')]],20),[x])
if __name__=='__main__':unittest.main()

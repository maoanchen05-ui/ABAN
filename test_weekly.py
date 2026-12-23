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
    def test_urls(self):
        for url in ('http://openai.com/demo','https://openai.com/','https://example.org/demo','https://arxiv.org/list/recent'):
            self.assertFalse(w.canonical(url))
        self.assertEqual(w.canonical('https://openai.com/index/test/?utm_source=test#main'),'https://openai.com/index/test')
    def test_sources(self):
        url='https://openai.com/index/example/'
        rows=[dict(url=url,d='2026-12-20'),dict(url=url,d='2026-12-23'),dict(url=url,d='2026-12-24'),dict(url=url+'other',d='2026-12-25')]
        with patch.object(w,'ask',return_value=(rows,{w.canonical(url)})),patch.object(w,'inspect_url',return_value=(url,'正文')):
            self.assertEqual(len(w.candidates(w.CATS[0],*w.period(dt.date(2026,12,28)),set())),1)
    def test_atomic_and_rerun(self):
        day=dt.date(2026,12,28)
        with tempfile.TemporaryDirectory() as tmp,patch.object(w,'ROOT',Path(tmp)),patch.dict(os.environ,{'OPENAI_API_KEY':'mock'}),patch.object(w,'candidates',return_value=[]),patch.object(w,'select',return_value=[]),patch.object(w,'image',return_value='img') as im:
            old=Path(tmp)/'2026-12-23.json'
            old.write_text('[]')
            with self.assertRaises(RuntimeError):w.main(day)
            self.assertEqual(list(Path(tmp).iterdir()),[old])
            with patch.object(w,'select',side_effect=lambda cat,*args:[dict(c=cat,url='https://openai.com/index/test')]):
                w.main(day)
                w.main(day)
                self.assertEqual(im.call_count,5)
            self.assertEqual(old.read_text(),'[]')
if __name__=='__main__':unittest.main()

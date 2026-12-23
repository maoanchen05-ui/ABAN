"""Optional GitHub discovery feed. No credentials required."""
import datetime as dt
import json
from urllib.request import Request,urlopen
from urllib.parse import urlencode
from pathlib import Path
since=dt.datetime.now(dt.timezone.utc).date()-dt.timedelta(days=30)
params=urlencode(dict(q=f'topic:artificial-intelligence created:>={since} stars:>30 archived:false is:public license:mit',sort='stars',order='desc',per_page=4))
try:
    with urlopen(Request('https://api.github.com/search/repositories?'+params,headers={'User-Agent':'AI-Compass'}),timeout=10) as r:
        rows=json.load(r)['items']
    data=[dict(full_name=x['full_name'],stargazers_count=x['stargazers_count']) for x in rows]
    Path('projects.json').write_text(json.dumps(data),encoding='utf8')
    print('Featured projects:',len(data))
except (OSError,KeyError,ValueError,TypeError):
    print('GitHub discovery unavailable. Using curated projects.')

"""Download the Mendeley 'Nigerian Food Dataset' (DOI 10.17632/2vktdxfxv7.2, CC BY 4.0) into data/mendeley/<split>/<class>/."""
import json, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

API = "https://data.mendeley.com/public-api/datasets/2vktdxfxv7"
OUT = Path(__file__).parent.parent.parent / "data" / "mendeley"
opener = urllib.request.build_opener()
opener.addheaders = [("User-Agent", "Mozilla/5.0"), ("Accept", "*/*")]  # the API rejects Python's default agent
urllib.request.install_opener(opener)
get = lambda url: json.load(urllib.request.urlopen(url, timeout=60))

folders = get(f"{API}/folders/2")
splits = {f["id"]: f["name"] for f in folders if f["name"] in ("train", "test")}
jobs = []
for c in (f for f in folders if f.get("parent_id") in splits):
    dest = OUT / splits[c["parent_id"]] / c["name"]
    dest.mkdir(parents=True, exist_ok=True)
    for f in get(f"{API}/files?folder_id={c['id']}&version=2"):
        jobs.append((f["content_details"]["download_url"], dest / f["filename"], f["size"]))

def fetch(job):
    url, path, size = job
    if path.exists() and path.stat().st_size == size:
        return 0
    urllib.request.urlretrieve(url, path)
    return 1

with ThreadPoolExecutor(16) as pool:
    done = sum(pool.map(fetch, jobs))
print(f"{len(jobs)} files, {done} downloaded now -> {OUT}")

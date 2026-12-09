"""Refresh consent-limited, aggregate public GA4 counters. No credentials in output."""
import base64, datetime, json, os, pathlib, re, urllib.request, subprocess
from zoneinfo import ZoneInfo
PROPERTY = "558368770"
START = "2026-10-10"
FILE = "assets/data/mb-public-analytics.json"
HOSTS = {"michelebottino.it", "michelebottino-autor.github.io"}
REPO = os.environ["GITHUB_REPOSITORY"]
end = (datetime.datetime.now(ZoneInfo("Europe/Rome")).date()-datetime.timedelta(days=1)).isoformat()
def gh(*args, payload=None):
    return json.loads(subprocess.run(["gh","api",*args],input=json.dumps(payload) if payload is not None else None,text=True,stdout=subprocess.PIPE,check=True).stdout)
old = gh(f"repos/{REPO}/contents/{FILE}?ref=main")
previous = json.loads(base64.b64decode(old["content"]))
if previous["start"] != START or previous["through"] > end:
    raise RuntimeError("Unexpected baseline; no publication")
data = {"schema":1,"source":"Google Analytics 4 — rilevazioni con consenso","start":START,"through":end,"views":{"total":0,"author":0,"adc":0},"pages":{}}
offset=0
while True:
    payload={"dateRanges":[{"startDate":START,"endDate":end}],"dimensions":[{"name":"hostName"},{"name":"pagePath"}],"metrics":[{"name":"screenPageViews"}],"dimensionFilter":{"filter":{"fieldName":"hostName","inListFilter":{"values":sorted(HOSTS),"caseSensitive":True}}},"limit":10000,"offset":offset,"orderBys":[{"dimension":{"dimensionName":"hostName"}},{"dimension":{"dimensionName":"pagePath"}}]}
    request=urllib.request.Request(f"https://analyticsdata.googleapis.com/v1beta/properties/{PROPERTY}:runReport",data=json.dumps(payload).encode(),headers={"Authorization":"Bearer "+os.environ["GA4_ACCESS_TOKEN"],"Content-Type":"application/json"})
    with urllib.request.urlopen(request,timeout=60) as response:
        report=json.load(response)
    meta=report.get("metadata",{})
    if meta.get("subjectToThresholding") or meta.get("dataLossFromOtherRow") or meta.get("samplingMetadatas"):
        raise RuntimeError("Incomplete or sampled report; previous snapshot preserved")
    rows=report.get("rows",[])
    for row in rows:
        host,path=[v["value"] for v in row["dimensionValues"]]
        n=int(row["metricValues"][0]["value"])
        if host not in HOSTS or n<0: raise RuntimeError("Unexpected GA4 row")
        path=re.sub(r"/index\.html$","/",path)
        data["views"]["total"]+=n
        data["views"]["adc" if re.match(r"^/adc(?:/|$)",path) else "author"]+=n
        if re.fullmatch(r"/(?:articoli|pubblicazioni-ricerca)/[a-zA-Z0-9/_\-.]*",path) and ".." not in path:
            local=pathlib.Path(path.lstrip("/"))
            if path.endswith("/"): local=local/"index.html"
            if local.is_file():
                data["pages"][path]=data["pages"].get(path,0)+n
    offset+=len(rows)
    if offset>=report.get("rowCount",0): break
    if not rows: raise RuntimeError("Incomplete pagination")
if data["views"]["total"] < previous["views"]["total"]:
    raise RuntimeError("Cumulative total decreased; review before publishing")
if data["views"]["total"] != data["views"]["author"]+data["views"]["adc"]:
    raise RuntimeError("Invalid totals")
if data==previous:
    print("Snapshot unchanged")
else:
    content=(json.dumps(data,ensure_ascii=False,indent=2)+"\n").encode()
    result=gh(f"repos/{REPO}/contents/{FILE}","--method","PUT","--input","-",payload={"message":f"Statistiche GA4 aggregate al {end}","content":base64.b64encode(content).decode(),"sha":old["sha"],"branch":"main"})
    print("Published aggregate snapshot:",result["commit"]["sha"])

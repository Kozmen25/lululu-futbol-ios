import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization": "Bearer "+tok}
B="https://api.appstoreconnect.apple.com/v1"
APP="6848850472"
for i in range(12):
    r=requests.get(f"{B}/builds",headers=H,params={"filter[app]":APP,"sort":"-uploadedDate","limit":5,"include":"preReleaseVersion","fields[builds]":"version,processingState,uploadedDate,preReleaseVersion"}).json()
    pre={x["id"]:x["attributes"]["version"] for x in r.get("included",[])}
    rows=[(b["attributes"]["version"],b["attributes"]["processingState"],pre.get(((b.get("relationships",{}).get("preReleaseVersion",{}) or {}).get("data") or {}).get("id"))) for b in r["data"]]
    print(rows)
    if any(v=="2" and s!="PROCESSING" for v,s,_ in rows): break
    time.sleep(60)
v=requests.get(f"{B}/apps/{APP}/appStoreVersions",headers=H,params={"fields[appStoreVersions]":"versionString,appStoreState,appVersionState"}).json()
print([(x["attributes"]["versionString"],x["attributes"].get("appStoreState"),x["attributes"].get("appVersionState")) for x in v["data"]])

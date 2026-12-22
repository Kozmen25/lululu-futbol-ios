# Mihrab: son derlemeleri oku (değişiklik yok)
import os, time, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok}; B="https://api.appstoreconnect.apple.com"; APP="6848850472"
r=requests.get(B+"/v1/builds",headers=H,params={"filter[app]":APP,"sort":"-uploadedDate","limit":8,"include":"preReleaseVersion"}).json()
pre={x["id"]:x["attributes"]["version"] for x in r.get("included",[])}
for b in r["data"]:
    a=b["attributes"]; print("BUILD",a["version"],a["processingState"],a.get("uploadedDate"),a.get("expired"),pre.get(((b.get("relationships",{}).get("preReleaseVersion") or {}).get("data") or {}).get("id")))
r=requests.get(B+"/v1/buildUploads",headers=H,params={"filter[app]":APP,"limit":5}) if False else None
v=requests.get(B+f"/v1/apps/{APP}/appStoreVersions",headers=H).json()
for x in v["data"]: print("VER",x["attributes"]["versionString"],x["attributes"]["appStoreState"])
s=requests.get(B+"/v1/reviewSubmissions",headers=H,params={"filter[app]":APP,"limit":5}).json()
for x in s.get("data",[]): print("SUB",x["attributes"])

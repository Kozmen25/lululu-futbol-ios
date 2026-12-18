# Mihrab: sürümü 1.0.1 yap, build 2 bağla, inceleme notunu ve TestFlight gruplarını oku
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok,"Content-Type":"application/json"}; B="https://api.appstoreconnect.apple.com"
APP="6848850472"; VER="eaa74190-3242-420b-bb7e-820011c6b6c6"
def req(m,p,body=None,**k):
    r=requests.request(m,B+p,headers=H,json=body,params=k); print(m,p,r.status_code)
    if r.status_code>=400: print(r.text[:1200])
    return r.json() if r.text else {}
b=req("GET","/v1/builds",**{"filter[app]":APP,"filter[version]":"2"})["data"]; bid=b[0]["id"]; print("BUILD2",bid)
req("PATCH",f"/v1/appStoreVersions/{VER}",{"data":{"type":"appStoreVersions","id":VER,"attributes":{"versionString":"1.0.1"}}})
req("PATCH",f"/v1/appStoreVersions/{VER}/relationships/build",{"data":{"type":"builds","id":bid}})
v=req("GET",f"/v1/appStoreVersions/{VER}",include="build")
print("VER", v["data"]["attributes"]["versionString"], v["data"]["attributes"]["appStoreState"], [x["attributes"]["version"] for x in v.get("included",[])])
d=req("GET",f"/v1/appStoreVersions/{VER}/appStoreReviewDetail")["data"]
print("RD", d["id"]); print("NOTES<<<"+(d["attributes"].get("notes") or "")+">>>")
g=req("GET","/v1/betaGroups",**{"filter[app]":APP})
for x in g["data"]: print("GROUP",x["id"],x["attributes"]["name"],x["attributes"]["isInternalGroup"])
u=req("GET","/v1/users",limit=10)
for x in u["data"]: print("USER",x["id"],x["attributes"]["roles"][:3])

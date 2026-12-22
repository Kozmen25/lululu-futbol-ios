# Mihrab widget: bundle ID ve App Store profili oluştur
import os, time, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok,"Content-Type":"application/json"}; B="https://api.appstoreconnect.apple.com"
def req(m,p,body=None,**k):
    r=requests.request(m,B+p,headers=H,json=body,params=k); print(m,p,r.status_code)
    if r.status_code>=400: print(r.text[:1500])
    return r.json() if r.text else {}
prof=req("GET","/v1/profiles/X3H6G9Q985",include="certificates,bundleId")
print("MAINPROFILE",prof["data"]["attributes"]["name"],prof["data"]["attributes"]["profileType"])
certs=[x["id"] for x in prof.get("included",[]) if x["type"]=="certificates"]; print("CERTS",certs)
BID="com.mihrab.ezanvakti.widget"
ex=req("GET","/v1/bundleIds",**{"filter[identifier]":BID})["data"]
ex=[x for x in ex if x["attributes"]["identifier"]==BID]
if ex: bid=ex[0]["id"]
else: bid=req("POST","/v1/bundleIds",{"data":{"type":"bundleIds","attributes":{"identifier":BID,"name":"Mihrab Widget","platform":"IOS"}}})["data"]["id"]
print("BUNDLE",bid)
ps=req("GET","/v1/profiles",**{"filter[name]":"mihrab widget AppStore"})["data"]
if ps: pid=ps[0]["id"]
else:
    pid=req("POST","/v1/profiles",{"data":{"type":"profiles","attributes":{"name":"mihrab widget AppStore","profileType":"IOS_APP_STORE"},"relationships":{"bundleId":{"data":{"type":"bundleIds","id":bid}},"certificates":{"data":[{"type":"certificates","id":c} for c in certs]}}}})["data"]["id"]
print("WIDGETPROFILE",pid)

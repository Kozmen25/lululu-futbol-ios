# Mihrab: TestFlight iç test grubu kur, hesap sahibini ekle
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok,"Content-Type":"application/json"}; B="https://api.appstoreconnect.apple.com"
APP="6848850472"
def req(m,p,body=None,**k):
    r=requests.request(m,B+p,headers=H,json=body,params=k); print(m,p,r.status_code)
    if r.status_code>=400: print(r.text[:1200])
    return r.json() if r.text else {}
u=req("GET","/v1/users")["data"][0]["attributes"]; em=u["username"]
g=req("POST","/v1/betaGroups",{"data":{"type":"betaGroups","attributes":{"name":"Ömer","isInternalGroup":True,"hasAccessToAllBuilds":True},"relationships":{"app":{"data":{"type":"apps","id":APP}}}}})
gid=g["data"]["id"]; print("GROUP",gid)
t=req("POST","/v1/betaTesters",{"data":{"type":"betaTesters","attributes":{"email":em,"firstName":u.get("firstName"),"lastName":u.get("lastName")},"relationships":{"betaGroups":{"data":[{"type":"betaGroups","id":gid}]}}}})
print("TESTER", t.get("data",{}).get("id"), t.get("data",{}).get("attributes",{}).get("state"))
bs=req("GET",f"/v1/betaGroups/{gid}/builds")
print("BUILDS",[x["attributes"]["version"] for x in bs.get("data",[])])

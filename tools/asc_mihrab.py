# Mihrab 1.0.4: sürüm aç, build 5 bağla, yenilikler, incelemeye gönder (Ömer "Gönder" dedi 12-22 21:38 UTC)
import os, time, jwt, requests
def tokn(): return jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
B="https://api.appstoreconnect.apple.com"; APP="6848850472"; VER="1.0.4"; BUILD="5"
def H(): return {"Authorization":"Bearer "+tokn(),"Content-Type":"application/json"}
def req(m,p,body=None,**k):
    r=requests.request(m,B+p,headers=H(),json=body,params=k); print(m,p,r.status_code)
    if r.status_code>=400: print(r.text[:1500])
    return r.json() if r.text else {}
WHATS="""• Bildirim izni artık ilk açılışta otomatik isteniyor
• Ana ekran ve kilit ekranı widget'ı: sıradaki vakit ve geri sayım
• Konum GPS ile otomatik bulunuyor, şehir seçmene gerek yok
• Kur'an bölümü yenilendi: renkli tecvidli okuma
• Yeni Tecvid sekmesi: 16 tecvid kuralı örnekleriyle
• Bildirimlerde kaynaklı kısa ayet ve hadisler"""
# build hazır mı
bid=None
for i in range(30):
    d=req("GET","/v1/builds",**{"filter[app]":APP,"filter[version]":BUILD})["data"]
    if d:
        st=d[0]["attributes"]["processingState"]; print("BUILD",BUILD,st)
        if st=="VALID": bid=d[0]["id"]; break
        if st in ("FAILED","INVALID"): raise SystemExit("build gecersiz")
    time.sleep(60)
if not bid: raise SystemExit("build hazir degil")
vs=req("GET",f"/v1/apps/{APP}/appStoreVersions",limit=20)["data"]
for x in vs: print("VER",x["attributes"]["versionString"],x["attributes"]["appStoreState"])
live=[x for x in vs if x["attributes"]["appStoreState"]=="READY_FOR_SALE"]
v=[x for x in vs if x["attributes"]["versionString"]==VER]
edit=[x for x in vs if x["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION","DEVELOPER_REJECTED","REJECTED","METADATA_REJECTED")]
if v: VID=v[0]["id"]
elif edit:
    VID=edit[0]["id"]; req("PATCH",f"/v1/appStoreVersions/{VID}",{"data":{"type":"appStoreVersions","id":VID,"attributes":{"versionString":VER,"releaseType":"AFTER_APPROVAL"}}})
else:
    VID=req("POST","/v1/appStoreVersions",{"data":{"type":"appStoreVersions","attributes":{"platform":"IOS","versionString":VER,"releaseType":"AFTER_APPROVAL"},"relationships":{"app":{"data":{"type":"apps","id":APP}}}}})["data"]["id"]
print("VID",VID)
req("PATCH",f"/v1/appStoreVersions/{VID}/relationships/build",{"data":{"type":"builds","id":bid}})
for l in req("GET",f"/v1/appStoreVersions/{VID}/appStoreVersionLocalizations")["data"]:
    print("LOC",l["attributes"]["locale"],bool(l["attributes"].get("description")))
    req("PATCH",f"/v1/appStoreVersionLocalizations/{l['id']}",{"data":{"type":"appStoreVersionLocalizations","id":l["id"],"attributes":{"whatsNew":WHATS}}})
OLD=live[0]["id"] if live else None
rd=requests.get(B+f"/v1/appStoreVersions/{VID}/appStoreReviewDetail",headers=H()); print("RD",rd.status_code)
if OLD:
    old=req("GET",f"/v1/appStoreVersions/{OLD}/appStoreReviewDetail")["data"]["attributes"]
    attrs={k:old.get(k) for k in ["contactFirstName","contactLastName","contactPhone","contactEmail","demoAccountRequired","notes"]}
    if rd.status_code==200 and rd.json().get("data"):
        rid=rd.json()["data"]["id"]; req("PATCH",f"/v1/appStoreReviewDetails/{rid}",{"data":{"type":"appStoreReviewDetails","id":rid,"attributes":attrs}})
    else:
        req("POST","/v1/appStoreReviewDetails",{"data":{"type":"appStoreReviewDetails","attributes":attrs,"relationships":{"appStoreVersion":{"data":{"type":"appStoreVersions","id":VID}}}}})
# açık bir gönderim varsa onu kullan
open_=req("GET","/v1/reviewSubmissions",**{"filter[app]":APP,"filter[state]":"READY_FOR_REVIEW"})["data"]
if open_: SID=open_[0]["id"]
else: SID=req("POST","/v1/reviewSubmissions",{"data":{"type":"reviewSubmissions","attributes":{"platform":"IOS"},"relationships":{"app":{"data":{"type":"apps","id":APP}}}}})["data"]["id"]
items=req("GET",f"/v1/reviewSubmissions/{SID}/items")["data"]
if not items:
    req("POST","/v1/reviewSubmissionItems",{"data":{"type":"reviewSubmissionItems","relationships":{"reviewSubmission":{"data":{"type":"reviewSubmissions","id":SID}},"appStoreVersion":{"data":{"type":"appStoreVersions","id":VID}}}}})
r=req("PATCH",f"/v1/reviewSubmissions/{SID}",{"data":{"type":"reviewSubmissions","id":SID,"attributes":{"submitted":True}}})
print("SUBSTATE",r.get("data",{}).get("attributes"))
time.sleep(5)
print("VERSTATE",req("GET",f"/v1/appStoreVersions/{VID}")["data"]["attributes"]["appStoreState"])

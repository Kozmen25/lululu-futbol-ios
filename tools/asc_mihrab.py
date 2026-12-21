# Mihrab 1.0.2: sürüm aç, build 3 bağla, yenilikler, incelemeye gönder (Ömer onayladı 12-21 20:38)
import os, time, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok,"Content-Type":"application/json"}; B="https://api.appstoreconnect.apple.com"; APP="6848850472"; OLD="eaa74190-3242-420b-bb7e-820011c6b6c6"
def req(m,p,body=None,**k):
    r=requests.request(m,B+p,headers=H,json=body,params=k); print(m,p,r.status_code)
    if r.status_code>=400: print(r.text[:1500])
    return r.json() if r.text else {}
WHATS="""• Yeni açılış animasyonu ve ilk açılışta tanıtım ekranları
• Ezan vakti bildirimleri düzeltildi: vakit girince zil sesiyle bildirim
• Vakitten önce hatırlatma: “İkindi ezanının okunmasına 45 dakika kaldı” (15–60 dk arası seçilebilir)
• Bildirim ayarlarına “Bildirimi Dene” düğmesi eklendi
• Daha dolu ana ekran: büyük geri sayım kartı ve hızlı erişim"""
vs=req("GET",f"/v1/apps/{APP}/appStoreVersions")["data"]
v=[x for x in vs if x["attributes"]["versionString"]=="1.0.2"]
if v: VID=v[0]["id"]
else:
    VID=req("POST","/v1/appStoreVersions",{"data":{"type":"appStoreVersions","attributes":{"platform":"IOS","versionString":"1.0.2","releaseType":"AFTER_APPROVAL"},"relationships":{"app":{"data":{"type":"apps","id":APP}}}}})["data"]["id"]
print("VID",VID)
bid=req("GET","/v1/builds",**{"filter[app]":APP,"filter[version]":"3"})["data"][0]["id"]
req("PATCH",f"/v1/appStoreVersions/{VID}/relationships/build",{"data":{"type":"builds","id":bid}})
locs=req("GET",f"/v1/appStoreVersions/{VID}/appStoreVersionLocalizations")["data"]
for l in locs:
    print("LOC",l["attributes"]["locale"],bool(l["attributes"].get("description")))
    req("PATCH",f"/v1/appStoreVersionLocalizations/{l['id']}",{"data":{"type":"appStoreVersionLocalizations","id":l["id"],"attributes":{"whatsNew":WHATS}}})
    ss=req("GET",f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets")["data"]
    print("SETS",[s["attributes"]["screenshotDisplayType"] for s in ss])
# review detail
rd=requests.get(B+f"/v1/appStoreVersions/{VID}/appStoreReviewDetail",headers=H)
print("RD",rd.status_code)
old=req("GET",f"/v1/appStoreVersions/{OLD}/appStoreReviewDetail")["data"]["attributes"]
attrs={k:old.get(k) for k in ["contactFirstName","contactLastName","contactPhone","contactEmail","demoAccountRequired","notes"]}
if rd.status_code==200 and rd.json().get("data"):
    rid=rd.json()["data"]["id"]; req("PATCH",f"/v1/appStoreReviewDetails/{rid}",{"data":{"type":"appStoreReviewDetails","id":rid,"attributes":attrs}})
else:
    req("POST","/v1/appStoreReviewDetails",{"data":{"type":"appStoreReviewDetails","attributes":attrs,"relationships":{"appStoreVersion":{"data":{"type":"appStoreVersions","id":VID}}}}})
# submit
sub=req("POST","/v1/reviewSubmissions",{"data":{"type":"reviewSubmissions","attributes":{"platform":"IOS"},"relationships":{"app":{"data":{"type":"apps","id":APP}}}}})
SID=sub["data"]["id"]
req("POST","/v1/reviewSubmissionItems",{"data":{"type":"reviewSubmissionItems","relationships":{"reviewSubmission":{"data":{"type":"reviewSubmissions","id":SID}},"appStoreVersion":{"data":{"type":"appStoreVersions","id":VID}}}}})
r=req("PATCH",f"/v1/reviewSubmissions/{SID}",{"data":{"type":"reviewSubmissions","id":SID,"attributes":{"submitted":True}}})
print("SUBSTATE",r.get("data",{}).get("attributes"))
time.sleep(5)
print("VERSTATE",req("GET",f"/v1/appStoreVersions/{VID}")["data"]["attributes"]["appStoreState"])

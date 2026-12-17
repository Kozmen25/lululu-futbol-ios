# Mihrab: mağaza sayfası metinleri, kategori, gizlilik adresi, inceleme notu (ASC API)
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}; B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60); print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:800])
    return r.json() if r.text else {}
PRIV = "https://kozmen25.github.io/kapsul2027-privacy/mihrab/"
for u in [PRIV, "https://kozmen25.github.io/kapsul2027-privacy/luminapdf/"]:
    print("URL", requests.get(u, timeout=30).status_code, u)
LUM = "6848027119"
app = req("GET", "/v1/apps?filter[bundleId]=com.mihrab.ezanvakti")["data"][0]; AID = app["id"]; print("APP", AID)
# Lumina'dan örnek değerler (okuma)
lv = req("GET", f"/v1/apps/{LUM}/appStoreVersions?limit=1")["data"][0]
print("LUM_VER", json.dumps({k: lv["attributes"].get(k) for k in ["copyright", "versionString"]}, ensure_ascii=False))
lloc = req("GET", f"/v1/appStoreVersions/{lv['id']}/appStoreVersionLocalizations")["data"]
for l in lloc: print("LUM_LOC", l["attributes"]["locale"], l["attributes"].get("supportUrl"), l["attributes"].get("marketingUrl"))
lrd = req("GET", f"/v1/appStoreVersions/{lv['id']}/appStoreReviewDetail").get("data") or {}
la = lrd.get("attributes", {})
# Uygulama bilgisi: kategori + yerelleştirme
ai = [x for x in req("GET", f"/v1/apps/{AID}/appInfos")["data"]][0]
req("PATCH", f"/v1/appInfos/{ai['id']}", {"data": {"type": "appInfos", "id": ai["id"], "relationships": {
    "primaryCategory": {"data": {"type": "appCategories", "id": "REFERENCE"}},
    "secondaryCategory": {"data": {"type": "appCategories", "id": "LIFESTYLE"}}}}})
for l in req("GET", f"/v1/appInfos/{ai['id']}/appInfoLocalizations")["data"]:
    print("INFO_LOC", l["attributes"]["locale"])
    if l["attributes"]["locale"] == "tr":
        req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": {
            "name": "Mihrab: Ezan Vakti & Takvim", "subtitle": "Namaz Vakitleri, Kıble, Zikir", "privacyPolicyUrl": PRIV}}})
# Sürüm 1.0
v = req("GET", f"/v1/apps/{AID}/appStoreVersions")["data"][0]; VID = v["id"]; print("VER", VID, v["attributes"]["versionString"])
req("PATCH", f"/v1/appStoreVersions/{VID}", {"data": {"type": "appStoreVersions", "id": VID, "attributes": {"copyright": "2026 Ömer Özmen"}}})
desc = open("tools/mihrab_aciklama.txt", encoding="utf-8").read().strip()
for l in req("GET", f"/v1/appStoreVersions/{VID}/appStoreVersionLocalizations")["data"]:
    print("VER_LOC", l["attributes"]["locale"])
    if l["attributes"]["locale"] == "tr":
        req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {
            "description": desc, "supportUrl": PRIV,
            "keywords": "ezan,namaz,vakit,kıble,pusula,diyanet,imsakiye,ramazan,zikirmatik,kuran,kaza,hatim,hicri,dua,esma",
            "promotionalText": "Reklamsız, internetsiz ve Diyanet uyumlu ezan vakitleri. Klasik takvim yaprağı, canlı kıble pusulası, Kur’an sûreleri, Esmâü’l-Hüsnâ, hatim ve kaza takibi tek uygulamada."}}})
# İnceleme bilgisi (iletişim Lumina'dakiyle aynı)
note = ("Uygulama konum iznini yalnızca cihaz üzerinde namaz vakitlerini ve kıble pusulasını hesaplamak için kullanır. "
        "İzin verilmeden de 81 il/ilçe listesinden manuel seçimle tüm özellikler eksiksiz çalışır. Hesap girişi gerekmez. "
        "Bildirimler yalnızca cihazda planlanan yerel vakit hatırlatmalarıdır.\n\n"
        "The app uses location only on-device to calculate prayer times and the Qibla direction. Without permission, every feature works by picking a city from the list. No account or login is required. Notifications are local reminders scheduled on the device.")
attrs = {k: la.get(k) for k in ["contactFirstName", "contactLastName", "contactPhone", "contactEmail"]}
attrs.update({"demoAccountRequired": False, "notes": note})
rd = req("GET", f"/v1/appStoreVersions/{VID}/appStoreReviewDetail").get("data")
if rd: req("PATCH", f"/v1/appStoreReviewDetails/{rd['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["id"], "attributes": attrs}})
else: req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": attrs, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": VID}}}}})
print("CONTACT_COPIED", all(attrs[k] for k in ["contactFirstName", "contactLastName", "contactPhone", "contactEmail"]))

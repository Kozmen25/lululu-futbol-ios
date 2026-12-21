# Mihrab: derlemelerin ikon bilgisini oku
import os, time, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok}; B="https://api.appstoreconnect.apple.com"; APP="6848850472"
r=requests.get(B+"/v1/builds",headers=H,params={"filter[app]":APP,"sort":"-uploadedDate","limit":5}).json()
os.makedirs("/tmp/ik",exist_ok=True)
for b in r["data"]:
    a=b["attributes"]; t=a.get("iconAssetToken") or {}
    print("BUILD",a["version"],t.get("templateUrl"))
    if t.get("templateUrl"):
        u=t["templateUrl"].replace("{w}","256").replace("{h}","256").replace("{f}","png")
        img=requests.get(u,timeout=30); print(" IMG",img.status_code,len(img.content))
        open(f"/tmp/ik/{a['version']}.png","wb").write(img.content)
import subprocess; subprocess.run("pip install -q pillow",shell=True)
import hashlib,glob
for f in sorted(glob.glob("/tmp/ik/*.png")):
    from PIL import Image
    im=Image.open(f).convert("RGB").resize((8,8)); print("AVG",f,[im.getpixel((x,y)) for x,y in [(1,1),(4,4),(6,6)]])

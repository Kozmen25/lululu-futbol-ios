"""Spiker satırlarını SesLab ile (selfmantrend klonu, her satır tek üretim) seslendirir.
Anahtar yalnızca GitHub Actions gizli değişkeni SESLAB_API_KEY'den okunur."""
import json, os, sys, time, urllib.request, subprocess

KEY = os.environ.get("SESLAB_API_KEY", "").strip()
if not KEY:
    sys.exit("SESLAB_API_KEY gizli değişkeni tanımlı değil (GitHub > Settings > Secrets > Actions).")
BASE = "https://seslab.com.tr/api/v1"
VOICE = "ce419a3d-3d61-4b17-98ab-601342ef17b1"  # selfmantrend
H = {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json", "User-Agent": "lululu-ci"}

def call(method, path, body=None):
    req = urllib.request.Request(BASE + path, method=method, headers=H,
                                 data=json.dumps(body).encode() if body is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")

lines = json.load(open("tools/spiker/lines.json", encoding="utf-8"))
need = sum(len(l["text"]) for l in lines)
st, cr = call("GET", "/credits")
if st != 200:
    sys.exit(f"Bakiye sorgusu başarısız: {st} {cr.get('error')}")
print("Bakiye:", cr.get("balance"), "gereken yaklaşık:", need)
if (cr.get("balance") or 0) < need:
    sys.exit("Yetersiz kredi, hiçbir şey üretilmedi.")

os.makedirs("tools/spiker/raw", exist_ok=True)
used = 0
for l in lines:
    st, r = call("POST", "/tts", {"text": l["text"], "voice_id": VOICE, "language": "tr"})
    if st not in (200, 202):
        sys.exit(f"{l['file']}: TTS hatası {st} {r.get('error')} {r.get('message')}")
    used += r.get("credits_used") or 0
    while r.get("status") in ("pending", "processing") or not r.get("audio_url"):
        if r.get("status") == "failed":
            sys.exit(f"{l['file']}: üretim başarısız: {r.get('error')}")
        time.sleep(4)
        st, r = call("GET", f"/tts?id={r['id']}")
    raw = f"tools/spiker/raw/{l['file']}"
    urllib.request.urlretrieve(r["audio_url"], raw)
    # Baş/son sessizliği kırp, tek kanal, ses seviyesini eşitle, oyuna uygun boyut
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ac", "1", "-ar", "44100", "-b:a", "96k", f"www/audio/{l['file']}"], check=True)
    print("ok", l["file"])
print("Toplam harcanan kredi:", used)

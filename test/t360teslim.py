#!/usr/bin/env python3
"""OBSKURA 360 — TESLİM GÜVENCESİ takımı (28 Kas 2026, v0.9.7).
   İki şeyi koruyor:
   1) Karekod verilmeden önce videonun bulutta üretilebildiği doğrulanıyor;
      kalıcı hata varsa misafir boş çevrilmiyor, HAM video veriliyor (0 kredi).
   2) Yüklenmemiş video diske (IndexedDB) yazılıyor; sayfa yenilense de kaybolmuyor."""
import sys, json, time, threading, http.server, socketserver, pathlib, functools
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = 8410; BASE = f"http://localhost:{PORT}/"
TINY = pathlib.Path(__file__).resolve().parent.joinpath("tiny.mp4").read_bytes()

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(Q, directory=str(ROOT))) as h:
        h.serve_forever()
threading.Thread(target=serve, daemon=True).start(); time.sleep(0.4)

ok = 0; bad = 0; dusen = []
def T(n, c, e=""):
    global ok, bad
    if c: ok += 1; print(f"  ✔ {n}" + (f"  — {e}" if e else ""))
    else: bad += 1; dusen.append(n); print(f"  ✘ {n}  — {e}")

DURUM = {"head": 200, "headSay": 0, "upFail": 0, "upSay": 0, "agHatasi": False}
INIT = {"evt": "Teslim Testi", "sure": 3, "cldName": "rqhgtbvd", "cldPreset": "booth_qr",
        "muzikler": [], "muzikSec": "", "logoPid": "", "fxHave": {}, "turSn": 10, "yuzSn": 0,
        "otoDon": 0, "paket": "efektli", "mod": "editli", "sayac": {}, "warm": 0, "deneme": 0,
        "bantAltMod": "yok", "bantUstMod": "yok"}

def route(r, req):
    u = req.url
    if "api.cloudinary.com" in u:
        DURUM["upSay"] += 1
        if DURUM["upFail"] > 0:
            DURUM["upFail"] -= 1
            r.fulfill(status=503, content_type="application/json", body='{"error":{"message":"gecici"}}'); return
        r.fulfill(status=200, content_type="application/json",
                  body=json.dumps({"public_id": "booth360/teslim-testi/v1", "version": 1725500000, "duration": 15.2})); return
    if "res.cloudinary.com" in u:
        if req.method == "HEAD":
            DURUM["headSay"] += 1
            if DURUM["agHatasi"]: r.abort(); return
            st = DURUM["head"]
            if st == 200:
                r.fulfill(status=200, headers={"access-control-allow-origin": "*", "content-type": "video/webm",
                                               "accept-ranges": "bytes", "content-length": str(len(TINY))}, body=""); return
            r.fulfill(status=st, headers={"access-control-allow-origin": "*", "x-cld-error": "deneme hatasi"}, body=""); return
        r.fulfill(status=200, headers={"access-control-allow-origin": "*", "accept-ranges": "bytes"},
                  content_type="video/webm", body=TINY); return
    r.continue_()

def cek(pg, bekle=45000):
    """bir çekim yap, bitti ekranını bekle"""
    pg.click("#startBtn"); pg.wait_for_selector("#s-done.on", timeout=bekle)

with sync_playwright() as p:
    br = p.chromium.launch(args=["--no-sandbox", "--use-fake-ui-for-media-stream",
                                 "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"])
    ctx = br.new_context(viewport={"width": 430, "height": 932}, permissions=["camera"])
    ctx.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    ctx.route("**/fonts.gstatic.com/**", lambda r: r.abort())
    ctx.route("**/*cloudinary.com/**", route)
    ctx.add_init_script("try{localStorage.setItem('booth360.v1',JSON.stringify(" + json.dumps(INIT) + "))}catch(e){}")
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("dialog", lambda d: d.dismiss())
    pg.goto(BASE + "index.html"); pg.wait_for_selector("#s-attract.on")
    def ev(js): return pg.evaluate(js)
    print("sürüm:", ev("B360.VER"))

    # ---------- 1) HER ŞEY YOLUNDA ----------
    print("\n[1] Bulut sağlamken teslim (gerileme koruması)")
    DURUM["head"] = 200
    DURUM["headSay"] = 0          # açılıştaki FX yoklamaları sayılmasın
    cek(pg)
    son = ev("B360.last()")
    T("teslim edildi, bitti ekranı açıldı", ev("B360.tani().ekran") == "done")
    T("karekod ŞABLONLU adresi taşıyor (ham'a düşmedi)",
      "e_accelerate" in son["url"] and ev("B360.tani().hamDus") == 0, son["url"].split("/upload/")[1][:40])
    T("teslim öncesi tek doğrulama isteği gitti", DURUM["headSay"] == 1, str(DURUM["headSay"]))
    T("bitti ekranında uyarı yok", "hazırlanamadı" not in (pg.text_content("#doneNote") or ""),
      (pg.text_content("#doneNote") or "")[:60])
    T("teslim sayacı arttı", (ev("B360.tani().sayac") or {}).get("teslim-testi", {}).get("teslim", 0) == 1)
    saglam_url = son["url"]
    pg.click("#againBtn"); pg.wait_for_selector("#s-attract.on")

    # ---------- 2) BULUT KALICI HATA → HAM VİDEOYA DÜŞÜŞ ----------
    print("\n[2] Bulut kalıcı hata verince misafir boş çevrilmiyor")
    DURUM["head"] = 400; DURUM["headSay"] = 0
    cek(pg)
    son2 = ev("B360.last()")
    not2 = pg.text_content("#doneNote") or ""
    T("ham videoya düşüldü", ev("B360.tani().hamDus") == 1, "hamDus=%s" % ev("B360.tani().hamDus"))
    T("verilen adres DÖNÜŞÜMSÜZ (0 kredi)",
      "/video/upload/v1725500000/booth360/teslim-testi/v1.mp4" in son2["url"], son2["url"][-60:])
    T("şablon zinciri adresten tamamen çıktı",
      "e_accelerate" not in son2["url"] and "l_" not in son2["url"].split("/upload/")[1], son2["url"].split("/upload/")[1][:50])
    T("operatöre ne olduğu yazıyor", "hazırlanamadı" in not2 and "HAM" in not2, not2[:80])
    T("misafir yine de video alıyor (karekod boş değil)", bool(son2["qr"]), (son2["qr"] or "")[:50])
    T("misafir sayfası da aynı ham videoyu kuruyor",
      ev("B360.E.url(B360.E.decode(B360.last().page.split('#')[1]))") == son2["url"],
      ev("B360.E.url(B360.E.decode(B360.last().page.split('#')[1]))")[-40:])
    T("teslim sayacı yine arttı", (ev("B360.tani().sayac") or {}).get("teslim-testi", {}).get("teslim", 0) == 2)
    pg.click("#againBtn"); pg.wait_for_selector("#s-attract.on")

    # ---------- 3) GEÇİCİ DURUMLARDA DÜŞÜLMÜYOR ----------
    print("\n[3] Geçici durumlar ham videoya düşürmüyor")
    for st, ad in [(423, "423 hazırlanıyor"), (429, "429 sıraya alındı"), (500, "500 bulut hatası")]:
        DURUM["head"] = st
        onceki = ev("B360.tani().hamDus")
        cek(pg)
        T(f"{ad} → şablon korunuyor (izleme sayfası bekler)",
          ev("B360.tani().hamDus") == onceki and "e_accelerate" in ev("B360.last().url"))
        pg.click("#againBtn"); pg.wait_for_selector("#s-attract.on")
    DURUM["agHatasi"] = True
    onceki = ev("B360.tani().hamDus")
    cek(pg)
    T("doğrulama isteği hiç ulaşmazsa (bizim internetimiz yok) eski davranış sürüyor",
      ev("B360.tani().hamDus") == onceki and "e_accelerate" in ev("B360.last().url"))
    DURUM["agHatasi"] = False
    pg.click("#againBtn"); pg.wait_for_selector("#s-attract.on")

    # ---------- 4) BAYRAK KAPALIYKEN BİREBİR ESKİ DAVRANIŞ ----------
    print("\n[4] Doğrulama kapatılınca eski davranış birebir")
    pg.evaluate("B360.S.teslimKontrol=0;B360.save()")
    DURUM["head"] = 400; DURUM["headSay"] = 0
    cek(pg)
    T("kapalıyken doğrulama isteği GÖNDERİLMİYOR", DURUM["headSay"] == 0, str(DURUM["headSay"]))
    T("kapalıyken bulut hatasına rağmen şablon adresi veriliyor (eski davranış)",
      "e_accelerate" in ev("B360.last().url"))
    T("kapalıyken üretilen adres, sağlam durumdakiyle aynı", ev("B360.last().url") == saglam_url)
    pg.evaluate("B360.S.teslimKontrol=1;B360.save()")
    pg.click("#againBtn"); pg.wait_for_selector("#s-attract.on")

    # ---------- 5) HAM MODDA DÜŞECEK YER YOK ----------
    print("\n[5] Zaten ham modda")
    pg.evaluate("B360.S.paket='editsiz';B360.S.mod='editsiz';B360.save()")
    DURUM["head"] = 400
    onceki = ev("B360.tani().hamDus")
    cek(pg)
    T("ham teslimde ikinci kez düşülmüyor, akış kırılmıyor",
      ev("B360.tani().hamDus") == onceki and ev("B360.tani().ekran") == "done")
    pg.evaluate("B360.S.paket='efektli';B360.S.mod='editli';B360.save()")
    pg.click("#againBtn"); pg.wait_for_selector("#s-attract.on")
    DURUM["head"] = 200

    # ---------- 6) KALICI KUYRUK ----------
    print("\n[6] Kuyruk diske yazılıyor — sayfa yenilense de video kaybolmuyor")
    T("başarılı yüklemeden sonra kuyruk boş",
      pg.evaluate("B360.kuyrukOku().then(function(k){return !k})") is True)
    DURUM["upFail"] = 99
    pg.click("#startBtn"); pg.wait_for_selector("#upTekrar:not([hidden])", timeout=90000)
    T("yükleme düştü, video bellekte duruyor", ev("B360.tani().bekleyen") is True)
    k = pg.evaluate("B360.kuyrukOku().then(function(k){return k?{evt:k.evt,boyut:k.blob.size,slug:k.slug}:null})")
    T("video DİSKE yazılmış", bool(k) and k.get("boyut", 0) > 0, str(k))
    T("diske etkinlik adı da yazılmış", (k or {}).get("evt") == "Teslim Testi", str((k or {}).get("evt")))

    pg.reload(); pg.wait_for_selector("#s-attract.on"); time.sleep(1.2)
    T("sayfa yenilendi — video hâlâ diskte",
      pg.evaluate("B360.kuyrukOku().then(function(k){return !!(k&&k.blob)})") is True)
    T("açılışta operatöre şerit çıkıyor", pg.evaluate("!document.querySelector('#kuyrukNot').hidden"))
    metin = pg.text_content("#kuyrukNot .kmetin") or ""
    T("şerit hangi etkinlik olduğunu yazıyor", "Teslim Testi" in metin, metin[:70])
    T("yenilemeden sonra kuyruk belleğe geri alındı", ev("B360.tani().bekleyen") is True)

    DURUM["upFail"] = 0; DURUM["head"] = 200
    pg.click("#kuyrukYukle"); pg.wait_for_selector("#s-done.on", timeout=60000)
    T("bekleyen video tek dokunuşla yüklendi ve teslim edildi", ev("B360.tani().bekleyen") is False)
    T("yükleme bitince disk temizlendi",
      pg.evaluate("B360.kuyrukOku().then(function(k){return !k})") is True)
    T("şerit kapandı", pg.evaluate("document.querySelector('#kuyrukNot').hidden") is True)
    pg.click("#againBtn"); pg.wait_for_selector("#s-attract.on")

    print("\n[6b] Vazgeç ve Sil")
    DURUM["upFail"] = 99
    pg.click("#startBtn"); pg.wait_for_selector("#upTekrar:not([hidden])", timeout=90000)
    pg.click("#upVazgec"); pg.wait_for_selector("#s-attract.on", timeout=8000)
    T("vazgeçince diskten de siliniyor",
      pg.evaluate("B360.kuyrukOku().then(function(k){return !k})") is True)
    DURUM["upFail"] = 0

    print("\n[6c] Kuyruk diske yazma kapatılabiliyor")
    pg.evaluate("B360.S.kuyrukDisk=0;B360.save()")
    DURUM["upFail"] = 99
    pg.click("#startBtn"); pg.wait_for_selector("#upTekrar:not([hidden])", timeout=90000)
    T("kapalıyken diske yazılmıyor (eski davranış)",
      pg.evaluate("B360.kuyrukOku().then(function(k){return !k})") is True)
    pg.click("#upVazgec"); pg.wait_for_selector("#s-attract.on", timeout=8000)
    pg.evaluate("B360.S.kuyrukDisk=1;B360.save()")
    DURUM["upFail"] = 0

    print("\n[7] Sayfa sağlığı")
    T("JS hatası yok", not errs, "; ".join(errs)[:120])
    br.close()

print(f"\nSONUÇ: {ok}/{ok+bad} geçti" + (" — HATALAR: " + ", ".join(dusen) if dusen else ""))
sys.exit(0 if bad == 0 else 1)

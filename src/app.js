(function(){
"use strict";
var VER="v0.9.7";
var E=B360E;
function $(s){return document.querySelector(s)}
var DEF={evt:"",sure:15,kamera:"user",kadraj:"genis916d",lastCam:"",camLog:"",camPick:{},mod:"editli",paket:"efektli",siteUrl:"",cldName:"rqhgtbvd",cldPreset:"booth_qr",muzikler:[],muzikSec:"",
  turSn:10,yuzSn:0,aktif:[],tplMusic:{},logoPid:"",logoPoz:"ne",logoW:"0.22",
  fxMode:"green",fxPath:"booth360/_fx",fxTol:25,fxHave:{},qrMod:"page",warm:1,hizKare:1,
  flags:{zoom:1,flash:1,dbl:1,noise:0,du:1,renk:1,bant:1},
  kvkk:"Bu alanda çekilen videolar etkinlik boyunca saklanır ve yalnızca karekod ile size verilir.",
  otoDon:75, sayac:{}, wake:1, pin:"1234", krediTl:21.31, sesli:1, deneme:0, logoZorunlu:0, hamKart:1,
  teslimKontrol:1, kuyrukDisk:1,
  ust:"OBSKURA 360", bas:"Etrafında *dönen* an", renk:"", markaLogo:0, zip:0,
  bantUstMod:"yok", bantUstTxt:"", bantAltMod:"yok", bantAltTxt:"",
  bantRenk:"F3EDE4", bantBoy:46, bantY:92, bantFont:"Montserrat", ayna:0,
  bantYer:"ikisi", bantYuk:170, bantZemin:"0D0B0A", bantKaydir:0, direkt:1,
  bantGorAlt:"", bantGorUst:"", cerceve:"",
  bantSolLogo:"", bantSagLogo:"", bantSolW:250, bantSagW:250,
  bantS1:"", bantS2:"", bantS3:"", bantC1:"", bantC2:"", bantC3:"",
  yonerge:"Kola bak, gülümse — kol yanından geçerken poz ver!"};
var S={};
try{
  var st=JSON.parse(localStorage.getItem("booth360.v1")||"{}");
  S=Object.assign({},DEF,st);
  S.flags=Object.assign({},DEF.flags,st.flags||{});
  S.tplMusic=Object.assign({},st.tplMusic||{});S.fxHave=Object.assign({},st.fxHave||{});
  if(!Array.isArray(S.muzikler))S.muzikler=[];if(!Array.isArray(S.aktif))S.aktif=[];
}catch(e){S=JSON.parse(JSON.stringify(DEF))}
function save(){try{localStorage.setItem("booth360.v1",JSON.stringify(S))}catch(e){}}
/* AYAR TAŞIMA — Safari 7 gün girilmeyen sitenin hafızasını siler.
   #ayar=<base64> ile açılırsa ayarlar geri yüklenir; panelden yer imi bağlantısı üretilir. */
function ayarYukle(){
  try{
    var m=/[#&]ayar=([^&]+)/.exec(location.hash||"");if(!m)return false;
    var j=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,"+").replace(/_/g,"/")))));
    if(!j||typeof j!=="object")return false;
    Object.keys(j).forEach(function(k){if(k!=="sayac")S[k]=j[k]});
    S.flags=Object.assign({},DEF.flags,S.flags||{});
    save();
    try{history.replaceState(null,"",location.pathname)}catch(e){}
    return true;
  }catch(e){return false}
}
var AYAR_GELDI=ayarYukle();
function ayarPaket(){
  var o={};Object.keys(S).forEach(function(k){if(k!=="sayac"&&k!=="camLog"&&k!=="lastCam")o[k]=S[k]});
  return o;
}
function ayarKod(){return JSON.stringify(ayarPaket())}
function ayarBag(){
  try{
    var b=btoa(unescape(encodeURIComponent(ayarKod()))).replace(/\+/g,"-").replace(/\//g,"_");
    return pageBase()+"index.html#ayar="+b;
  }catch(e){return ""}
}
function ayarUygula(txt){
  try{
    var j=JSON.parse(txt);if(!j||typeof j!=="object")return "Metin ayar dosyası değil.";
    Object.keys(j).forEach(function(k){if(k!=="sayac")S[k]=j[k]});
    S.flags=Object.assign({},DEF.flags,S.flags||{});
    if(!Array.isArray(S.muzikler))S.muzikler=[];if(!Array.isArray(S.aktif))S.aktif=[];
    save();return "";
  }catch(e){return "Okunamadı: "+((e&&e.message)||"hata")}
}
/* eski kurulumda kadraj bulanık banttı; bant ekranı kesiyordu → düz banta çevir (bir kez) */
if(S.kadraj==="genis916"&&!S.k2){S.kadraj="genis916d";S.k2=1;save()}
var cur="attract";
/* --- EKRAN UYANIK KALSIN: iPhone çekim ortasında ekranı kapatmasın --- */
var wl=null;
function wakeOn(){
  if(!S.wake||!("wakeLock" in navigator)||wl)return;
  try{navigator.wakeLock.request("screen").then(function(x){wl=x;x.addEventListener&&x.addEventListener("release",function(){wl=null})},function(){})}catch(e){}
}
function wakeOff(){try{if(wl&&wl.release)wl.release()}catch(e){}wl=null}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&cur!=="attract")wakeOn()});
/* --- kayıt/yükleme sırasında sayfadan çıkışa uyarı --- */
var mesgul=false;
window.addEventListener("beforeunload",function(e){if(mesgul){e.preventDefault();e.returnValue=""}});
function go(n){
  document.querySelectorAll(".screen").forEach(function(s){s.classList.remove("on")});
  var el=$("#s-"+n);if(el)el.classList.add("on");
  cur=n;
  $("#gearBtn").style.display=(n==="attract")?"block":"none";
  if(n==="attract"){wakeOff();temizle()}else wakeOn();
  otoDonKur(n);
  var ft=document.querySelector("footer.tag");if(ft)ft.style.display=(n==="admin"||n==="cal")?"none":"block";
}
document.querySelectorAll("[data-go]").forEach(function(b){b.addEventListener("click",function(){go(b.getAttribute("data-go"))})});
/* misafir ekranı bıraktığında bir sonraki misafir önceki videoyu GÖRMESİN */
function temizle(){
  curVid=null;selTpl=null;lastUrl="";lastPage="";muzikAcik=false;
  try{var pv=$("#prevVid");pv.removeAttribute("src");pv.load()}catch(e){}
  try{var c=$("#qrCanvas"),x=c.getContext("2d");x.clearRect(0,0,c.width,c.height)}catch(e){}
  var a=$("#qrAdres");if(a)a.textContent="";
}
var otoT=null;
function otoDonKur(n){
  clearTimeout(otoT);
  var sn=+S.otoDon||0;
  if(!sn)return;
  if(n==="done"||n==="style"||n==="prev"){otoT=setTimeout(function(){if(cur===n)go("attract")},sn*1000)}
}
/* --- ÇEKİM SAYACI (etkinlik bazlı) --- */
function bugun(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function sayacArt(tip){
  var k=evSlug();S.sayac=S.sayac||{};
  var o=S.sayac[k]||{cekim:0,teslim:0,gun:{}};
  o[tip]=(o[tip]||0)+1;
  o.gun=o.gun||{};o.gun[bugun()]=(o.gun[bugun()]||0)+1;
  o.son=new Date().toISOString().slice(0,16).replace("T"," ");
  S.sayac[k]=o;save();
}
/* ---- BULUT MALİYETİ (Cloudinary kredisi → TL) ----
   Doğrulanmış oran (07.09.2026): HD video = 250 çıktı saniyesi / kredi.
   Plus plan $99 / 225 kredi = $0,44 kredi → 48,44 TL kur ile 21,31 TL/kredi.
   AYNI adres ikinci kez istendiğinde Cloudinary tekrar ücret almaz — bu yüzden
   yalnız DAHA ÖNCE GÖRÜLMEMİŞ adresler sayılır. */
var gorulenUrl={},qrHedef="";
function tlKredi(){return +S.krediTl||21.31}
function snTl(sn){return tlKredi()*(sn/250)}
function maliyetEkle(u,sn){
  if(!u||!(+sn>0)||gorulenUrl[u]||S.deneme)return;
  gorulenUrl[u]=1;
  var k=evSlug();S.sayac=S.sayac||{};
  var o=S.sayac[k]||{cekim:0,teslim:0,gun:{}};
  o.render=(o.render||0)+1;o.sn=Math.round(((o.sn||0)+(+sn||0))*10)/10;
  S.sayac[k]=o;save();
}
function maliyetMetin(){
  var o=(S.sayac||{})[evSlug()]||{},sn=+o.sn||0,r=+o.render||0;
  if(!r)return "Bulut işlemi yok — bu etkinlikte henüz kredi harcanmadı.";
  var kr=sn/250, tl=snTl(sn);
  return r+" bulut render · "+Math.round(sn)+" sn · "+kr.toFixed(2)+" kredi · ≈"+tl.toFixed(0)+" TL"+
         (o.teslim?("  ·  teslim başına ≈"+(tl/o.teslim).toFixed(1)+" TL"):"");
}
/* ÇOK BOOTH: sayaç her telefonun kendi hafızasında tutuluyor — iki booth çalışınca
   sayılar bölünüyor. Gerçek toplam bulutta: aynı etiketle yüklenen videoların sayısı.
   Hangi telefondan geldiği fark etmez. */
var bulut={sayi:null,ilk:"",son:"",saat:null,hata:"",zaman:0};
function bulutSayim(cb){
  var t=evSlug()+"-360";
  var u="https://res.cloudinary.com/"+encodeURIComponent(S.cldName)+"/video/list/"+encodeURIComponent(t)+".json";
  fetch(u,{cache:"no-store"}).then(function(r){
    if(r.status===404){bulut={sayi:0,ilk:"",son:"",saat:{},hata:"",zaman:Date.now()};if(cb)cb(bulut);return}
    if(!r.ok)throw new Error("HTTP "+r.status);
    return r.json().then(function(j){
      var rs=(j.resources||[]).filter(function(x){return String(x.public_id||"").indexOf("/_")<0});
      var saat={},zs=[];
      rs.forEach(function(x){
        var c=x.created_at||"";if(!c)return;
        zs.push(c);
        var h=c.slice(11,13);if(h)saat[h]=(saat[h]||0)+1;
      });
      zs.sort();
      bulut={sayi:rs.length,ilk:zs[0]||"",son:zs[zs.length-1]||"",saat:saat,hata:"",zaman:Date.now()};
      if(cb)cb(bulut);
    });
  }).catch(function(e){
    bulut={sayi:null,ilk:"",son:"",saat:null,hata:(e&&e.message)||"okunamadı",zaman:Date.now()};
    if(cb)cb(bulut);
  });
}
/* AYNI ADLA İKİNCİ İŞ: etiket etkinlik adından türüyor. Ad değişmezse iki ayrı düğün
   aynı klasöre, aynı galeriye, aynı sayaca düşer — misafir öbür işin videosunu görür.
   Buluttaki EN YENİ videonun günü bugünden eskiyse ad bayattır. */
function isoGun(iso){
  try{var d=new Date(iso);if(isNaN(d))return "";
    return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}catch(e){return ""}
}
function gunYazi(iso){
  try{return new Date(iso).toLocaleDateString("tr-TR",{day:"numeric",month:"long"})}catch(e){return ""}
}
function bayatAd(){
  if(!bulut.son||!bulut.sayi)return "";
  var g=isoGun(bulut.son);
  if(!g||g>=bugun())return "";
  return "«"+(S.evt||"etkinlik")+"» adı altında zaten "+bulut.sayi+" video var, sonuncusu "+
         gunYazi(bulut.son)+". Bugün YENİ bir iş yapıyorsan etkinlik adını değiştir — "+
         "yoksa iki iş aynı galeriye düşer, misafir öbür işin videolarını görür.";
}
function sayacYaz(){
  var e=$("#sayacNot");if(!e)return;
  e.textContent=sayacMetin();
  var by=!!bayatAd();
  e.classList.toggle("uyari",by);
  e.classList.toggle("ok",!by);
}
function sayacMetin(){
  var k=evSlug(),o=(S.sayac||{})[k]||{};
  var b=(bulut.sayi!==null)?bulut.sayi:null;
  var t=[];
  if(b!==null)t.push("TÜM BOOTH'LAR: "+b+" video (buluttan sayıldı)");
  else if(bulut.hata)t.push("Bulut sayımı okunamadı ("+bulut.hata+") — aşağıdaki yalnız BU telefonun rakamı");
  t.push("Bu telefon: "+(o.cekim||0)+" çekim, "+(o.teslim||0)+" teslim · bugün "+((o.gun||{})[bugun()]||0));
  if(o.son)t.push("son: "+o.son);
  var by=bayatAd();
  if(!o.cekim&&b===null&&!by)return "Bu etkinlikte henüz çekim yok.";
  var g="«"+(S.evt||"etkinlik")+"»  ·  "+t.join("  ·  ");
  return by?("⚠ "+by+"\n"+g):g;
}
function evSlug(){
  var s=(S.evt||"etkinlik").toString().toLowerCase();
  try{s=s.normalize("NFD").replace(/[̀-ͯ]/g,"")}catch(e){}
  s=s.replace(/ı/g,"i").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  return (s||"etkinlik").slice(0,40);
}
function stem(name){
  var s=String(name||"").replace(/\.[^.]+$/,"").toLowerCase();
  try{s=s.normalize("NFD").replace(/[̀-ͯ]/g,"")}catch(e){}
  return s.replace(/ı/g,"i").replace(/[^a-z0-9_]+/g,"_").replace(/^_+|_+$/g,"").slice(0,40)||"fx";
}
/* PAKET: satış kararının tek yeri.
   editsiz  → şablon yok, ham video (bulutta hiçbir işlem, sıfır kredi)
   sablon   → şablonlu edit (hız/renk/müzik/logo), FX katmanı KAPALI
   efektli  → şablon + FX katmanı (yıldız/kalp/konfeti/sparkle) */
function paketOf(){
  var p=S.paket;
  if(p!=="editsiz"&&p!=="sablon"&&p!=="efektli"){ /* eski sürümden göç */
    p=(S.mod==="editsiz")?"editsiz":((S.fxMode==="off")?"sablon":"efektli");
    S.paket=p;save();
  }
  return p;
}
function paketAd(p){return p==="editsiz"?"Editsiz (ham video)":(p==="sablon"?"Editli · efektsiz":"Editli · efektli")}
function yildizli(t){ /* *kelime* → vurgu rengiyle */
  return String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\*([^*]+)\*/g,"<em>$1</em>");
}
function applyBrand(){
  var p=paketOf();
  try{
    var u=$("#attractUst");if(u)u.textContent=S.ust||"OBSKURA 360";
    var b=$("#attractBas");if(b)b.innerHTML=yildizli(S.bas||"Etrafında *dönen* an");
    if(/^#[0-9a-fA-F]{3,8}$/.test(S.renk||""))document.documentElement.style.setProperty("--amber",S.renk);
    else document.documentElement.style.removeProperty("--amber");
    var im=$("#markaLogo");
    if(im){
      if(S.markaLogo&&S.logoPid){im.src="https://res.cloudinary.com/"+encodeURIComponent(S.cldName)+"/image/upload/h_220,c_limit/"+S.logoPid;im.hidden=false}
      else{im.hidden=true;im.removeAttribute("src")}
    }
  }catch(e){}
  $("#attractEvt").textContent=(S.evt?S.evt:"15 saniyelik 360° video — çek, telefonuna al.")+(p!=="efektli"?(" · "+paketAd(p)):"")+(S.deneme?"  ·  DENEME MODU":"");
  var kn=$("#kvkkNot");if(kn)kn.textContent=S.kvkk||"";
}
applyBrand();
var SITE_VARSAYILAN="https://burakisik88-ctrl.github.io/booth360/";
function pageBase(){
  /* karekoda YALNIZ http(s) adres yazılır; başka şemadan açılırsa panel adresine düşer
     (iOS kamerası http olmayan adrese "kullanılabilir veri yok" der) */
  if(S.siteUrl&&/^https?:\/\//i.test(S.siteUrl))return S.siteUrl.replace(/[^\/]*$/,"");
  var h=location.href.split(/[?#]/)[0];
  if(/^https?:\/\//i.test(h))return h.replace(/[^\/]*$/,"");
  return SITE_VARSAYILAN;
}
var KADRAJ={genis916:"g916",genis916d:"g916d",genis916k:"g916k"};
function kKodu(){return KADRAJ[S.kadraj]||""}
/* BANT YAZISI: kadraj 3:4'u 9:16'ya oturtunca alt-ustte ~240px bant kalıyor.
   Etkinlik adı oraya basılıyor — misafirin indirdiği her videoda görünüyor.
   "etkinlik" modu panele yazılan etkinlik adını kullanır, ayrıca yazmaya gerek yok. */
function bantMetin(yer){
  var mod=(yer==="ust")?S.bantUstMod:S.bantAltMod;
  if(mod==="etkinlik")return String(S.evt||"").trim();
  if(mod==="ozel")return String((yer==="ust")?S.bantUstTxt:S.bantAltTxt||"").trim();
  return "";
}
/* Bant görseli varsa bant kalınlığı STANDARDA (240 px) sabitlenir —
   tasarımcıya verilen şablon 1080×240; başka kalınlıkta şerit kırpılırdı. */
function bantGorVar(){return !!(String(S.bantGorAlt||"").trim()||String(S.bantGorUst||"").trim())}
function bantParcaVar(){return !!(String(S.bantSolLogo||"").trim()||String(S.bantSagLogo||"").trim()||
  String(S.bantS1||"").trim()||String(S.bantS2||"").trim()||String(S.bantS3||"").trim())}
function bantKalinlik(){return (bantGorVar()||bantParcaVar())?240:(+S.bantYuk||0)}
function bantAlan(){
  var u=bantMetin("ust"),a=bantMetin("alt");
  var ga=String(S.bantGorAlt||"").trim(), gu=String(S.bantGorUst||"").trim();
  /* görsel yüklü olan yönde yazı basılmaz */
  if(ga)a=""; if(gu)u="";
  var ort={bh:bantKalinlik(),bp:S.bantYer||"ikisi",bb:S.bantZemin||"0D0B0A"};
  if(ga)ort.bga=ga; if(gu)ort.bgu=gu;
  /* PARÇALI İÇERİK: iki logo + 3 satır yazı (Burak, 17 Eyl) */
  var pl=String(S.bantSolLogo||"").trim(), pr=String(S.bantSagLogo||"").trim();
  var p1=String(S.bantS1||"").trim(), p2=String(S.bantS2||"").trim(), p3=String(S.bantS3||"").trim();
  if(pl){ort.bl=pl; ort.blw=+S.bantSolW||250}
  if(pr){ort.br=pr; ort.brw=+S.bantSagW||250}
  if(p1){ort.b1=p1; if(S.bantC1)ort.c1=S.bantC1}
  if(p2){ort.b2=p2; if(S.bantC2)ort.c2=S.bantC2}
  if(p3){ort.b3=p3; if(S.bantC3)ort.c3=S.bantC3}
  if(pl||pr||p1||p2||p3){
    ort.bs=+S.bantBoy||46; ort.bf=S.bantFont||"Montserrat"; ort.bc=S.bantRenk||"F3EDE4";
    return ort;
  }
  /* yazı olmasa da bant DÜZENİ kadrajı belirler — geometri her zaman gider */
  if(!u&&!a)return ort;
  ort.bu=u; ort.ba=a; ort.bc=S.bantRenk||"F3EDE4"; ort.bs=+S.bantBoy||46;
  ort.by=+S.bantY||92; ort.bf=S.bantFont||"Montserrat"; ort.bo=+S.bantKaydir||0;
  return ort;
}
/* Bant yazısı kırpan kadrajda videonun ÜSTÜNE biner — bant yok çünkü. */
function bantUyari(){
  if(!bantMetin("ust")&&!bantMetin("alt"))return "";
  if(S.kadraj==="genis916k")return "Kadraj «bant yok — kırpar» seçili: yazı bandın değil görüntünün üstüne biner.";
  if(S.kadraj==="standart"||S.kadraj==="genis")return "Bu kadrajda alt-üst bant oluşmuyor; yazı görüntünün üstüne biner.";
  return "";
}
function logoVar(){return !!(S.logoZorunlu&&S.logoPid)}
function activeTpls(){
  var a=E.TEMPLATES.filter(function(t){return S.aktif.indexOf(t.id)>=0});
  return a.length?a:E.TEMPLATES.slice();
}
function musicFor(tid){return (S.tplMusic&&S.tplMusic[tid])||S.muzikSec||""}

/* ---------- PIN ---------- */
var pinBuf="";
function PINK(){return (S.pin&&/^\d{4}$/.test(S.pin))?S.pin:"1234"}
$("#gearBtn").onclick=function(){pinBuf="";drawPin();go("pin")};
function drawPin(){
  var p=$("#pinPad");
  if(!p.childElementCount){
    ["1","2","3","4","5","6","7","8","9","","0","←"].forEach(function(k){
      var b=document.createElement("button");b.textContent=k;
      if(!k)b.style.visibility="hidden";
      b.onclick=function(){
        if(k==="←")pinBuf=pinBuf.slice(0,-1);else if(k)pinBuf+=k;
        if(pinBuf.length>4)pinBuf=pinBuf.slice(0,4);
        drawPin();
        if(pinBuf.length===4){
          if(pinBuf===PINK()){pinBuf="";drawPin();fillAdmin();go("admin")}
          else{pinBuf="";drawPin()}
        }
      };
      p.appendChild(b);
    });
  }
  var d=$("#pinDots").children;
  for(var i=0;i<4;i++)d[i].className=i<pinBuf.length?"f":"";
}

/* ---------- BULUT YÜKLEME (ortak) ---------- */
function cldUpload(file,kind,fields,onProg){
  return new Promise(function(res,rej){
    var fd=new FormData();
    fd.append("file",file);fd.append("upload_preset",S.cldPreset);
    Object.keys(fields||{}).forEach(function(k){fd.append(k,fields[k])});
    var xhr=new XMLHttpRequest();
    xhr.open("POST","https://api.cloudinary.com/v1_1/"+encodeURIComponent(S.cldName)+"/"+kind+"/upload");
    if(onProg)xhr.upload.onprogress=function(e){if(e.total)onProg(e.loaded/e.total)};
    xhr.onload=function(){
      var j=null;try{j=JSON.parse(xhr.responseText)}catch(e){}
      if(xhr.status>=200&&xhr.status<300&&j&&j.public_id)res(j);
      else rej(new Error((j&&j.error&&j.error.message)||("yükleme reddedildi ("+xhr.status+")")));
    };
    xhr.onerror=function(){rej(new Error("bağlantı hatası"))};
    xhr.send(fd);
  });
}

/* ---------- ADMIN ---------- */
function fillAdmin(){
  $("#fEvt").value=S.evt;$("#fKam").value=S.kamera||"user";$("#fPaket").value=paketOf();
  paketNot();
  $("#fOto").value=S.otoDon;$("#fWake").value=S.wake?"1":"0";$("#fKvkk").value=S.kvkk||"";
  $("#fSesli").value=S.sesli?"1":"0";$("#fPin").value=PINK();$("#fYonerge").value=S.yonerge||"";
  $("#fUst").value=S.ust||"";$("#fBas").value=S.bas||"";$("#fRenk").value=S.renk||"";markaRenkYaz();
  $("#fMarkaLogo").value=S.markaLogo?"1":"0";$("#fkZip").checked=!!S.zip;markaNot();
  $("#fkDeneme").checked=!!S.deneme;denemeNot();
  $("#fKredi").value=tlKredi();
  $("#maliyetNot").textContent=maliyetMetin();
  durumYaz();
  sayacYaz();
  bulutSayim(function(){sayacYaz()});
  $("#galeriNot").textContent="Galeri: "+galeriUrl();
  $("#camInfo").textContent=(S.lastCam?("Son çekim: "+S.lastCam):"Henüz çekim yok.")+(S.camLog?("  ·  Denenen: "+S.camLog):"");
  var fs=$("#fSure");if(!Array.prototype.some.call(fs.options,function(o){return o.value===String(S.sure)})){var op=document.createElement("option");op.value=String(S.sure);op.textContent=S.sure+" saniye";fs.appendChild(op)}
  fs.value=String(S.sure);
  $("#fCld").value=S.cldName;$("#fPreset").value=S.cldPreset;$("#fQr").value=S.qrMod;$("#fSite").value=S.siteUrl||"";
  $("#fTur").value=S.turSn;$("#fYuz").value=S.yuzSn;
  $("#fLogoPoz").value=S.logoPoz;$("#fLogoW").value=String(S.logoW);
  $("#fFx").value=S.fxMode;$("#fTol").value=S.fxTol;
  $("#fLogoZor").value=S.logoZorunlu?"1":"0";$("#fHamKart").value=(S.hamKart===0)?"0":"1";logoZorNot();
  $("#fkWarm").checked=!!S.warm;$("#fkDbl").checked=!!S.flags.dbl;$("#fkZoom").checked=!!S.flags.zoom;
  $("#fkFlash").checked=!!S.flags.flash;$("#fkNoise").checked=!!S.flags.noise;$("#fkDu").checked=!!S.flags.du;
  $("#fkRenk").checked=!!S.flags.renk;
  $("#fBantAltMod").value=S.bantAltMod||"yok";$("#fBantUstMod").value=S.bantUstMod||"yok";
  $("#fBantAltTxt").value=S.bantAltTxt||"";$("#fBantUstTxt").value=S.bantUstTxt||"";
  bantRenkYaz();$("#fBantBoy").value=String(S.bantBoy||46);
  $("#fAyna").value=S.ayna?"1":"0";
  $("#fBantYer").value=S.bantYer||"ikisi";
  $("#fBantZemin").value=S.bantZemin||"0D0B0A";
  $("#fBantYuk").value=String(S.bantYuk||170);
  bantGorYaz(); parcaYaz(); cerceveYaz();
  $("#fBantFont").value=S.bantFont||"Montserrat";
  $("#fBantKaydir").value=+S.bantKaydir||0;
  $("#fDirekt").value=S.direkt?"1":"0";
  markaRenkYaz();
  bantYaz();fxDurumYaz();
  buildTplList();buildMuzikList();logoInfo();fxInfo();
  fxProbe(function(ch){if(ch)fxInfo()});
  $("#verNote").textContent="OBSKURA 360 · "+VER+" · PIN 1234 · Videolar: booth360/"+evSlug()+" · İzleme sayfası: "+pageBase()+"v.html";
  try{$("#taniTxt").value=JSON.stringify({ver:VER,evt:S.evt,paket:paketOf(),mod:S.mod,kamera:S.kamera,kadraj:S.kadraj,sure:S.sure,muzikler:S.muzikler,muzikSec:S.muzikSec,tplMusic:S.tplMusic,fxHave:S.fxHave,fxMode:S.fxMode,logo:S.logoPid,aktif:S.aktif,tur:S.turSn,yuz:S.yuzSn,flags:S.flags,lastCam:S.lastCam,camLog:S.camLog,lastUrl:lastUrl,lastPage:lastPage,ua:navigator.userAgent})}catch(e){}
}
$("#fEvt").addEventListener("input",function(){S.evt=this.value;save();applyBrand();try{bantYaz()}catch(e){}});
$("#fSure").addEventListener("change",function(){S.sure=Math.max(5,Math.min(30,+this.value||15));save()});
$("#fKam").addEventListener("change",function(){S.kamera=this.value;save()});
function paketNot(){
  var p=paketOf(),t="";
  if(p==="editsiz")t="Misafir çekilen videoyu olduğu gibi alır. Şablon ekranı çıkmaz, karekod hemen gelir. Bulutta işlem yok — yalnız depolama/indirme.";
  else if(p==="sablon")t="Şablonlar çalışır (hız eğrisi, renk, müzik, logo) ama efekt katmanı eklenmez. Efekt videoları yüklü olsa bile kullanılmaz.";
  else t="Şablon + efekt katmanı (yıldız, kalp, konfeti, sparkle). En yüksek bulut maliyeti — efektli iş sattığında aç.";
  $("#paketNot").textContent=t;
  $("#fxGrp").style.opacity=(p==="efektli")?"1":".45";
  $("#fxKapali").textContent=(p==="efektli")?"":"Bu pakette efekt katmanı kapalı — ayarlar saklanır, kullanılmaz.";
}
$("#fPaket").addEventListener("change",function(){
  S.paket=this.value;S.mod=(this.value==="editsiz")?"editsiz":"editli"; /* eski alan uyumlu kalsın */
  save();applyBrand();paketNot();try{fxDurumYaz();bantYaz()}catch(e){}
});
$("#taniKopyala").onclick=function(){var t=$("#taniTxt");t.select();try{navigator.clipboard.writeText(t.value).then(function(){$("#taniNot").textContent="Kopyalandı — sohbete yapıştır."})}catch(e){document.execCommand("copy");$("#taniNot").textContent="Kopyalandı — sohbete yapıştır."}};
$("#fCld").addEventListener("input",function(){S.cldName=this.value.trim();save()});
$("#fPreset").addEventListener("input",function(){S.cldPreset=this.value.trim();save()});
$("#fQr").addEventListener("change",function(){S.qrMod=this.value;save()});
$("#fSite").addEventListener("input",function(){S.siteUrl=this.value.trim();save()});
$("#fOto").addEventListener("change",function(){S.otoDon=Math.max(0,Math.min(600,+this.value||0));this.value=S.otoDon;save()});
$("#fWake").addEventListener("change",function(){S.wake=this.value==="1"?1:0;save()});
$("#fKvkk").addEventListener("input",function(){S.kvkk=this.value;save();applyBrand()});
/* --- BANT YAZISI paneli --- */
/* BANT TAŞMASI: metin 940 px'e sığmazsa Cloudinary iki satıra sarıyor; iki satır
   240 px'lik banda sığmıyor, görüntünün üstüne taşıyor. Canlıda ölçüldü (16 Eyl 2026):
   "Kardiyovasküler Kongresi 2026" → 58 px'te tek satır, 70 px'te 140 px olup 12 px taşıyor.
   Montserrat bold ortalama karakter genişliği ≈ 0.55 × punto. */
function tasmaUyari(metin){
  metin=String(metin||"").trim();if(!metin)return "";
  var boy=+S.bantBoy||46;
  var sigar=Math.floor(940/(0.55*boy));
  var bandH=(S.bantYer==="yok")?9999:(bantKalinlik()||170);
  /* Satır kutusu ≈ 1.2 × punto. Tek satır banda sığmıyorsa ya da metin sarıp
     iki satır olacaksa (iki kutu) bant yetmez — ikisini de yakala. */
  var satir=1.2*boy, sarar=metin.length>sigar;
  var gerek=sarar?(2*satir):satir;
  if(gerek>bandH-8)
    return "«"+metin+"» bu punto"+(sarar?" ve uzunlukta":"")+" "+bandH+" px banda sığmaz — "+
           (sarar?"yazıyı kısalt, ":"")+"puntoyu küçült ya da bandı kalınlaştır.";
  if(metin.length<=sigar)return "";
  var adlar={36:"Küçük",46:"Orta",58:"Büyük",70:"Çok büyük"};
  var oner=[36,46,58,70].filter(function(b){return metin.length<=Math.floor(940/(0.55*b))}).pop();
  return "«"+metin+"» bu yazı boyunda banda sığmaz — iki satıra sarar ve görüntünün üstüne taşar. "+
         (oner?("Yazı boyunu «"+adlar[oner]+"» yap."):"Yazıyı kısalt.");
}
/* Yazı rengi: saha ekibi renk kodu yazmak istemiyor — isimli renkler, "özel" seçilirse kod kutusu açılır. */
var BANT_RENKLER=["F3EDE4","FFFFFF","12100E","F2A93B","D4D4D4","E5484D","2B6CB0","3FA45B","E86FA0"];
function bantRenkYaz(){
  var k=(S.bantRenk||"F3EDE4").toUpperCase(), sec=$("#fBantRenkSec"), kutu=$("#fBantRenk");
  if(!sec||!kutu)return;
  var hazir=BANT_RENKLER.indexOf(k)>=0;
  sec.value=hazir?k:"ozel";
  kutu.hidden=hazir; kutu.value=k;
}
$("#fBantRenkSec").addEventListener("change",function(){
  if(this.value==="ozel"){$("#fBantRenk").hidden=false;$("#fBantRenk").focus()}
  else{S.bantRenk=this.value;$("#fBantRenk").hidden=true;$("#fBantRenk").value=this.value;save();bantYaz()}
});
$("#fAyna").addEventListener("change",function(){S.ayna=this.value==="1"?1:0;save()});
/* Marka vurgu rengi de palet — kod yazmak zorunda kalınmasın (Burak, 16 Eyl). */
var MARKA_RENKLER=["","#F2A93B","#D4D4D4","#F3EDE4","#E5484D","#2B6CB0","#3FA45B","#E86FA0","#9B6BDF"];
function markaRenkYaz(){
  var sec=$("#fRenkSec"),kutu=$("#fRenk");if(!sec||!kutu)return;
  var k=String(S.renk||"");
  var hazir=MARKA_RENKLER.indexOf(k)>=0;
  sec.value=hazir?k:"ozel"; kutu.hidden=hazir; kutu.value=k;
}
$("#fRenkSec").addEventListener("change",function(){
  if(this.value==="ozel"){$("#fRenk").hidden=false;$("#fRenk").focus();return}
  S.renk=this.value;$("#fRenk").hidden=true;$("#fRenk").value=this.value;save();applyBrand();markaNot();
});
$("#fBantYer").addEventListener("change",function(){S.bantYer=this.value;save();bantYaz()});
$("#fBantZemin").addEventListener("change",function(){S.bantZemin=this.value;save();bantYaz()});
$("#fBantYuk").addEventListener("change",function(){S.bantYuk=+this.value||170;save();bantYaz();bantGorYaz()});
$("#fBantFont").addEventListener("change",function(){S.bantFont=this.value;save();bantYaz()});
$("#fBantKaydir").addEventListener("change",function(){
  S.bantKaydir=Math.max(-40,Math.min(40,+this.value||0));this.value=S.bantKaydir;save();bantYaz()});
$("#fDirekt").addEventListener("change",function(){S.direkt=this.value==="1"?1:0;save();try{otherGoster()}catch(e){}});
/* CANLI ÖNİZLEME: iki ayrı renk ayarı olduğu için "renk değişmiyor" karışıklığı çıktı
   (Burak, 17 Eyl). Panelde bandın nasıl görüneceği gösterilirse tartışma bitiyor.
   Yazı tipi Google Fonts'tan yalnız SEÇİLEN font için, istendiğinde yükleniyor. */
var FONT_YUKLU={};
function fontYukle(ad){
  if(!ad||FONT_YUKLU[ad])return;FONT_YUKLU[ad]=1;
  try{
    var l=document.createElement("link");l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family="+encodeURIComponent(ad).replace(/%20/g,"+")+":wght@400;700&display=swap";
    document.head.appendChild(l);
  }catch(e){}
}
function onizleYaz(){
  var k=$("#bantOnizle");if(!k)return;
  var yer=S.bantYer||"ikisi", yuk=(yer==="yok")?0:(bantKalinlik()||170);
  var ustEl=k.querySelector(".bo-ust"), altEl=k.querySelector(".bo-alt");
  var ustSp=ustEl.querySelector("span"), altSp=altEl.querySelector("span");
  var zemin=S.bantZemin||"0D0B0A";
  var zeminCss=(zemin==="blur")?"linear-gradient(140deg,#5a44b8,#8a63d6)":("#"+String(zemin).replace(/^#/,""));
  /* 1920 px'lik gerçek tuvalin oranını 150 px genişlikteki kutuya indir */
  var oran=k.clientHeight?(k.clientHeight/1920):(266/1920);
  var pxUst=(yer==="ikisi"||yer==="ust")?Math.round(yuk*oran):0;
  var pxAlt=(yer==="ikisi"||yer==="alt")?Math.round(yuk*oran):0;
  ustEl.style.flexBasis=pxUst+"px"; altEl.style.flexBasis=pxAlt+"px";
  ustEl.style.background=pxUst?zeminCss:"transparent";
  altEl.style.background=pxAlt?zeminCss:"transparent";
  var font=S.bantFont||"Montserrat"; fontYukle(font);
  var renk="#"+String(S.bantRenk||"F3EDE4").replace(/^#/,"");
  var punto=Math.max(5,Math.round((+S.bantBoy||46)*oran));
  /* PARÇALI önizleme: sol logo | 3 satır | sağ logo */
  var parcaVar=bantParcaVar();
  [[ustEl,"ust"],[altEl,"alt"]].forEach(function(x){
    var kut=x[0].querySelector(".bo-parca"); if(!kut)return;
    var goster=parcaVar&&((yer==="ikisi")||(yer===x[1]));
    if(!goster){kut.style.display="none";kut.innerHTML="";return}
    kut.style.display="flex"; kut.innerHTML="";
    var solPid=String(S.bantSolLogo||"").trim(), sagPid=String(S.bantSagLogo||"").trim();
    if(solPid){var a=document.createElement("img");a.src=bantGorUrl(solPid);kut.appendChild(a)}
    var b=document.createElement("b"); 
    var punto=Math.max(3,Math.round((+S.bantBoy||46)*oran));
    b.style.cssText="font-family:'"+(S.bantFont||"Montserrat")+"',sans-serif;font-size:"+punto+"px";
    ["1","2","3"].forEach(function(i){
      var t=String(S["bantS"+i]||"").trim(); if(!t)return;
      var d=document.createElement("i");
      d.style.cssText="font-style:normal;color:#"+String(S["bantC"+i]||S.bantRenk||"F3EDE4").replace(/^#/,"");
      d.textContent=t; b.appendChild(d);
    });
    kut.appendChild(b);
    if(sagPid){var c=document.createElement("img");c.src=bantGorUrl(sagPid);kut.appendChild(c)}
  });
  /* bant görseli yüklüyse önizlemede şeridi göster */
  [[ustEl,S.bantGorUst],[altEl,S.bantGorAlt]].forEach(function(x){
    var im=x[0].querySelector(".bo-img"),pid=String(x[1]||"").trim();
    if(!im)return;
    if(pid){im.src=bantGorUrl(pid);im.style.display="block"}else{im.removeAttribute("src");im.style.display="none"}
  });
  [[ustSp,((String(S.bantGorUst||"").trim()||parcaVar)?"":bantMetin("ust")),"ust"],
   [altSp,((String(S.bantGorAlt||"").trim()||parcaVar)?"":bantMetin("alt")),"alt"]].forEach(function(x){
    var el=x[0],mt=x[1],yon=x[2];
    var gorunur=(yer==="ikisi")||(yer===yon)||(yer==="yok");
    el.textContent=(gorunur&&mt)?mt:"";
    el.style.cssText+=";font-family:'"+font+"',sans-serif;color:"+renk+";font-size:"+punto+"px";
  });
  /* bantsız: yazı görüntünün üstünde durur */
  if(yer==="yok"){
    ustEl.style.flexBasis="22px";altEl.style.flexBasis="22px";
    ustEl.style.background="transparent";altEl.style.background="transparent";
    ustEl.style.marginBottom="-22px";altEl.style.marginTop="-22px";
    ustEl.style.position="relative";altEl.style.position="relative";ustEl.style.zIndex=2;altEl.style.zIndex=2;
  }else{ustEl.style.marginBottom="";altEl.style.marginTop=""}
}
function bantYaz(){
  var a=$("#fBantAltTxtRow"),u=$("#fBantUstTxtRow");
  if(a)a.hidden=(S.bantAltMod!=="ozel");
  if(u)u.hidden=(S.bantUstMod!=="ozel");
  var n=$("#bantNot");if(!n)return;
  var alt=bantMetin("alt"),ust=bantMetin("ust");
  var t=[];
  if(ust)t.push("Üst bant: «"+ust+"»");
  if(alt)t.push("Alt bant: «"+alt+"»");
  var yer=S.bantYer||"ikisi";
  if(yer==="yok")t.push("Bantsız (tam ekran) — yazı görüntünün üstüne biner");
  else t.push("Düzen: "+({ikisi:"alt + üst",alt:"sadece alt",ust:"sadece üst"}[yer])+" · "+(+S.bantYuk||170)+" px");
  if(yer==="alt"&&ust)t.push("⚠ Düzen «sadece alt» — ÜST yazı videoda çıkmaz.");
  if(yer==="ust"&&alt)t.push("⚠ Düzen «sadece üst» — ALT yazı videoda çıkmaz.");
  if(String(S.cerceve||"").trim())t.push("⚠ TAM EKRAN ÇERÇEVE açık — video tam ekran basılır; bu moddaki hiçbir bant yazısı/görseli ve köşe logosu videoya GİRMEZ.");
  if(bantParcaVar())t.push("Bant içeriği: iki logo + satır yazı (düz bant yazısının yerine geçer)");
  if(String(S.bantGorAlt||"").trim())t.push("ALT bant: tasarım görseli (yazı yerine görsel basılır)");
  if(String(S.bantGorUst||"").trim())t.push("ÜST bant: tasarım görseli");
  if(bantGorVar()&&(+S.bantYuk||170)!==240)t.push("⚠ Bant görseli 1080×240 standardında — kalınlık videoda 240 px olarak basılır, buradaki seçim yok sayılır.");
  if(!bantMetin("alt")&&!bantMetin("ust")&&!bantGorVar()&&!bantParcaVar())t.push("Bant yazısı kapalı — videoda yazı çıkmaz.");
  var uy=bantUyari();if(uy)t.push("⚠ "+uy);
  var ts=tasmaUyari(alt)||tasmaUyari(ust);if(ts)t.push("⚠ "+ts);
  if((ust||alt)&&S.paket==="editsiz")t.push("Not: şablonsuz teslimde bant yazısı bulut işlemi gerektirir — misafir başına ≈0,1 TL. Yazı kapalıyken ham video hiç işlenmez.");
  n.textContent=t.join("  ·  ");
  n.classList.toggle("err",!!(uy||ts));
  try{onizleYaz()}catch(e){}
}
function fxDurumYaz(){
  var n=$("#fxDurum");if(!n)return;
  var f=S.flags||{},ad={dbl:"¼× ağır çekim",zoom:"zoom",flash:"flaş",noise:"gren",renk:"renk filtresi"};
  var acik=Object.keys(ad).filter(function(k){return f[k]});
  var fxKat=(S.paket==="efektli"&&S.fxMode!=="off");
  if(fxKat)acik.push("FX katmanı");
  n.textContent=acik.length?("Açık: "+acik.join(", ")):"TÜM EFEKTLER KAPALI — şablon yalnız hız/kesim uygular, renge dokunmaz.";
  n.classList.toggle("ok",!acik.length);
}
["fBantAltMod","fBantUstMod","fBantAltTxt","fBantUstTxt","fBantRenk","fBantBoy"].forEach(function(id){
  var e=$("#"+id);if(!e)return;
  e.addEventListener(e.tagName==="SELECT"?"change":"input",function(){
    var m={fBantAltMod:"bantAltMod",fBantUstMod:"bantUstMod",fBantAltTxt:"bantAltTxt",
           fBantUstTxt:"bantUstTxt",fBantRenk:"bantRenk",fBantBoy:"bantBoy"};
    var k=m[id];S[k]=(k==="bantBoy")?(+this.value||46):this.value;
    if(k==="bantRenk")S[k]=String(this.value||"").replace(/^#/,"").replace(/[^0-9A-Fa-f]/g,"")||"F3EDE4";
    save();bantYaz();if(k==="bantRenk")try{var sc=$("#fBantRenkSec");sc.value=BANT_RENKLER.indexOf(S.bantRenk.toUpperCase())>=0?S.bantRenk.toUpperCase():"ozel"}catch(e){}
  });
});
$("#fxHepKapat").onclick=function(){
  ["dbl","zoom","flash","noise","renk"].forEach(function(k){S.flags[k]=0});
  S.paket="sablon";S.fxMode="off";save();
  ["fkDbl","fkZoom","fkFlash","fkNoise","fkRenk"].forEach(function(i){var e=$("#"+i);if(e)e.checked=false});
  var fp=$("#fPaket");if(fp)fp.value="sablon";
  var ff=$("#fFx");if(ff)ff.value="off";
  fxDurumYaz();bantYaz();try{paketNot()}catch(e){}
};
$("#fxHepAc").onclick=function(){
  ["dbl","zoom","flash","renk"].forEach(function(k){S.flags[k]=1});S.flags.noise=0;save();
  ["fkDbl","fkZoom","fkFlash","fkRenk"].forEach(function(i){var e=$("#"+i);if(e)e.checked=true});
  var e=$("#fkNoise");if(e)e.checked=false;
  fxDurumYaz();
};
function raporUrl(){return pageBase()+"r.html#c="+encodeURIComponent(S.cldName)+"&t="+encodeURIComponent(evSlug()+"-360")+"&e="+encodeURIComponent(S.evt||"Etkinlik")+"&g="+encodeURIComponent(galeriUrl())}
function galeriUrl(){return pageBase()+"g.html#c="+encodeURIComponent(S.cldName)+"&t="+encodeURIComponent(evSlug()+"-360")+"&e="+encodeURIComponent(S.evt||"Etkinlik")+(S.zip?"&z=1":"")}
$("#galeriAc").onclick=function(){window.open(galeriUrl(),"_blank")};
$("#galeriKopya").onclick=function(){var b=$("#galeriKopya");try{navigator.clipboard.writeText(galeriUrl()).then(function(){b.textContent="Kopyalandı"})}catch(e){}
  setTimeout(function(){b.textContent="Galeri bağlantısını kopyala"},2500)};
$("#sayacSifirla").onclick=function(){if(S.sayac)delete S.sayac[evSlug()];save();sayacYaz();$("#maliyetNot").textContent=maliyetMetin()};
$("#raporAc").onclick=function(){window.open(raporUrl(),"_blank")};
$("#raporKopya").onclick=function(){var b=$("#raporKopya");try{navigator.clipboard.writeText(raporUrl()).then(function(){b.textContent="Kopyalandı"})}catch(e){}
  setTimeout(function(){b.textContent="Rapor bağlantısını kopyala"},2500)};
$("#sayacYenile").onclick=function(){$("#sayacNot").textContent="Buluttan sayılıyor…";bulutSayim(function(){sayacYaz()})};
$("#fSesli").addEventListener("change",function(){S.sesli=this.value==="1"?1:0;save();if(S.sesli)bip(880,120)});
$("#fPin").addEventListener("input",function(){var v=this.value.replace(/\D/g,"").slice(0,4);this.value=v;if(v.length===4){S.pin=v;save()}});
$("#fYonerge").addEventListener("input",function(){S.yonerge=this.value;save()});
function markaNot(){
  var n=$("#markaLogo Not")||$("#markaNot");if(!n)return;
  var t=[];
  if(S.markaLogo&&!S.logoPid)t.push("Logo yüklü değil — önce Logo bölümünden yükle.");
  if(S.renk&&!/^#[0-9a-fA-F]{3,8}$/.test(S.renk))t.push("Renk kodu geçersiz, # ile başlamalı (örn. #C8102E).");
  n.className="note"+(t.length?" err":"");
  n.textContent=t.length?t.join(" "):"Misafirin gördüğü ilk ekran. Kurumsal işte müşterinin logosunu ve rengini koy — videoya basılan logodan ayrı bir şey.";
}
$("#fUst").addEventListener("input",function(){S.ust=this.value;save();applyBrand()});
$("#fBas").addEventListener("input",function(){S.bas=this.value;save();applyBrand()});
$("#fRenk").addEventListener("input",function(){S.renk=this.value.trim();save();applyBrand();markaNot()});
$("#fMarkaLogo").addEventListener("change",function(){S.markaLogo=this.value==="1"?1:0;save();applyBrand();markaNot()});
$("#fkZip").addEventListener("change",function(){S.zip=this.checked?1:0;save();$("#galeriNot").textContent="Galeri: "+galeriUrl()});
function denemeNot(){$("#denemeNot").textContent=S.deneme
  ?"AÇIK — çekimler booth360/_deneme klasörüne gider, sayaç ve maliyet artmaz, misafir galerisine düşmez. Etkinlik başlarken KAPAT."
  :"Kapalı — çekimler etkinlik klasörüne ve galerisine gidiyor."}
$("#fkDeneme").addEventListener("change",function(){S.deneme=this.checked?1:0;save();denemeNot();applyBrand()});
$("#fKredi").addEventListener("change",function(){S.krediTl=Math.max(1,Math.min(500,+this.value||21.31));this.value=S.krediTl;save();$("#maliyetNot").textContent=maliyetMetin()});
$("#maliyetSifirla").onclick=function(){var k=evSlug();if(S.sayac&&S.sayac[k]){S.sayac[k].render=0;S.sayac[k].sn=0;save()}gorulenUrl={};$("#maliyetNot").textContent=maliyetMetin()};
/* --- SAHA DURUMU: batarya + internet (telefon %5'te kalmasın, wifi gittiğini gör) --- */
function durumYaz(){
  var net=navigator.onLine?"İnternet: VAR":"İNTERNET YOK";
  var el=$("#durumNot");if(!el)return;
  el.className="note"+(navigator.onLine?" ok":" err");
  el.textContent=net;
  try{
    if(navigator.getBattery)navigator.getBattery().then(function(b){
      var y=Math.round(b.level*100);
      el.className="note"+((navigator.onLine&&y>20)?" ok":" err");
      el.textContent=net+"  ·  Batarya: %"+y+(b.charging?" (şarjda)":"")+(y<=20&&!b.charging?"  ← ŞARJA TAK":"");
    });
  }catch(e){}
}
window.addEventListener("online",durumYaz);window.addEventListener("offline",durumYaz);
/* --- AYAR YEDEĞİ --- */
function yedekNot(t,err){var n=$("#yedekNot");n.className="note"+(err?" err":" ok");n.textContent=t;setTimeout(function(){if(n.textContent===t){n.className="note";n.textContent=""}},6000)}
function kopyala(t,ok){try{navigator.clipboard.writeText(t).then(function(){yedekNot(ok)},function(){yedekNot("Kopyalanamadı — 'Göster / yapıştır' ile elle al.",1)})}catch(e){yedekNot("Kopyalanamadı — 'Göster / yapıştır' ile elle al.",1)}}
$("#testAc").onclick=function(){window.open(pageBase()+"t.html","_blank")};
$("#yedekBag").onclick=function(){var b=ayarBag();if(!b){yedekNot("Bağlantı üretilemedi.",1);return}$("#yedekTxt").hidden=false;$("#yedekTxt").value=b;kopyala(b,"Bağlantı kopyalandı — Notlar'a yapıştır ve yer imine ekle. Hafıza silinirse bu bağlantıyı aç, ayarlar geri gelir.")};
$("#yedekKopya").onclick=function(){var t=ayarKod();$("#yedekTxt").hidden=false;$("#yedekTxt").value=t;kopyala(t,"Ayar metni kopyalandı — Notlar'a yapıştırıp sakla.")};
$("#yedekGoster").onclick=function(){var t=$("#yedekTxt");t.hidden=!t.hidden;$("#yedekYukleRow").hidden=t.hidden;if(!t.hidden&&!t.value)t.value=ayarKod()};
$("#yedekYukle").onclick=function(){
  var e=ayarUygula($("#yedekTxt").value);
  if(e){yedekNot(e,1);return}
  yedekNot("Ayarlar yüklendi.");fillAdmin();applyBrand();
};
$("#fTur").addEventListener("change",function(){S.turSn=Math.max(2,Math.min(60,+this.value||10));this.value=S.turSn;save()});
$("#fYuz").addEventListener("change",function(){S.yuzSn=Math.max(0,Math.min(60,+this.value||0));this.value=S.yuzSn;save()});
$("#fLogoPoz").addEventListener("change",function(){S.logoPoz=this.value;save()});
function logoZorNot(){
  var n=$("#logoZorNot");if(!n)return;
  if(!S.logoPid){n.className="note err";n.textContent="Logo yüklü değil — zorunlu seçsen de basılamaz.";return}
  n.className="note";
  n.textContent=S.logoZorunlu
    ? "Şablonsuz videoya da logo basılır. Bu, o videoyu bulut işleminden geçirir: ≈"+snTl(S.sure).toFixed(2)+" TL/misafir. Müşteri \u201cherkesin videosunda logo olsun\u201d diyorsa bunu seç."
    : "Şablonsuz seçen misafir videoyu logosuz ve bulut maliyeti olmadan alır (0 TL, anında).";
}
$("#fLogoZor").addEventListener("change",function(){S.logoZorunlu=this.value==="1"?1:0;save();logoZorNot()});
$("#fHamKart").addEventListener("change",function(){S.hamKart=this.value==="1"?1:0;save()});
$("#fLogoW").addEventListener("change",function(){S.logoW=this.value;save()});
$("#fFx").addEventListener("change",function(){S.fxMode=this.value;save();try{fxDurumYaz()}catch(e){}});
$("#fTol").addEventListener("change",function(){S.fxTol=Math.max(0,Math.min(100,+this.value||25));this.value=S.fxTol;save()});
[["fkWarm","warm"],["fkDbl","dbl"],["fkZoom","zoom"],["fkFlash","flash"],["fkNoise","noise"],["fkRenk","renk"],["fkDu","du"]].forEach(function(p){
  $("#"+p[0]).addEventListener("change",function(){
    if(p[1]==="warm")S.warm=this.checked?1:0;else S.flags[p[1]]=this.checked?1:0;save();
    try{fxDurumYaz();bantYaz()}catch(e){}
  });
});
function buildTplList(){
  var w=$("#tplList");w.innerHTML="";
  E.TEMPLATES.forEach(function(t){
    var r=document.createElement("div");r.className="mrow";
    var ck=document.createElement("input");ck.type="checkbox";ck.style.cssText="width:22px;height:22px;accent-color:var(--amber)";
    ck.checked=S.aktifKuruldu?(S.aktif.indexOf(t.id)>=0):(S.aktif.length?S.aktif.indexOf(t.id)>=0:true);
    ck.onchange=function(){
      var a=activeTpls().map(function(x){return x.id});
      if(ck.checked){if(a.indexOf(t.id)<0)a.push(t.id)}else a=a.filter(function(x){return x!==t.id});
      S.aktif=E.TEMPLATES.map(function(x){return x.id}).filter(function(id){return a.indexOf(id)>=0});
      S.aktifKuruldu=1;
      /* hepsi kaldırılabilir — şablonsuz çalışmak meşru bir mod (Burak, 16 Eyl) */
      save();buildTplList();
    };
    var nm=document.createElement("div");nm.className="nm";nm.textContent=t.e+" "+t.n+(t.fx?" · FX: "+t.fx:"");
    var sel=document.createElement("select");
    var o0=document.createElement("option");o0.value="";o0.textContent="🎵 genel";sel.appendChild(o0);
    S.muzikler.forEach(function(m){var o=document.createElement("option");o.value=m.pid;o.textContent=m.n;sel.appendChild(o)});
    sel.value=(S.tplMusic[t.id]&&S.muzikler.some(function(m){return m.pid===S.tplMusic[t.id]}))?S.tplMusic[t.id]:"";
    sel.onchange=function(){if(sel.value)S.tplMusic[t.id]=sel.value;else delete S.tplMusic[t.id];save()};
    r.appendChild(ck);r.appendChild(nm);r.appendChild(sel);w.appendChild(r);
  });
}
/* müzik */
$("#muzikBtn").onclick=function(){$("#muzikFile").click()};
$("#muzikFile").addEventListener("change",function(){
  var f=this.files&&this.files[0];this.value="";if(!f)return;
  var w=$("#muzikList");
  var st=document.createElement("div");st.className="note";st.textContent="Müzik yükleniyor…";w.appendChild(st);
  cldUpload(f,"video",{folder:"booth360/_muzik"}).then(function(j){
    S.muzikler.push({n:f.name.replace(/\.[^.]+$/,""),pid:j.public_id});
    if(!S.muzikSec)S.muzikSec=j.public_id;
    save();buildMuzikList();buildTplList();
  }).catch(function(e){st.textContent="Müzik yüklenemedi: "+((e&&e.message)||"hata");st.className="note err";setTimeout(function(){if(st.parentNode)st.parentNode.removeChild(st)},6000)});
});
function buildMuzikList(){
  var w=$("#muzikList");w.innerHTML="";
  if(!S.muzikler.length){var d=document.createElement("div");d.className="note";d.textContent="Henüz müzik yok.";w.appendChild(d);return}
  S.muzikler.forEach(function(m){
    var r=document.createElement("div");r.className="mrow";
    var nm=document.createElement("div");nm.className="nm";nm.textContent=(S.muzikSec===m.pid?"🎵 ":"")+m.n;
    var sec=document.createElement("button");sec.className="btn ghost mini";sec.textContent=S.muzikSec===m.pid?"Genel (seçili)":"Genel yap";
    sec.onclick=function(){S.muzikSec=m.pid;save();buildMuzikList()};
    var sil=document.createElement("button");sil.className="btn ghost mini";sil.textContent="Sil";
    sil.onclick=function(){S.muzikler=S.muzikler.filter(function(x){return x.pid!==m.pid});if(S.muzikSec===m.pid)S.muzikSec=S.muzikler.length?S.muzikler[0].pid:"";
      Object.keys(S.tplMusic).forEach(function(k){if(S.tplMusic[k]===m.pid)delete S.tplMusic[k]});save();buildMuzikList();buildTplList()};
    var tst=document.createElement("button");tst.className="btn ghost mini";tst.textContent="▶ Test";
    tst.onclick=function(){ /* 1) parça buluttan çalıyor mu 2) sesli test klibi (sparkle FX + bu müzik) hazırlanıyor mu */
      var st=document.createElement("div");st.className="note";st.textContent="Parça çalınıyor… (ses açık mı?)";r.appendChild(st);
      var a=new Audio("https://res.cloudinary.com/"+encodeURIComponent(S.cldName)+"/video/upload/"+m.pid+".mp3");a.play().catch(function(e){st.textContent="Parça çalınamadı: "+(e&&e.message||"hata")});
      var tu="https://res.cloudinary.com/"+encodeURIComponent(S.cldName)+"/video/upload/so_0,du_3/l_audio:"+m.pid.replace(/\//g,":")+",du_3.5/fl_layer_apply/"+S.fxPath+"/sparkle.mp4";
      fetch(tu,{method:"HEAD",cache:"no-store"}).then(function(x){st.textContent+=" · Bulut ses katmanı testi: HTTP "+x.status+(x.status===200?" (tamam)":" (HATA)")}).catch(function(){st.textContent+=" · Bulut testi: bağlantı yok"});
      setTimeout(function(){try{a.pause()}catch(e){}},6000);
    };
    r.appendChild(nm);r.appendChild(sec);r.appendChild(tst);r.appendChild(sil);w.appendChild(r);
  });
}
/* ---------- BANT İÇERİĞİ: iki logo + 3 satır yazı ----------
   Burak: "iki logoyu ayrı ayrı yükleyelim, yazı üç satır olsun ki
           iki logonun arasına girebilsin." (17 Eyl 2026) */
function parcaRenkDoldur(){
  ["fBc1","fBc2","fBc3"].forEach(function(id){
    var sec=$("#"+id); if(!sec||sec.childElementCount)return;
    var o=document.createElement("option");
    o.value=""; o.textContent="Bant yazısı rengi"; sec.appendChild(o);
    var ad={F3EDE4:"Beyaz (sıcak)",FFFFFF:"Saf beyaz","12100E":"Siyah",F2A93B:"Altın",
            D4D4D4:"Gümüş",E5484D:"Kırmızı","2B6CB0":"Mavi","3FA45B":"Yeşil",E86FA0:"Pembe"};
    BANT_RENKLER.forEach(function(k){
      var e=document.createElement("option"); e.value=k; e.textContent=ad[k]||k; sec.appendChild(e);
    });
  });
}
function parcaYaz(){
  parcaRenkDoldur();
  [["bl","bantSolLogo","SOL"],["br","bantSagLogo","SAĞ"]].forEach(function(x){
    var n=$("#"+x[0]+"Info"), im=$("#"+x[0]+"Onz"), pid=String(S[x[1]]||"").trim();
    if(!n)return;
    n.className="note"+(pid?" ok":"");
    n.textContent=pid?(x[2]+" logo yüklü."):(x[2]+" logo yok.");
    if(im){ if(pid){im.src=bantGorUrl(pid);im.hidden=false} else {im.removeAttribute("src");im.hidden=true} }
  });
  var v=$("#fBlW"); if(v)v.value=String(S.bantSolW||250);
  var v2=$("#fBrW"); if(v2)v2.value=String(S.bantSagW||250);
  ["1","2","3"].forEach(function(i){
    var t=$("#fBs"+i), c=$("#fBc"+i);
    if(t)t.value=S["bantS"+i]||"";
    if(c)c.value=S["bantC"+i]||"";
  });
  var n=$("#parcaNot"); if(!n)return;
  if(!bantParcaVar()){ n.className="note"; n.textContent="Parçalı içerik kapalı. Bir logo yükler ya da bir satır yazarsan devreye girer ve bant kalınlığı 240 px olur."; return; }
  var sat=["1","2","3"].map(function(i){return String(S["bantS"+i]||"").trim()}).filter(Boolean);
  var t=[];
  t.push("Etkin: "+(S.bantSolLogo?"sol logo":"")+(S.bantSolLogo&&S.bantSagLogo?" + ":"")+(S.bantSagLogo?"sağ logo":"")+
         (sat.length?((S.bantSolLogo||S.bantSagLogo?" + ":"")+sat.length+" satır yazı"):""));
  /* satır sayısı + punto banda sığıyor mu */
  var H=240, boy=+S.bantBoy||46, sh=Math.round(1.3*boy);
  if(sat.length*sh>H-10){
    var yeni=Math.max(12,Math.floor((H-10)/(1.3*sat.length)));
    t.push("⚠ "+sat.length+" satır "+boy+" puntoyla 240 px banda sığmıyor — program puntoyu "+yeni+"'ye düşürecek. Yazı boyunu küçültmen daha temiz durur.");
  }
  /* yazı alanı genişliği yetiyor mu */
  var lw=S.bantSolLogo?(+S.bantSolW||250):0, rw=S.bantSagLogo?(+S.bantSagW||250):0;
  var gen=Math.max(160,(1080-24-(rw?rw+18:0))-(24+(lw?lw+18:0)));
  var sigar=Math.floor(gen/(0.55*boy));
  var uzun=sat.filter(function(x){return x.length>sigar});
  if(uzun.length)t.push("⚠ «"+uzun[0]+"» yazı alanına ("+gen+" px) sığmaz, alt satıra sarar ve hizayı bozar — kısalt ya da logoları daralt.");
  n.className="note"+(t.length>1?" err":" ok");
  n.textContent=t.join("  ·  ");
}
function parcaLogoYukle(dosya,anahtar,notId){
  var n=$("#"+notId); n.className="note"; n.textContent="Yükleniyor…";
  return cldUpload(dosya,"image",{folder:"booth360/_bant"}).then(function(j){
    S[anahtar]=j.public_id;
    if((S.bantYer||"ikisi")==="yok")S.bantYer="alt";
    S.bantYuk=240;
    save(); fillAdmin(); parcaYaz(); bantYaz();
  }).catch(function(e){
    n.className="note err"; n.textContent="Yüklenemedi: "+((e&&e.message)||"hata");
  });
}
[["bl","bantSolLogo"],["br","bantSagLogo"]].forEach(function(x){
  var k=x[0],anahtar=x[1];
  $("#"+k+"Btn").onclick=function(){$("#"+k+"File").click()};
  $("#"+k+"File").addEventListener("change",function(){
    var f=this.files&&this.files[0];this.value="";if(!f)return;
    parcaLogoYukle(f,anahtar,k+"Info");
  });
  $("#"+k+"Del").onclick=function(){S[anahtar]="";save();parcaYaz();bantYaz()};
});
$("#fBlW").addEventListener("change",function(){S.bantSolW=+this.value||250;save();parcaYaz();bantYaz()});
$("#fBrW").addEventListener("change",function(){S.bantSagW=+this.value||250;save();parcaYaz();bantYaz()});
["1","2","3"].forEach(function(i){
  $("#fBs"+i).addEventListener("input",function(){
    S["bantS"+i]=this.value;
    if(this.value.trim()){ if((S.bantYer||"ikisi")==="yok")S.bantYer="alt"; S.bantYuk=240; }
    save();parcaYaz();bantYaz();
  });
  $("#fBc"+i).addEventListener("change",function(){S["bantC"+i]=this.value;save();parcaYaz();bantYaz()});
});
/* ---------- BANT GÖRSELİ ----------
   Tasarımcı 1080×240 şerit verir; şerit bandın tamamını kaplar.
   Ölçü tutmuyorsa yüklemeyi engellemiyoruz ama net uyarıyoruz —
   sahada gece yarısı "yükleyemedim" demesin, ne olacağını bilsin. */
function bantGorUrl(pid){
  return "https://res.cloudinary.com/"+encodeURIComponent(S.cldName)+"/image/upload/w_540,c_limit/"+pid;
}
function bantGorYaz(){
  [["bga","bantGorAlt","ALT"],["bgu","bantGorUst","ÜST"]].forEach(function(x){
    var n=$("#"+x[0]+"Info"), im=$("#"+x[0]+"Onz"), pid=String(S[x[1]]||"").trim();
    if(!n)return;
    n.className="note"+(pid?" ok":"");
    n.textContent=pid?(x[2]+" bant görseli yüklü — bu bantta yazı yerine tasarım basılır.")
                     :(x[2]+" bant görseli yok.");
    if(im){ if(pid){im.src=bantGorUrl(pid);im.hidden=false} else {im.removeAttribute("src");im.hidden=true} }
  });
}
function bantGorYukle(dosya,anahtar,notId){
  var n=$("#"+notId);
  n.className="note"; n.textContent="Ölçü kontrol ediliyor…";
  return new Promise(function(ok){
    var im=new Image(), u=URL.createObjectURL(dosya);
    im.onload=function(){URL.revokeObjectURL(u);ok([im.naturalWidth,im.naturalHeight])};
    im.onerror=function(){URL.revokeObjectURL(u);ok([0,0])};
    im.src=u;
  }).then(function(wh){
    var w=wh[0],h=wh[1],uy="";
    if(w&&h){
      if(w!==1080||h!==240){
        var o=(w/h).toFixed(2);
        uy=(Math.abs(w/h-4.5)<0.15)
          ? "Ölçü "+w+"×"+h+" — standart 1080×240 değil ama oran tutuyor, ölçeklenerek basılır. "
          : "⚠ Ölçü "+w+"×"+h+" (oran "+o+"). Standart 1080×240 (oran 4,50). Bant, şeridi doldurmak için kenarlardan kırpacak. ";
      }
    }
    n.textContent=uy+"Yükleniyor…";
    return cldUpload(dosya,"image",{folder:"booth360/_bant"}).then(function(j){
      S[anahtar]=j.public_id; save(); bantGorYaz(); bantYaz();
      if(uy){var nn=$("#"+notId);nn.className="note err";nn.textContent=uy+"Yüklendi: "+j.public_id}
    });
  }).catch(function(e){
    n.className="note err"; n.textContent="Yüklenemedi: "+((e&&e.message)||"hata");
  });
}
[["bga","bantGorAlt"],["bgu","bantGorUst"]].forEach(function(x){
  var k=x[0],anahtar=x[1];
  $("#"+k+"Btn").onclick=function(){$("#"+k+"File").click()};
  $("#"+k+"File").addEventListener("change",function(){
    var f=this.files&&this.files[0];this.value="";if(!f)return;
    bantGorYukle(f,anahtar,k+"Info");
  });
  $("#"+k+"Del").onclick=function(){S[anahtar]="";save();bantGorYaz();bantYaz()};
});
/* ---------- TAM EKRAN ÇERÇEVE ----------
   1080×1920 PNG, ortası SAYDAM. Video tam ekran kalır, çerçeve üstüne biner;
   misafir saydam pencereden görünür. Çerçeve açıkken bant yazısı ve köşe logosu
   basılmaz — ikisi de çerçevenin altında kalırdı.
   Saydamlık PANELDE ölçülür: ortası kapalı bir dosya sahada videoyu tamamen
   karartır, bunu gece yarısı değil burada söylemek lazım. */
function cerceveUrl(pid){
  return "https://res.cloudinary.com/"+encodeURIComponent(S.cldName)+"/image/upload/w_360,c_limit/"+pid;
}
function cerceveYaz(){
  var n=$("#cerInfo"), im=$("#cerOnz"), pid=String(S.cerceve||"").trim();
  if(n){
    n.className="note"+(pid?" ok":"");
    n.textContent=pid?("Çerçeve yüklü — video tam ekran basılır, bant yazısı ve köşe logosu bu modda VİDEOYA GİRMEZ.")
                     :("Çerçeve yok. 1080×1920, ortası saydam PNG yükleyebilirsin.");
  }
  if(im){ if(pid){im.src=cerceveUrl(pid);im.hidden=false} else {im.removeAttribute("src");im.hidden=true} }
  try{bantYaz()}catch(e){}
}
/* dosyayı panelde ölç: ölçü + saydam pencere kutusu */
function cerceveOlc(dosya){
  return new Promise(function(ok){
    var im=new Image(), u=URL.createObjectURL(dosya);
    im.onload=function(){
      URL.revokeObjectURL(u);
      var w=im.naturalWidth,h=im.naturalHeight;
      try{
        var k=Math.min(1,200/Math.max(w,h)),c=document.createElement("canvas");
        c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
        var x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);
        var d=x.getImageData(0,0,c.width,c.height).data;
        var n=0,tp=0,x0=c.width,y0=c.height,x1=-1,y1=-1;
        for(var yy=0;yy<c.height;yy++)for(var xx=0;xx<c.width;xx++){
          tp++; if(d[(yy*c.width+xx)*4+3]<20){n++;
            if(xx<x0)x0=xx; if(yy<y0)y0=yy; if(xx>x1)x1=xx; if(yy>y1)y1=yy;}
        }
        ok({w:w,h:h,oran:n/tp,pencere:(x1>=0)?{x:Math.round(x0/k),y:Math.round(y0/k),
            w:Math.round((x1-x0+1)/k),h:Math.round((y1-y0+1)/k)}:null});
      }catch(e){ok({w:w,h:h,oran:-1,pencere:null})}
    };
    im.onerror=function(){URL.revokeObjectURL(u);ok({w:0,h:0,oran:-1,pencere:null})};
    im.src=u;
  });
}
function cerceveYukle(dosya){
  var n=$("#cerInfo"); n.className="note"; n.textContent="Dosya ölçülüyor…";
  return cerceveOlc(dosya).then(function(m){
    if(m.oran===0||!m.pencere){
      n.className="note err";
      n.textContent="⚠ Bu dosyanın ortası SAYDAM DEĞİL — çerçeve videoyu tamamen kapatır, misafir hiçbir şey görmez. Tasarımcıdan ortası boş (saydam) PNG iste. Yükleme yapılmadı.";
      return;
    }
    var uy="";
    if(m.w&&m.h&&Math.abs(m.w/m.h-9/16)>0.02)
      uy="⚠ Ölçü "+m.w+"×"+m.h+" — standart 1080×1920 (9:16) değil, çerçeve tuvale esnetilerek basılır. ";
    else if(m.w&&m.w!==1080)
      uy="Ölçü "+m.w+"×"+m.h+" — oran doğru, 1080×1920'ye ölçeklenir. ";
    if(m.oran>0&&m.oran<0.25)
      uy+="⚠ Saydam pencere çok küçük (tuvalin %"+Math.round(m.oran*100)+"'i) — misafir dar bir aralıktan görünür. ";
    n.textContent=uy+"Yükleniyor…";
    return cldUpload(dosya,"image",{folder:"booth360/_cerceve"}).then(function(j){
      S.cerceve=j.public_id; save(); cerceveYaz();
      var nn=$("#cerInfo");
      nn.className="note"+(uy?" err":" ok");
      nn.textContent=uy+"Çerçeve yüklendi ("+m.w+"×"+m.h+", pencere "+m.pencere.w+"×"+m.pencere.h+
        ") — video tam ekran basılır, bant yazısı ve köşe logosu bu modda videoya girmez.";
    });
  }).catch(function(e){
    n.className="note err"; n.textContent="Yüklenemedi: "+((e&&e.message)||"hata");
  });
}
$("#cerBtn").onclick=function(){$("#cerFile").click()};
$("#cerFile").addEventListener("change",function(){
  var f=this.files&&this.files[0];this.value="";if(!f)return;
  cerceveYukle(f);
});
$("#cerDel").onclick=function(){S.cerceve="";save();cerceveYaz()};
/* logo */
function logoInfo(){
  var n=$("#logoInfo");n.className="note"+(S.logoPid?" ok":"");
  if(!S.logoPid){n.textContent="Logo yok — videoya logo binmez.";return}
  var ek=(S.logoPoz==="dalt")?" · ALT BANDI TAMAMEN KAPLIYOR":
         (S.logoPoz==="dust")?" · ÜST BANDI TAMAMEN KAPLIYOR":"";
  n.textContent="Logo yüklü: "+S.logoPid+ek;
}
$("#logoBtn").onclick=function(){$("#logoFile").click()};
/* Yüklenen dosya GENİŞ BİR ŞERİT mi (1080×240 = 4,5:1; eşik 2,5)?
   Öyleyse bu bir köşe logosu değil, bant tasarımıdır — konumu kendimiz seçeriz.
   Burak sahada "yine aynı" dedi çünkü konum listesinde "Alt orta" kalmıştı ve
   şerit %30 genişlikte, bandın ortasında minik basıldı. Ayar aratmayalım. */
function olcuOku(dosya){
  return new Promise(function(ok){
    var im=new Image(), u=URL.createObjectURL(dosya);
    im.onload=function(){URL.revokeObjectURL(u);ok([im.naturalWidth,im.naturalHeight])};
    im.onerror=function(){URL.revokeObjectURL(u);ok([0,0])};
    im.src=u;
  });
}
$("#logoFile").addEventListener("change",function(){
  var f=this.files&&this.files[0];this.value="";if(!f)return;
  var n=$("#logoInfo");n.className="note";n.textContent="Logo yükleniyor…";
  olcuOku(f).then(function(wh){
    var w=wh[0],h=wh[1],oran=(w&&h)?(w/h):0, serit=(oran>=2.5);
    return cldUpload(f,"image",{folder:"booth360/_logo"}).then(function(j){
      S.logoPid=j.public_id;
      var bilgi="";
      if(serit){
        /* şerit: bandı tamamen kaplat, bant düzenini ve kalınlığını da hazırla */
        S.logoPoz="dalt";
        if((S.bantYer||"ikisi")==="yok")S.bantYer="alt";
        S.bantYuk=240;
        S.logoZorunlu=1;
        bilgi=" · ŞERİT TASARIM algılandı ("+w+"×"+h+", oran "+oran.toFixed(2)+
              ") — alt bandı tamamen kaplayacak şekilde ayarlandı.";
      }
      save(); fillAdmin(); logoInfo(); logoZorNot(); bantYaz();
      if(serit){var nn=$("#logoInfo");nn.className="note ok";nn.textContent="Logo yüklü: "+j.public_id+bilgi}
    });
  }).catch(function(e){n.className="note err";n.textContent="Logo yüklenemedi: "+((e&&e.message)||"hata")});
});
$("#logoDel").onclick=function(){S.logoPid="";save();logoInfo();logoZorNot()};
/* Oran tahminine güvenme: tek dokunuşla da seçilsin.
   17 Eyl — Burak 3:1'lik bir dosya yükledi, eşik tutmadı, yine köşeye bastı. */
$("#logoBant").onclick=function(){
  S.logoPoz="dalt";
  if((S.bantYer||"ikisi")==="yok")S.bantYer="alt";
  S.bantYuk=240; S.logoZorunlu=1;
  save(); fillAdmin(); logoInfo(); logoZorNot(); bantYaz();
  var n=$("#logoInfo"); n.className="note ok";
  n.textContent=(S.logoPid?("Logo yüklü: "+S.logoPid):"Logo yok")+" · ALT BANDI TAMAMEN KAPLIYOR — dosya 1080×240 değilse üst/alttan kırpılır.";
};
$("#logoKose").onclick=function(){
  if(S.logoPoz==="dalt"||S.logoPoz==="dust"||S.logoPoz==="balt"||S.logoPoz==="bust")S.logoPoz="ne";
  save(); fillAdmin(); logoInfo(); logoZorNot(); bantYaz();
};
/* FX */
function fxInfo(){
  var n=$("#fxInfo"),h=Object.keys(S.fxHave||{});
  n.className="note"+(h.length?" ok":"");
  n.textContent=h.length?("Yüklü FX: "+h.join(", ")):"Henüz FX videosu yüklenmedi — şablonlar FX'siz çalışır (FX'i Kapalı yap ya da videoları yükle).";
}
$("#fxBtn").onclick=function(){$("#fxFile").click()};
$("#fxFile").addEventListener("change",function(){
  var files=Array.prototype.slice.call(this.files||[]);this.value="";if(!files.length)return;
  var n=$("#fxInfo");n.className="note";var done=0,fail=[];
  n.textContent="FX yükleniyor… 0/"+files.length;
  function next(){
    if(!files.length){fxInfo();if(fail.length){n.className="note err";n.textContent+=" — HATA: "+fail.join("; ")}return}
    var f=files.shift(),id=stem(f.name);
    cldUpload(f,"video",{public_id:S.fxPath+"/"+id},function(p){n.textContent="FX yükleniyor… "+done+"/"+(done+files.length+1)+" ("+id+" %"+Math.round(p*100)+")"})
      .then(function(j){S.fxHave[id]=j.public_id;save();done++;next()})
      .catch(function(e){fail.push(id+": "+((e&&e.message)||"hata"));next()});
  }
  next();
});

/* ---------- KAYIT ---------- */
var stream=null,rec=null,chunks=[],recTimer=null,recWatch=null,lastBlobUrl="";
var recBusy=false;
$("#startBtn").onclick=function(){if(recBusy)return;recBusy=true;$("#startBtn").disabled=true;setTimeout(function(){$("#startBtn").disabled=false},1200);beginRec()};
/* AĞIR ÇEKİM = KARE SAYISI. Yavaş segmentte hız yarıya iner: 30 fps kaynak → 15 fps
   görünür, göz takılmayı görür. 60 fps kaynak → 30 fps, akıcı. Telefon çoğu zaman
   en yüksek çözünürlükte 30, bir alt kademede 60 veriyor. Bu yüzden ÖNCE 60 dayatılır
   (min:50 — desteklenmiyorsa getUserMedia hata verir, aday elenir), sonra normal tur.
   Kazanan aday S.camPick'te saklanıyor; bedeli yalnız oturumun ilk çekiminde ödenir. */
function camCands(fm,wide,hizli){
  var fr=hizli?{min:50,ideal:60}:{ideal:60};
  if(!wide)return [{video:{facingMode:fm,width:{ideal:1080},height:{ideal:1920},frameRate:fr},audio:false}];
  /* geniş kadraj: sensörün 4:3 modu. iOS bazı isteklerde kareyi yatay verir; adaylar sırayla denenir, DİKEY ve en geniş olan seçilir */
  return [
    {video:{facingMode:fm,width:{ideal:1440},height:{ideal:1920},frameRate:fr},audio:false},
    {video:{facingMode:fm,width:{ideal:1920},height:{ideal:1440},frameRate:fr},audio:false},
    {video:{facingMode:fm,aspectRatio:{ideal:0.75},height:{ideal:1920},frameRate:fr},audio:false},
    {video:{facingMode:fm,width:{ideal:1080},height:{ideal:1920},frameRate:fr},audio:false}
  ];
}
function tumCands(fm,wide){
  if(!S.hizKare)return camCands(fm,wide,false);
  return camCands(fm,wide,true).concat(camCands(fm,wide,false));
}
/* akışı aç, gerçek kare ölçüsünü oku (dikey mi, ne kadar geniş) */
function probeStream(cs){
  return navigator.mediaDevices.getUserMedia(cs).then(function(st){
    return new Promise(function(res){
      var v=$("#cam"),done=false,tr=st.getVideoTracks()[0];
      function fin(){if(done)return;done=true;var w=v.videoWidth||0,h=v.videoHeight||0,sg={};try{sg=tr.getSettings()||{}}catch(e){}
        res({st:st,tr:tr,w:w,h:h,fps:Math.round(sg.frameRate||0),sw:sg.width||0,sh:sg.height||0})}
      v.onloadedmetadata=function(){setTimeout(fin,120)};
      v.srcObject=st;v.play&&v.play().catch(function(){});
      setTimeout(fin,1800);
    });
  });
}
function beginRec(){
  mesgul=true;go("rec");
  $("#count").textContent="";$("#recBadge").style.display="none";
  var fm=(S.kamera==="environment")?"environment":"user",wide=(S.kadraj!=="standart");
  /* AYNALAMA: MediaRecorder CSS'i değil AKIŞI kaydeder — önizlemeyi aynalarsak teslim
     edilen video aynalanmaz ve çekim biter bitmez görüntü ters dönmüş gibi gelir.
     (İrem, 16 Eyl 2026 saha notu.) Varsayılan KAPALI: ekranda ne varsa videoda o. */
  $("#cam").classList.toggle("mirror",fm==="user"&&!!S.ayna);
  $("#cam").style.objectFit="cover"; /* önizleme tam ekran */
  var cands=tumCands(fm,wide),key=fm+"|"+(wide?"w":"s")+(S.hizKare?"|h":""),log=[],best=null,i=0;
  var pick=(S.camPick&&S.camPick[key]);
  if(typeof pick==="number"&&pick>=0&&pick<cands.length){cands=[cands[pick]].concat(cands.filter(function(_,j){return j!==pick}))}
  function stopIt(r){try{r.st.getTracks().forEach(function(t){t.stop()})}catch(e){}}
  function finish(r){
    stream=r.st;$("#cam").srcObject=r.st;
    try{var cap=r.tr.getCapabilities&&r.tr.getCapabilities();if(cap&&cap.zoom&&typeof cap.zoom.min==="number")r.tr.applyConstraints({advanced:[{zoom:cap.zoom.min}]}).catch(function(){})}catch(e){}
    window.B360.cam={w:r.w,h:r.h,fps:r.fps,cand:r.ci};
    S.lastCam=r.w+"×"+r.h+" @"+r.fps+"fps (aday "+(r.ci+1)+", "+(r.w<r.h?"dikey":"YATAY")+")";
    S.camLog=log.join(" | ");S.camPick=S.camPick||{};S.camPick[key]=r.ci;save();
    countdown(3);
  }
  function next(){
    if(i>=cands.length){
      if(best){finish(best);return}
      navigator.mediaDevices.getUserMedia({video:true,audio:false}).then(function(st){stream=st;$("#cam").srcObject=st;S.lastCam="genel kamera";save();countdown(3)})
        .catch(function(){recBusy=false;mesgul=false;alert("Kameraya erişilemedi. Safari'de kamera iznini kontrol et.");go("attract")});
      return;
    }
    var cs=cands[i],ci=i;i++;
    probeStream(cs).then(function(r){
      r.ci=ci;log.push((ci+1)+": "+r.w+"×"+r.h+" @"+r.fps);
      var portrait=r.w&&r.h&&r.h>r.w,ratio=r.w&&r.h?r.w/r.h:0;
      if(!wide){finish(r);return}
      /* Liste iki turlu: S.hizKare açıkken ilk yarı 60 fps dayatan adaylar, ikinci yarı normal.
         Hızlı turda 50+ fps şartı aranır; normal turda aranmaz. */
      var hizliTur=!!S.hizKare&&ci<cands.length/2;
      var yeterFps=hizliTur?(r.fps>=50):true;
      if(portrait&&ratio>=0.7&&yeterFps){finish(r);return}   /* dikey + geniş (3:4) + akıcı */
      /* yedek: önce geniş kadraj, kadraj eşitse yüksek fps */
      if(portrait){
        var eb=best?best.w/best.h:0;
        var iyi=!best||(ratio>eb+0.02)||(Math.abs(ratio-eb)<=0.02&&r.fps>best.fps);
        if(iyi){if(best)stopIt(best);best=r}else stopIt(r);
      }else stopIt(r);
      next();
    }).catch(function(e){log.push((ci+1)+": hata");next()});
  }
  next();
}
var AC=null;
function bip(hz,ms){ /* saha gürültülü — misafir başlangıcı DUYSUN */
  if(!S.sesli)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==="suspended")AC.resume();
    var o=AC.createOscillator(),g=AC.createGain();
    o.type="sine";o.frequency.value=hz;g.gain.value=0.0001;
    o.connect(g);g.connect(AC.destination);o.start();
    g.gain.exponentialRampToValueAtTime(0.25,AC.currentTime+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+ms/1000);
    o.stop(AC.currentTime+ms/1000+0.02);
  }catch(e){}
}
function titre(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function countdown(n){
  var y=$("#recHint");if(y)y.textContent=S.yonerge||"";
  if(n>0){$("#count").textContent=n;bip(660,120);titre(40);setTimeout(function(){countdown(n-1)},1000);return}
  $("#count").textContent="";bip(1040,260);titre([0,90,60,90]);
  if(y)y.textContent="";
  startRecording();
}
function pickMime(){
  var list=["video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9","video/webm"];
  for(var i=0;i<list.length;i++){try{if(MediaRecorder.isTypeSupported(list[i]))return list[i]}catch(e){}}
  return "";
}
function startRecording(){
  chunks=[];
  var mt=pickMime();
  try{rec=mt?new MediaRecorder(stream,{mimeType:mt,videoBitsPerSecond:8000000}):new MediaRecorder(stream)}
  catch(e){rec=new MediaRecorder(stream)}
  var bitti=false;
  function bitir(){ /* tek sefer çalışır: onstop gelmezse bile yüklemeye geçer */
    if(bitti)return;bitti=true;clearTimeout(recWatch);clearInterval(recTimer);
    stopCam();
    bip(520,200);titre(120);
    if(!chunks.length){recBusy=false;mesgul=false;$("#upNote").textContent="Kayıt alınamadı — tekrar dene.";go("upload");setTimeout(function(){go("attract")},2500);return}
    if(!S.deneme)sayacArt("cekim");uploadVideo();
  }
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
  rec.onstop=bitir;
  rec.onerror=function(){try{rec.stop()}catch(e){}setTimeout(bitir,400)};
  try{rec.start(500)}catch(e){bitir();return}
  var left=S.sure;
  $("#recBadge").style.display="inline-flex";
  $("#recLeft").textContent="KAYIT · "+left+" sn";
  recTimer=setInterval(function(){
    left--;
    $("#recLeft").textContent="KAYIT · "+Math.max(0,left)+" sn";
    if(left<=0){clearInterval(recTimer);try{rec.stop()}catch(e){bitir()}}
  },1000);
  recWatch=setTimeout(bitir,(S.sure+6)*1000); /* güvenlik ağı: kayıt takılırsa yine de devam */
}
function stopCam(){
  try{if(stream)stream.getTracks().forEach(function(t){t.stop()})}catch(e){}
  stream=null;$("#cam").srcObject=null;
}
function keepBlob(blob){try{if(lastBlobUrl)URL.revokeObjectURL(lastBlobUrl)}catch(e){}try{lastBlobUrl=URL.createObjectURL(blob)}catch(e){lastBlobUrl=""}}

/* ---------- KALICI KUYRUK (IndexedDB) ----------
   Yüklenemeyen video yalnız bellekte dururken sayfa yenilenince ya da Safari
   sekmeyi düşürünce KAYBOLUYORDU. Artık çekim biter bitmez diske yazılıyor,
   yükleme başarılı olunca siliniyor. Açılışta bekleyen kayıt varsa operatöre
   söyleniyor. Tek slot: aynı anda tek çekim yapılabildiği için yeterli. */
var KDB="booth360kuyruk", KST="videolar";
function kdb(){
  return new Promise(function(ok,no){
    try{
      var r=indexedDB.open(KDB,1);
      r.onupgradeneeded=function(){try{r.result.createObjectStore(KST)}catch(e){}};
      r.onsuccess=function(){ok(r.result)};
      r.onerror=function(){no(r.error||new Error("idb açılmadı"))};
    }catch(e){no(e)}
  });
}
function kuyrukYaz(blob){
  return kdb().then(function(db){return new Promise(function(ok,no){
    var t=db.transaction(KST,"readwrite");
    t.objectStore(KST).put({blob:blob,evt:S.evt||"",slug:evSlug(),deneme:!!S.deneme,zaman:Date.now()},"son");
    t.oncomplete=function(){ok(1)};t.onerror=function(){no(t.error)};
  })});
}
function kuyrukOku(){
  return kdb().then(function(db){return new Promise(function(ok,no){
    var t=db.transaction(KST,"readonly"),g=t.objectStore(KST).get("son");
    g.onsuccess=function(){ok(g.result||null)};g.onerror=function(){no(g.error)};
  })});
}
function kuyrukSil(){
  return kdb().then(function(db){return new Promise(function(ok){
    var t=db.transaction(KST,"readwrite");t.objectStore(KST).delete("son");
    t.oncomplete=function(){ok(1)};t.onerror=function(){ok(0)};
  })}).catch(function(){return 0});
}
function kuyrukNotYaz(k){
  var n=$("#kuyrukNot");if(!n)return;
  if(!k){n.hidden=true;return}
  var d=new Date(k.zaman||Date.now());
  var s=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2);
  var m=n.querySelector(".kmetin");
  if(m)m.textContent="Yüklenmemiş 1 video var — «"+(k.evt||"etkinlik")+"», "+s+
    ". İnternet geldiyse yükle; silersen video gider.";
  n.hidden=false;
}
function kuyrukBasla(){
  if(S.kuyrukDisk===0)return Promise.resolve(null);
  return kuyrukOku().then(function(k){
    if(!k||!k.blob)return null;
    bekleyen=k.blob;kuyrukNotYaz(k);return k;
  }).catch(function(){return null});
}
/* ---------- TESLİM DOĞRULAMASI ----------
   Doğrudan karekod modunda misafire adres veriliyordu ama o adresin bulutta
   gerçekten üretilip üretilemediğine BAKILMIYORDU: kalıcı bir hata varsa
   (bozuk katman, geçersiz dönüşüm, kredi/hesap sorunu) misafir çalışmayan bir
   karekodla gidiyor, operatör bunu hiç öğrenmiyordu.
   Tek HEAD isteği:
     200/206            → hazır
     423/425/429/5xx    → HENÜZ hazırlanıyor; sorun değil, izleme sayfası bekler
     diğer 4xx          → KALICI hata → ham videoya düş (dönüşüm yok, 0 kredi)
     ağ hatası/zaman aşımı → karar verme; bizim internetimiz yok olabilir */
function teslimKontrol(url){
  if(S.teslimKontrol===0||!url)return Promise.resolve("atlandi");
  return new Promise(function(ok){
    var bitti=false,z=setTimeout(function(){if(!bitti){bitti=true;ok("bilinmiyor")}},4000);
    try{
      fetch(url,{method:"HEAD",cache:"no-store"}).then(function(r){
        if(bitti)return;bitti=true;clearTimeout(z);
        if(r.status===200||r.status===206)ok("hazir");
        else if(r.status===423||r.status===425||r.status===429||r.status>=500)ok("hazirlaniyor");
        else ok("hata "+r.status);
      }).catch(function(){if(!bitti){bitti=true;clearTimeout(z);ok("bilinmiyor")}});
    }catch(e){bitti=true;clearTimeout(z);ok("bilinmiyor")}
  });
}
/* Dönüşümsüz, her zaman çalışan ham video — düşüş hedefi */
function ciplakSpec(){
  if(!curVid)return null;
  return {c:S.cldName,p:curVid.pid,v:curVid.ver,t:"ham",d:curVid.dur,
          o:Object.assign({},S.flags,{logo:0,bant:0})};
}
var hamDus=0;   /* bu oturumda kaç teslim ham videoya düştü */

/* ---------- YÜKLEME ---------- */
var curVid=null; /* {pid,ver,dur} */
var bekleyen=null;   /* yüklenemeyen video burada durur — KAYBOLMAZ (diske de yazılır) */
function uploadVideo(blobIn,deneme){
  go("upload");
  var blob=blobIn||new Blob(chunks,{type:chunks[0]?chunks[0].type:"video/webm"});
  bekleyen=blob;deneme=deneme||1;
  chunks=[];                                   /* bellek şişmesin */
  keepBlob(blob);
  /* taze çekim: sayfa yenilense bile kaybolmasın diye önce diske */
  if(S.kuyrukDisk!==0&&!blobIn){try{kuyrukYaz(blob).catch(function(){})}catch(e){}}
  $("#upNote").textContent="Video buluta yükleniyor…"+(deneme>1?(" (deneme "+deneme+")"):"");
  $("#upBar").style.width="10%";$("#upTekrar").hidden=true;
  var kls=S.deneme?"booth360/_deneme":("booth360/"+evSlug());
  cldUpload(blob,"video",{folder:kls,tags:(S.deneme?"deneme-360":(evSlug()+"-360"))},function(p){$("#upBar").style.width=Math.round(10+80*p)+"%"})
    .then(function(j){
      bekleyen=null;
      try{kuyrukSil()}catch(e){}
      try{kuyrukNotYaz(null)}catch(e){}
      curVid={pid:j.public_id,ver:j.version,dur:+j.duration||S.sure};
      $("#upBar").style.width="100%";mesgul=false;recBusy=false;
      muzikAcik=!!(S.muzikSec||Object.keys(S.tplMusic).length);
      var akt=activeTpls();
      /* DOĞRUDAN TESLİM: misafire şablon seçtirme, karekodu hemen ver.
         Editsiz pakette, hiç şablon işaretli değilse ya da S.direkt açıkken bu yol işler. */
      if(paketOf()==="editsiz"||!akt.length||S.direkt){
        var tid=(paketOf()==="editsiz"||!akt.length)?"ham":akt[0].id;
        selTpl=(tid==="ham")?{id:"ham",n:"Ham video",e:"🎥"}:akt[0];
        teslimEt(tid);return;
      }
      if(S.warm)warm(akt[0].id);
      buildStyleGrid();go("style");
    }).catch(function(e){upFail((e&&e.message)||"yanıt okunamadı",deneme)});
}
/* Tek teslim yolu: şablonu uygula, karekodu çiz, bitti ekranına git. */
function teslimEt(tid){
  lastUrl=tplUrl(tid);lastPage=pageUrl(tid);
  /* Karekodu vermeden önce videonun bulutta üretilebildiğini doğrula;
     kalıcı hata varsa misafiri boş çevirmek yerine ham videoyu ver. */
  teslimKontrol(lastUrl).then(function(d){
    var dustu=false,sp=null;
    if(d.indexOf("hata")===0&&tid!=="ham"&&(sp=ciplakSpec())){
      lastUrl=E.url(sp);lastPage=pageBase()+"v.html#"+E.encode(sp);
      selTpl={id:"ham",n:"Ham video",e:"🎥"};hamDus++;dustu=true;
    }
    teslimCiz(dustu,d);
  });
}
function teslimCiz(dustu,durum){
  if(!S.deneme)sayacArt("teslim");
  /* KAREKOD OKUNABİLİRLİĞİ: mp4 modunda karekod tüm dönüşüm zincirini taşır.
     Bant yazısı + logo + müzik katmanlarıyla adres 800+ karaktere çıkıyor ve
     telefon kamerası karekodu okuyamıyor. Uzunsa sessizce sayfa moduna düş —
     misafirin karekodu okuyamaması en kötü sonuç. (qrtest, 16 Eyl 2026) */
  var mp4=(S.qrMod==="mp4"),hedef=mp4?lastUrl:lastPage;
  if(mp4&&hedef&&hedef.length>480&&lastPage){hedef=lastPage;mp4=false}
  var not=mp4?"Kamerayı karekoda tut, videon telefonuna insin."
             :"Kamerayı karekoda tut — sayfa açılır: kaydet ya da paylaş.";
  if(dustu)not="⚠ Şablon bulutta hazırlanamadı ("+durum+") — misafire HAM video verildi. "+not;
  $("#doneNote").textContent=not;
  qrHedef=hedef;
  drawQR(hedef);
  otherGoster();
  go("done");
}
function upFail(m,deneme){
  if(deneme<3){ /* internet bir an gittiyse kendi kendine tekrar dener */
    $("#upNote").textContent="Bağlantı sorunu ("+m+") — "+(deneme*4)+" sn sonra tekrar denenecek…";
    setTimeout(function(){uploadVideo(bekleyen,deneme+1)},deneme*4000);
    return;
  }
  mesgul=false;recBusy=false;
  $("#upNote").textContent="Yüklenemedi: "+m+". Video telefonda duruyor — internet gelince Tekrar dene'ye bas.";
  $("#upBar").style.width="0%";$("#upTekrar").hidden=false;
}
$("#upTekrarBtn").onclick=function(){if(bekleyen)uploadVideo(bekleyen,1)};
$("#upVazgec").onclick=function(){bekleyen=null;try{kuyrukSil()}catch(e){}try{kuyrukNotYaz(null)}catch(e){}mesgul=false;recBusy=false;go("attract")};
/* açılıştaki "bekleyen video" şeridi */
(function(){
  var y=$("#kuyrukYukle"),s=$("#kuyrukSilBtn");
  if(y)y.onclick=function(){if(bekleyen){kuyrukNotYaz(null);uploadVideo(bekleyen,1)}};
  if(s)s.onclick=function(){bekleyen=null;try{kuyrukSil()}catch(e){}kuyrukNotYaz(null)};
})();

/* ---------- ŞABLON → SPEC → URL ---------- */
var muzikAcik=false,selTpl=null,lastUrl="",lastPage="";
function mkSpec(tid,vid){
  var v=vid||curVid;if(!v)return null;
  var bant=bantAlan(),bantli=!!(bant.bu||bant.ba||bant.bga||bant.bgu||bant.bl||bant.br||bant.b1||bant.b2||bant.b3);
  var cf=String(S.cerceve||"").trim();
  if(tid==="ham")return Object.assign({c:S.cldName,p:v.pid,v:v.ver,t:"ham",d:v.dur,
    l:logoVar()?S.logoPid:"",lp:S.logoPoz,lw:S.logoW,cf:cf,
    /* logo, bant yazısı ve çerçeve yoksa videoya HİÇ dokunulmaz — sıfır kredi, anında hazır */
    k:(logoVar()||bantli||cf)?kKodu():"",
    o:Object.assign({},S.flags,{logo:1})},bant);
  return Object.assign({c:S.cldName,p:v.pid,v:v.ver,t:tid,d:v.dur,f:S.yuzSn,r:S.turSn,
    l:S.logoPid||"",lp:S.logoPoz,lw:S.logoW,m:muzikAcik?musicFor(tid):"",cf:cf,
    x:fxOk(tid)?S.fxMode:"off",fp:S.fxPath,k:kKodu(),o:Object.assign({},S.flags,{tol:S.fxTol})},bant);
}
/* FX varlıkları bulutta var mı? (başka cihazdan yüklenmiş olabilir) — HEAD ile yoklanır, S.fxHave'e yazılır */
function fxProbe(cb){
  var ids=["yildiz","kalp","konfeti","sparkle"],left=ids.length,ch=false;
  ids.forEach(function(id){
    var u="https://res.cloudinary.com/"+encodeURIComponent(S.cldName)+"/video/upload/"+S.fxPath+"/"+id+".mp4";
    fetch(u,{method:"HEAD",cache:"no-store"}).then(function(r){if(r.status===200&&!S.fxHave[id]){S.fxHave[id]=S.fxPath+"/"+id;ch=true}}).catch(function(){}).then(function(){if(--left===0){if(ch)save();if(cb)cb(ch)}});
  });
}
try{fxProbe()}catch(e){}
try{kuyrukBasla()}catch(e){}
/* FX videosu yüklü değilse o şablon FX'siz kurulur (render kırılmasın) */
function fxOk(tid){
  if(paketOf()!=="efektli")return false; /* efektsiz paket: FX katmanı hiç eklenmez */
  var t=E.byId(tid);if(!t.fx||S.fxMode==="off")return false;
  var key=S.fxMode==="alpha"?(t.fx+"_a"):t.fx;return !!(S.fxHave&&S.fxHave[key]);
}
function tplUrl(tid,vid){var sp=mkSpec(tid,vid);return sp?E.url(sp):""}
function pageUrl(tid,vid){var sp=mkSpec(tid,vid);return sp?(pageBase()+"v.html#"+E.encode(sp)):""}
function warm(tid){var u=tplUrl(tid);if(!u)return;try{var sp=mkSpec(tid);maliyetEkle(u,(sp&&tid!=="ham")?E.plan(sp).out:0)}catch(e){}
  try{fetch(u,{method:"HEAD",cache:"no-store"}).catch(function(){})}catch(e){}}
/* Cloudinary "hazırlanıyor" (423) yoklaması */
function ready(url,onStat){
  return new Promise(function(res,rej){
    var t0=Date.now(),n=0;
    (function tick(){
      n++;if(onStat)onStat(n,Math.round((Date.now()-t0)/1000));
      var p;try{p=fetch(url,{method:"HEAD",cache:"no-store"})}catch(e){p=Promise.reject(e)}
      p.then(function(r){
        if(r.status===200||r.status===206){res(r);return}
        if(r.status===423||r.status===425||r.status===429||r.status>=500){retry();return}
        rej(new Error("HTTP "+r.status));
      }).catch(function(){retry()});
      function retry(){if(Date.now()-t0>150000){rej(new Error("zaman aşımı"));return}setTimeout(tick,n<3?1500:3000)}
    })();
  });
}
function speedBar(sp){
  var a=E.bar(sp),h='<div class="sb">';
  a.forEach(function(s){h+='<i class="'+(s.rev?"rev":(s.flash?"flash":s.k))+'" style="width:'+Math.max(1.5,s.w*100)+'%"></i>'});
  return h+'</div>';
}
function buildStyleGrid(){
  var g=$("#styleGrid");g.innerHTML="";
  activeTpls().forEach(function(t){
    var sp=mkSpec(t.id),P=E.plan(sp);
    var c=document.createElement("button");c.className="stcard";c.setAttribute("data-tpl",t.id);
    c.innerHTML='<div class="e">'+t.e+'</div><div class="n">'+t.n+'</div><div class="d">'+t.d+'</div>'+speedBar(sp)+
      '<div class="t">≈'+Math.round(P.out)+' sn'+(sp.m?" · 🎵":"")+(sp.x!=="off"?" · FX":"")+'</div>';
    c.onclick=function(){openPreview(t)};
    g.appendChild(c);
  });
  if(S.hamKart!==0&&paketOf()!=="editsiz"){ /* misafir şablon seçmek zorunda kalmasın */
    var hc=document.createElement("button");hc.className="stcard";hc.setAttribute("data-tpl","ham");
    var hs=mkSpec("ham"),isl=hs&&E.hamIslem(hs);
    hc.innerHTML='<div class="e">🎬</div><div class="n">Şablonsuz</div>'+
      '<div class="d">Çekildiği gibi — efekt yok, en hızlısı</div>'+
      '<div class="sb"><i class="mid" style="width:100%"></i></div>'+
      '<div class="t">≈'+Math.round((curVid&&curVid.dur)||S.sure)+' sn'+(isl?" · logo":"")+'</div>';
    hc.onclick=function(){openPreview({id:"ham",n:"Şablonsuz",e:"🎬"})};
    g.appendChild(hc);
  }
  var mc=$("#muzikChip"),has=!!(S.muzikSec||Object.keys(S.tplMusic).length);
  mc.hidden=!has;
  mc.classList.toggle("on",muzikAcik);
  mc.textContent=muzikAcik?"🎵 Müzik: AÇIK":"🎵 Müzik: kapalı";
}
$("#muzikChip").onclick=function(){muzikAcik=!muzikAcik;buildStyleGrid()};
var prevTok=0;
function openPreview(t){
  selTpl=t;var tok=++prevTok;
  var sp=mkSpec(t.id),url=E.url(sp);lastUrl=url;
  maliyetEkle(url,(t.id==="ham")?(E.hamIslem(sp)?(+sp.d||0):0):E.plan(sp).out);
  $("#prevName").textContent=t.e+" "+t.n+(sp.m?" · 🎵":"");
  go("prev");
  var v=$("#prevVid"),busy=$("#prevBusy"),stat=$("#prevStat"),use=$("#useBtn");
  use.disabled=true;busy.style.display="flex";busy.querySelector(".lede").textContent="Edit hazırlanıyor…";stat.textContent="";
  v.removeAttribute("src");try{v.load()}catch(e){}
  ready(url,function(n,sec){if(tok!==prevTok)return;stat.textContent=sec+" sn"+(sec>=20?" · ilk hazırlık 30–60 sn sürebilir":"")}).then(function(){
    if(tok!==prevTok)return;
    var opened=false;function openIt(){if(tok!==prevTok||opened)return;opened=true;busy.style.display="none";use.disabled=false}
    v.onloadeddata=openIt;v.onloadedmetadata=openIt;
    v.onerror=function(){if(tok!==prevTok||opened)return;busy.querySelector(".lede").textContent="Önizleme oynatılamadı — yine de kullanabilirsin.";stat.textContent="";use.disabled=false};
    v.src=url;v.play&&v.play().catch(function(){});
    setTimeout(openIt,6000); /* iOS bazen veri yüklemez; hazır olan videoyu bekletme */
  }).catch(function(e){
    if(tok!==prevTok)return;
    busy.querySelector(".lede").textContent="Bu edit hazırlanamadı — başka şablon dene.";
    stat.textContent=(e&&e.message)||"";
  });
}
/* doğrudan teslimde misafir şablon değiştiremez */
function otherGoster(){var b=$("#otherBtn");if(b)b.hidden=!!S.direkt||paketOf()==="editsiz"||!activeTpls().length}
$("#otherBtn").onclick=function(){prevTok++;$("#prevVid").removeAttribute("src");try{$("#prevVid").load()}catch(e){}go("style")};
/* tek teslim yolu — karekod uzunluk koruması burada da geçerli olsun */
$("#useBtn").onclick=function(){ if(selTpl)teslimEt(selTpl.id) };
$("#yenidenBtn").onclick=function(){curVid=null;go("attract")};
$("#styleBasa").onclick=function(){curVid=null;go("attract")};
$("#prevBasa").onclick=function(){prevTok++;$("#prevVid").removeAttribute("src");try{$("#prevVid").load()}catch(e){}curVid=null;go("attract")};
$("#againBtn").onclick=function(){curVid=null;$("#prevVid").removeAttribute("src");go("attract")};
$("#qrKopya").onclick=function(){
  var t=$("#qrAdres").textContent||"",b=$("#qrKopya");
  try{navigator.clipboard.writeText(t).then(function(){b.textContent="Kopyalandı"},function(){})}catch(e){}
  setTimeout(function(){b.textContent="Bağlantıyı kopyala"},2500);
};
$("#qrAc").onclick=function(){var t=$("#qrAdres").textContent||"";if(t)window.open(t,"_blank")};

/* ---------- KALİBRASYON ---------- */
var calT1=-1,calT2=-1,calTimer=null;
function openCal(){
  if(!lastBlobUrl){alert("Önce bir deneme çekimi yap ya da 'Video dosyasıyla' seç.");return}
  calT1=-1;calT2=-1;
  var v=$("#calVid");v.src=lastBlobUrl;v.currentTime=0;v.play&&v.play().catch(function(){});
  clearInterval(calTimer);calTimer=setInterval(function(){$("#calTime").textContent=(v.currentTime||0).toFixed(1)},100);
  calVals();go("cal");
}
function calVals(){
  var h="";
  if(calT1>=0)h+="İlk yüz anı: <b>"+calT1.toFixed(1)+" sn</b>";else h+="İlk yüz anı: —";
  h+="<br>";
  if(calT2>=0)h+="Tur süresi: <b>"+(calT2-calT1).toFixed(1)+" sn</b>";else h+="Tur süresi: —"+(calT1>=0?" (ikinci kez öne gelince bas)":"");
  $("#calVals").innerHTML=h;
  $("#calFace").textContent=calT1<0?"YÜZ TAM ÖNDE":(calT2<0?"YÜZ TEKRAR ÖNDE":"TAMAM");
}
$("#calBtn").onclick=openCal;
$("#calFileBtn").onclick=function(){$("#calFile").click()};
$("#calFile").addEventListener("change",function(){var f=this.files&&this.files[0];this.value="";if(!f)return;keepBlob(f);openCal()});
$("#calFace").onclick=function(){
  var t=$("#calVid").currentTime||0;
  if(calT1<0){calT1=t}else if(calT2<0){if(t-calT1>1.5)calT2=t;else{calT1=t}}
  calVals();
};
$("#calReset").onclick=function(){calT1=-1;calT2=-1;$("#calVid").currentTime=0;calVals()};
function closeCal(){clearInterval(calTimer);try{$("#calVid").pause()}catch(e){}fillAdmin();go("admin")}
$("#calSave").onclick=function(){
  if(calT1>=0)S.yuzSn=Math.round(calT1*10)/10;
  if(calT2>=0)S.turSn=Math.round((calT2-calT1)*10)/10;
  save();closeCal();
};
$("#calCancel").onclick=closeCal;

/* ---------- QR ---------- */
function drawQR(text){
  var cv=$("#qrCanvas"),x=cv.getContext("2d");
  x.fillStyle="#FFFFFF";x.fillRect(0,0,cv.width,cv.height); /* saf beyaz zemin — kamera kontrastı */
  var say=$("#qrAdres");if(say)say.textContent=text||"";
  var uy=$("#qrUyari");if(uy)uy.textContent=/^https?:\/\//i.test(text||"")?"":"UYARI: karekoddaki adres web adresi değil — Ayarlar → Site adresi alanını doldur.";
  try{
    var q=qrcode(0,"M");q.addData(text);q.make();
    var n=q.getModuleCount(),quiet=4;                       /* standart 4 modül sessiz alan */
    var cell=Math.floor(cv.width/(n+2*quiet));if(cell<1)cell=1;
    var off=Math.floor((cv.width-cell*n)/2);
    x.fillStyle="#000000";                                  /* saf siyah */
    for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(off+c*cell,off+r*cell,cell,cell);
    if(window.B360)window.B360.qrInfo={n:n,cell:cell,len:(text||"").length};
  }catch(e){
    x.fillStyle="#12100E";x.font="20px sans-serif";x.textAlign="center";
    x.fillText("QR hazırlanamadı",cv.width/2,cv.height/2);
  }
}

window.B360={VER:VER,S:S,save:save,evSlug:evSlug,E:E,mkSpec:mkSpec,tplUrl:tplUrl,pageUrl:pageUrl,ready:ready,go:go,
  setVid:function(v){curVid=v},muzik:function(a){muzikAcik=a},buildStyleGrid:buildStyleGrid,openPreview:openPreview,
  last:function(){return {url:lastUrl,page:lastPage,qr:qrHedef}},fillAdmin:fillAdmin,keepBlob:keepBlob,openCal:openCal,
  galeriUrl:galeriUrl,raporUrl:raporUrl,sayacMetin:sayacMetin,bulutSayim:bulutSayim,paketOf:paketOf,pageBase:pageBase,
  maliyetMetin:maliyetMetin,ayarKod:ayarKod,ayarBag:ayarBag,ayarUygula:ayarUygula,snTl:snTl,PINK:PINK,kKodu:kKodu,logoVar:logoVar,bayatAd:bayatAd,bantMetin:bantMetin,bantAlan:bantAlan,bantUyari:bantUyari,tasmaUyari:tasmaUyari,bantRenkYaz:bantRenkYaz,BANT_RENKLER:BANT_RENKLER,parcaYaz:parcaYaz,bantParcaVar:bantParcaVar,bantGorVar:bantGorVar,cerceveYaz:cerceveYaz,cerceveOlc:cerceveOlc,cerceveYukle:cerceveYukle,markaRenkYaz:markaRenkYaz,teslimEt:teslimEt,teslimKontrol:teslimKontrol,ciplakSpec:ciplakSpec,kuyrukYaz:kuyrukYaz,kuyrukOku:kuyrukOku,kuyrukSil:kuyrukSil,kuyrukBasla:kuyrukBasla,onizleYaz:onizleYaz,camCands:camCands,tumCands:tumCands,isoGun:isoGun,applyBrand:applyBrand,
  tani:function(){return {ekran:cur,mesgul:mesgul,bekleyen:!!bekleyen,sayac:S.sayac||{},oto:+S.otoDon||0,ayarGeldi:AYAR_GELDI,deneme:!!S.deneme,hamDus:hamDus,kuyrukDisk:S.kuyrukDisk!==0}}};
})();

/* VIPBox tarayıcı demosu: tam ekran televizyon + telefon.
   Ekranlar Android uygulamasının (VIPBoxAndroid/app/.../Ui.kt) düzenini dp ölçüleriyle izler.
   Tamamen statiktir; hiçbir sunucuya istek göndermez. Ad, afiş ve kanallar temsilidir. */
(() => {
  "use strict";

  const $ = s => document.querySelector(s);
  const h = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PHONE_ONLY = new URLSearchParams(location.search).get("mod") === "telefon";
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (PHONE_ONLY) document.body.classList.add("phone-only");

  /* ---------------- page chrome ---------------- */
  const room = $("#room");
  let toastTimer;
  function pageToast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }
  // The APK link is the href of #download-link on the opening screen in index.html.
  const dlEl = $("#download-link");
  dlEl.addEventListener("click", e => { if (!(dlEl.getAttribute("href") || "").trim()) { e.preventDefault(); pageToast("İndirme bağlantısı yakında eklenecek."); } });

  /* ---------------- icons (from the Android project) ---------------- */
  const IMG = n => `<img src="assets/icons/${n}.png" alt="">`;
  const SVG = {
    filters: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h4M12 6h8M4 12h10M18 12h2M4 18h2M10 18h10M10 3v6M16 9v6M8 15v6"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M19.43,12.98c0.04,-0.32 0.07,-0.65 0.07,-0.98s-0.03,-0.66 -0.08,-0.98l2.11,-1.65c0.19,-0.15 0.24,-0.42 0.12,-0.64l-2,-3.46c-0.12,-0.22 -0.37,-0.3 -0.6,-0.22l-2.49,1c-0.52,-0.4 -1.07,-0.73 -1.68,-0.98L14.5,2.42c-0.04,-0.24 -0.25,-0.42 -0.5,-0.42h-4c-0.25,0 -0.45,0.18 -0.49,0.42L9.13,5.07C8.52,5.32 7.96,5.66 7.45,6.05l-2.49,-1c-0.23,-0.09 -0.48,0 -0.6,0.22l-2,3.46c-0.13,0.22 -0.07,0.49 0.12,0.64l2.11,1.65c-0.05,0.32 -0.09,0.66 -0.09,0.98s0.03,0.66 0.08,0.98l-2.11,1.65c-0.19,0.15 -0.24,0.42 -0.12,0.64l2,3.46c0.12,0.22 0.37,0.3 0.6,0.22l2.49,-1c0.52,0.4 1.07,0.73 1.68,0.98l0.38,2.65c0.05,0.24 0.25,0.42 0.5,0.42h4c0.25,0 0.46,-0.18 0.49,-0.42l0.38,-2.65c0.61,-0.25 1.17,-0.58 1.68,-0.98l2.49,1c0.23,0.09 0.48,0 0.6,-0.22l2,-3.46c0.12,-0.22 0.07,-0.49 -0.12,-0.64l-2.09,-1.65zM12,15.5c-1.93,0 -3.5,-1.57 -3.5,-3.5s1.57,-3.5 3.5,-3.5 3.5,1.57 3.5,3.5 -1.57,3.5 -3.5,3.5z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
    rew: '<svg viewBox="0 0 24 24"><path d="M12 5V1L7 6l5 5V7c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6H4c0 4.4 3.6 8 8 8s8-3.6 8-8-3.6-8-8-8z"/><text x="12" y="16" font-size="6.5" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="700">10</text></svg>',
    ffw: '<svg viewBox="0 0 24 24"><path d="M12 5V1l5 5-5 5V7c-3.3 0-6 2.7-6 6s2.7 6 6 6 6-2.7 6-6h2c0 4.4-3.6 8-8 8s-8-3.6-8-8 3.6-8 8-8z"/><text x="12" y="16" font-size="6.5" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="700">15</text></svg>',
    cc: '<svg viewBox="0 0 24 24"><path d="M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1zm7 0h-1.5v-.5h-2v3h2V13H18v1a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1z"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><path d="M19.43 12.98a7.8 7.8 0 0 0 0-1.96l2.11-1.65a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.6-.22l-2.49 1a7.3 7.3 0 0 0-1.68-.98l-.38-2.65A.5.5 0 0 0 14 2h-4a.5.5 0 0 0-.49.42l-.38 2.65c-.61.25-1.17.59-1.68.98l-2.49-1a.5.5 0 0 0-.6.22l-2 3.46a.5.5 0 0 0 .12.64l2.11 1.65a7.9 7.9 0 0 0 0 1.96l-2.11 1.65a.5.5 0 0 0-.12.64l2 3.46c.12.22.37.3.6.22l2.49-1c.52.4 1.07.73 1.68.98l.38 2.65c.05.24.25.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.58 1.68-.98l2.49 1c.23.09.48 0 .6-.22l2-3.46a.5.5 0 0 0-.12-.64l-2.09-1.65zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>'
  };

  // Phone status bar: signal, Wi-Fi, battery.
  const STATUS_ICONS = `<span class="si">
    <svg viewBox="0 0 17 12"><rect x="0" y="8" width="3" height="4" rx=".7"/><rect x="4.5" y="5.5" width="3" height="6.5" rx=".7"/><rect x="9" y="3" width="3" height="9" rx=".7"/><rect x="13.5" y="0" width="3" height="12" rx=".7"/></svg>
    <svg viewBox="0 0 16 12"><path d="M8 2.2c2.5 0 4.8 1 6.5 2.6l1.3-1.4A11.2 11.2 0 0 0 8 .3 11.2 11.2 0 0 0 .2 3.4l1.3 1.4A9.3 9.3 0 0 1 8 2.2Zm0 3.7c1.5 0 2.9.6 3.9 1.5l1.3-1.4A7.5 7.5 0 0 0 8 4a7.5 7.5 0 0 0-5.2 2l1.3 1.4c1-.9 2.4-1.5 3.9-1.5Zm0 3.6c.6 0 1.1.2 1.5.6L8 11.7 6.5 10.1c.4-.4.9-.6 1.5-.6Z"/></svg>
    <svg viewBox="0 0 26 12"><rect x=".6" y=".6" width="21.8" height="10.8" rx="2.6" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/><rect x="2.2" y="2.2" width="15" height="7.6" rx="1.4"/><path d="M23.8 4v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill-opacity=".45"/></svg>
  </span>`;

  /* ---------------- demo catalogue (invented titles) ---------------- */
  // id, title, Film/Dizi, genres, domestic, colour A, colour B, video count, months since release
  const RAW = [
    ["son-vardiya", "Son Vardiya", "Film", ["Gerilim", "Suç"], 1, "#9a3412", "#111827", 2, 2],
    ["kasaba-doktoru", "Kasaba Doktoru", "Dizi", ["Dram"], 1, "#047857", "#0f172a", 14, 3],
    ["yildiz-tozu", "Yıldız Tozu", "Film", ["Bilim Kurgu", "Macera"], 0, "#4338ca", "#020617", 3, 1],
    ["liman-sokagi", "Liman Sokağı", "Dizi", ["Komedi"], 1, "#0369a1", "#1e1b4b", 22, 5],
    ["sessiz-orman", "Sessiz Orman", "Film", ["Korku", "Gerilim"], 0, "#166534", "#030712", 1, 6],
    ["derin-mavi", "Derin Mavi", "Dizi", ["Gerilim", "Suç"], 0, "#1d4ed8", "#0c0a09", 10, 7],
    ["altin-saat", "Altın Saat", "Film", ["Komedi", "Aile"], 1, "#b45309", "#3f1d38", 2, 9],
    ["bulut-avcilari", "Bulut Avcıları", "Film", ["Animasyon", "Aile"], 0, "#0891b2", "#4c1d95", 2, 10],
    ["atlas", "Atlas", "Dizi", ["Bilim Kurgu", "Dram"], 0, "#6d28d9", "#0f172a", 8, 11],
    ["kuzey-ruzgari", "Kuzey Rüzgârı", "Film", ["Dram"], 1, "#475569", "#0f172a", 1, 15],
    ["gece-treni", "Gece Treni", "Film", ["Gerilim"], 0, "#7f1d1d", "#111827", 3, 18],
    ["yedi-tepe", "Yedi Tepe", "Dizi", ["Dram", "Tarih"], 1, "#a16207", "#1c1917", 30, 21],
    ["kayip-harita", "Kayıp Harita", "Film", ["Macera", "Aksiyon"], 0, "#15803d", "#422006", 2, 29],
    ["golge-takimi", "Gölge Takımı", "Dizi", ["Aksiyon", "Suç"], 0, "#334155", "#7f1d1d", 12, 32],
    ["mavi-liman", "Mavi Liman", "Film", ["Romantik", "Dram"], 1, "#be185d", "#1e3a8a", 1, 41],
    ["demir-kapi", "Demir Kapı", "Film", ["Aksiyon"], 0, "#57534e", "#0c0a09", 2, 47],
    ["mutfak-savaslari", "Mutfak Savaşları", "Dizi", ["Komedi"], 1, "#ea580c", "#3b0764", 18, 53],
    ["uzak-sahil", "Uzak Sahil", "Film", ["Dram"], 0, "#0e7490", "#172554", 1, 58],
    ["son-durak", "Son Durak", "Dizi", ["Gerilim", "Dram"], 1, "#9f1239", "#0f172a", 9, 66],
    ["kirmizi-cizgi", "Kırmızı Çizgi", "Film", ["Aksiyon", "Gerilim"], 0, "#b91c1c", "#18181b", 2, 80],
    ["kucuk-kasif", "Küçük Kâşif", "Film", ["Animasyon", "Aile"], 1, "#65a30d", "#1e3a8a", 1, 97]
  ];
  const NOW_MONTH = 2026 * 12 + 10; // November 2026
  const QUALITY = ["1080p", "720p", "Türkçe Dublaj 1080p"];
  const TITLES = RAW.map((r, i) => {
    const year = Math.floor((NOW_MONTH - r[8]) / 12), dizi = r[2] === "Dizi";
    return {
      id: r[0], name: r[1], media: r[2], genres: r[3], tr: !!r[4], a: r[5], b: r[6], count: r[7], age: r[8], year, order: i,
      dur: dizi ? 2640 + (i * 61) % 400 : 5400 + (i * 397) % 1800,
      eps: Array.from({ length: r[7] }, (_, k) => dizi ? `${r[1]} S01E${String(k + 1).padStart(2, "0")}` : `${r[1]} (${year}) ${QUALITY[k]}`)
    };
  });
  const byId = id => TITLES.find(t => t.id === id);
  const DESC = {
    "Dram": "Küçük bir kasabada geçen; aile bağlarını, kayıpları ve ikinci şansları anlatan sakin ama güçlü bir hikâye.",
    "Gerilim": "Tek bir gecede değişen hayatlar, peş peşe açığa çıkan sırlar ve son dakikaya kadar süren bir kovalamaca.",
    "Bilim Kurgu": "Yakın gelecekte, kaybolan bir sinyalin peşine düşen ekip evrendeki yerimizi yeniden sorguluyor.",
    "Komedi": "Birbirinden farklı komşuların aynı sokakta yaşamaya çalışırken yaşadığı neşeli karmaşa.",
    "Korku": "Ormandaki eski kulübeye giden arkadaşlar, geceleri duyulan seslerin kaynağını aramaya başlar.",
    "Animasyon": "Meraklı bir kahramanın, gökyüzündeki kayıp şehri bulmak için çıktığı renkli bir yolculuk.",
    "Macera": "Dedesinden kalan eski bir haritayı çözmeye çalışan genç bir arkeoloğun nefes kesen yolculuğu.",
    "Aksiyon": "Emekliliğe günler kala son bir göreve çağrılan ekip, eski bir hesabı kapatmak zorunda kalır.",
    "Romantik": "Sahil kasabasında yolları kesişen iki yabancının, bir yaz boyunca süren hikâyesi."
  };
  const GENRES = [...new Set(TITLES.flatMap(t => t.genres))].sort((a, b) => a.localeCompare(b, "tr"));
  const PERIODS = [[null, "Tümü"], ["4months", "Son 4 ay"], ["4to8months", "4–8 ay önce"], ["8to12months", "8–12 ay önce"],
    ["1to2years", "1–2 yıl önce"], ["2to3years", "2–3 yıl önce"], ["3to4years", "3–4 yıl önce"], ["4to5years", "4–5 yıl önce"], ["older5years", "5 yıldan eski"]];
  const PERIOD_RANGE = { "4months": [0, 4], "4to8months": [4, 8], "8to12months": [8, 12], "1to2years": [12, 24], "2to3years": [24, 36],
    "3to4years": [36, 48], "4to5years": [48, 60], "older5years": [60, 9999] };
  const FILTERS = [
    ["media", "Film / Dizi", [[null, "Tümü"], ["movie", "Film"], ["tv", "Dizi"]]],
    ["genre", "İçerik türü", [[null, "Tümü"], ...GENRES.map(g => [g, g])]],
    ["country", "Yapım yeri", [[null, "Tümü"], ["TR", "Yerli yapımlar"]]],
    ["period", "Yapım zamanı", PERIODS]
  ];
  function applyFilters(f) {
    return TITLES.filter(t => (!f.media || t.media === (f.media === "movie" ? "Film" : "Dizi")) && (!f.genre || t.genres.includes(f.genre))
      && (f.country !== "TR" || t.tr) && (!f.period || (t.age >= PERIOD_RANGE[f.period][0] && t.age < PERIOD_RANGE[f.period][1])))
      .sort((a, b) => a.age - b.age);
  }
  const fold = s => s.toLocaleLowerCase("tr").replace(/[çğıöşüâî]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i" }[c]));
  const search = q => { const n = fold(q.trim()); return n ? TITLES.filter(t => fold(t.name).includes(n)) : []; };
  const SUBS = [
    ["Bu gece her şey değişecek.", "Everything changes tonight."], ["Kapıyı kilitledin mi?", "Did you lock the door?"],
    ["Haritayı bana ver, yolu ben bulurum.", "Give me the map, I'll find the way."], ["Sabah olmadan dönmeliyiz.", "We have to be back before dawn."],
    ["", ""], ["Bunu daha önce de söylemiştin.", "You said that before."], ["Dinle… Rüzgâr dindi.", "Listen… the wind has stopped."],
    ["Hadi, geç kalıyoruz!", "Come on, we're late!"], ["", ""]
  ];
  const CC = ["Kapalı", "Türkçe", "English"];
  const AUDIO = ["Türkçe", "English"];
  const AUDIO_LONG = ["Türkçe · 5.1", "English · Stereo"];
  const clock = s => { s = Math.max(0, Math.floor(s)); const hh = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    return (hh ? hh + ":" + String(m).padStart(2, "0") : String(m).padStart(2, "0")) + ":" + String(ss).padStart(2, "0"); };

  /* ---------------- shared account state (same on every device, like the real account) ---------------- */
  const S = {
    groups: ["Genel", "Diziler", "Çocuk", "3", "4", "5"],
    fav: { "kasaba-doktoru": 1, "derin-mavi": 1, "liman-sokagi": 1, "atlas": 1, "yildiz-tozu": 0, "son-vardiya": 0, "gece-treni": 0, "bulut-avcilari": 2, "kucuk-kasif": 2 },
    hist: ["derin-mavi", "gece-treni", "kasaba-doktoru", "mavi-liman", "atlas"],
    pb: { "derin-mavi": { ep: 4, pos: 1834 }, "gece-treni": { ep: 0, pos: 3121 }, "kasaba-doktoru": { ep: 11, pos: 640 }, "mavi-liman": { ep: 0, pos: 2210 }, "atlas": { ep: 2, pos: 2400 } },
    iptv: [], everywhereIn: false
  };
  const subs = [];
  const changed = () => subs.forEach(f => f());
  const isFav = id => id in S.fav;
  function savePlayback(id, ep, pos) {
    S.pb[id] = { ep, pos: Math.floor(pos) };
    S.hist = [id, ...S.hist.filter(x => x !== id)];
  }

  /* ---------------- live channels (invented names) ---------------- */
  const PALC = [["#2563eb", "#0f172a"], ["#dc2626", "#1c1917"], ["#16a34a", "#052e16"], ["#ca8a04", "#1c1917"], ["#9333ea", "#1e1b4b"],
    ["#0891b2", "#082f49"], ["#db2777", "#3b0764"], ["#ea580c", "#431407"], ["#4f46e5", "#0f172a"], ["#059669", "#022c22"]];
  const mkCh = (arr, src, off = 0) => arr.map(([name, code, alts], i) => {
    const p = PALC[(i + off) % PALC.length];
    return { id: src + "-" + i, name, code, alts: alts || 1, src, a: p[0], b: p[1] };
  });
  const FREE = mkCh([["Ulusal 1", "U1", 2], ["Haber 24", "H24"], ["Spor Bir", "SPR", 3], ["Belgesel TV", "BLG"], ["Çocuk Kanalı", "ÇCK"],
    ["Müzik Hit", "MÜZ"], ["Yerel 34", "Y34"], ["Sinema Plus", "SNM", 2], ["Ekonomi TV", "EKO"], ["Gezi Kanalı", "GZİ"],
    ["Ulusal 2", "U2"], ["Kültür TV", "KLT"], ["Haber Global", "HGL"], ["Spor İki", "SP2"]], "free");
  const EVER = mkCh([["Dizi Max", "DZM"], ["Film Seç", "FLM", 3], ["Spor Max", "SPM"], ["Belgesel Max", "BMX"], ["Aile TV", "AİL"], ["Klasikler", "KLS"]], "everywhere", 3);
  const LIVE_LABELS = { free: "Free TV", everywhere: "TV Her Yerde", add: "IPTV Ekle" };
  function channelsOf(src) {
    if (src === "free") return FREE;
    if (src === "everywhere") return S.everywhereIn ? EVER : [];
    return (S.iptv.find(l => l.id === src) || { channels: [] }).channels;
  }

  /* ---------------- phone → TV link (fire-and-forget, like the app's LAN commands) ---------------- */
  const bc = "BroadcastChannel" in window ? new BroadcastChannel("vipbox-demo") : null;
  let tvApp = null;
  function beam(done) {
    if (REDUCED || PHONE_ONLY || room.classList.contains("phone-hidden")) { done(); return; }
    const p = $("#phone-screen").getBoundingClientRect(), t = $("#tv-screen").getBoundingClientRect();
    if (!t.width) { done(); return; }
    const dot = document.createElement("div"); dot.className = "beam"; document.body.appendChild(dot);
    const from = [p.left + p.width / 2, p.top + p.height * .5], to = [t.left + t.width / 2, t.top + t.height * .45];
    const mid = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 60];
    const anim = dot.animate([
      { transform: `translate(${from[0]}px,${from[1]}px) scale(.6)`, opacity: 0 },
      { transform: `translate(${mid[0]}px,${mid[1]}px) scale(1)`, opacity: 1, offset: .5 },
      { transform: `translate(${to[0]}px,${to[1]}px) scale(1.6)`, opacity: 0 }
    ], { duration: 420, easing: "ease-in" });
    let fired = false; const fire = () => { if (!fired) { fired = true; done(); } };
    setTimeout(fire, 330); anim.onfinish = () => { dot.remove(); fire(); };
  }
  function send(cmd) { if (PHONE_ONLY) { if (bc) bc.postMessage(cmd); } else beam(() => { if (!tvApp) return; startDemo(); tvApp.command(cmd); }); }
  function discover(cb) {
    if (!PHONE_ONLY) { setTimeout(() => cb([{ id: "salon", name: "Salon TV" }]), 600); return; }
    if (!bc) { cb([]); return; }
    let found = false; const on = e => { if (e.data && e.data.type === "pong") found = true; };
    bc.addEventListener("message", on); bc.postMessage({ type: "ping" });
    setTimeout(() => { bc.removeEventListener("message", on); cb(found ? [{ id: "salon", name: "Salon TV" }] : []); }, 700);
  }

  /* =====================================================================
     One renderer for both devices, like the Android app: the layout follows the screen width.
     ===================================================================== */
  function createApp(root, TV) {
    const W = TV ? 960 : 392;
    const st = {
      loggedIn: true, tab: 0, filterPage: false, filters: { media: null, genre: null, country: null, period: null }, group: 0,
      searchOpen: false, q: "", detail: null, dialog: null, d: {}, liveSource: "free", liveQuery: "", liveSel: null,
      hiddenButtons: new Set(), hiddenLive: new Set(), playing: null, focus: null, started: !TV, hinted: false, vol: 8
    };
    root.innerHTML = `<div class="scr"></div><div class="atoast"></div>${TV ? `<div class="vol"><div class="vt"><i></i></div>${SVG.vol}</div>` : ""}`;
    const scr = root.querySelector(".scr"), toastEl = root.querySelector(".atoast");
    let cur = null, lastKey = "", toastT;
    function toast(msg, ms = 2200) { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), ms); }

    /* ----- header ----- */
    const NAV = [["tab:0", "Yeniler", IMG("recently_added")], ["filters", "Keşfet", SVG.filters], ["tab:1", "Favoriler", IMG("favorites")],
      ["tab:2", "Geçmiş", IMG("history")], ["tab:3", "Canlı TV", IMG("live_tv")]];
    const visibleIds = () => [...NAV.map(n => n[0]), "search"].filter(id => !st.hiddenButtons.has(id));
    function fieldHTML(k, placeholder, value, name, type = "text") {
      return `<div class="field" data-f data-k="${k}" data-act="type"><input data-in="${name}" type="${type}" placeholder="${h(placeholder)}" value="${h(value)}" autocomplete="off"${TV ? ' tabindex="-1"' : ""}></div>`;
    }
    function headerHTML() {
      if (st.searchOpen) return `<div class="hdr">${fieldHTML("search-field", "Video ara…", st.q, "q")}</div>`;
      const vis = visibleIds(), gap = TV ? 12 : 8, cw = W - (TV ? 48 : 24);
      const tabs = vis.filter(i => i !== "search").length, fixed = vis.length - tabs + 1;
      const tw = tabs ? (cw - 52 * fixed - gap * (vis.length)) / tabs : cw;
      const label = tw >= 112;
      let out = "";
      for (const [id, text, icon] of NAV) {
        if (!vis.includes(id)) continue;
        const on = id === "filters" ? st.filterPage : (+id.slice(4) === st.tab && !st.filterPage && !(st.searchOpen && st.q));
        out += `<div class="btn${on ? " primary" : ""}" data-f data-k="${id}" data-act="nav" data-arg="${id}" title="${text}">${icon}${label ? `<span class="lbl">${text}</span>` : ""}</div>`;
      }
      if (vis.includes("search")) out += `<div class="btn sq" data-f data-k="search" data-act="search" title="Video ara">${IMG("search")}</div>`;
      out += `<div class="btn sq" data-f data-k="settings" data-act="dialog" data-arg="settings" title="Ayarlar">${SVG.settings}</div>`;
      return `<div class="hdr${tw < 160 ? " tight" : ""}">${out}</div>`;
    }

    /* ----- catalogue ----- */
    const columns = () => Math.max(2, Math.min(6, Math.floor((W - (TV ? 48 : 24) + 18) / 180)));
    const cardHeight = () => ((540 - 40 - 52 - 5) - 20) / 1.25;
    const metaText = t => t.media + " / " + t.genres.join(", ");
    const artHTML = t => `<div class="art" style="--a:${t.a};--b:${t.b}"><small>${h(t.genres[0])}</small><b>${h(t.name)}</b></div>`;
    function cardHTML(t) {
      return `<div class="card" data-f data-k="v:${t.id}" data-act="open" data-arg="${t.id}" data-long="favorite">
        <div class="pbox">${artHTML(t)}<span class="year">${t.year}</span></div>
        <div><div class="t">${h(t.name)}</div><div class="m">${h(metaText(t))}</div><div class="m">${isFav(t.id) ? "♥ · " : ""}${t.count} Video</div></div></div>`;
    }
    function gridHTML(list) {
      if (!list.length) return `<div class="empty">Gösterilecek video bulunamadı.</div>`;
      return `<div class="grid scroll" data-sk="grid" style="grid-template-columns:repeat(${columns()},minmax(0,1fr));${TV ? `grid-auto-rows:${cardHeight()}px` : ""}">${list.map(cardHTML).join("")}</div>`;
    }
    const optLabel = (opts, v) => (opts.find(o => o[0] === v) || opts[0])[1];
    function filterToolbarHTML() {
      return `<div class="ftool"><div class="frow">${FILTERS.map(([id, label, opts]) =>
        `<div class="fsel"><span class="fl">${label}</span><div class="btn${st.filters[id] ? " primary" : ""}" data-f data-k="filter:${id}" data-act="picker" data-arg="${id}"><span class="lbl">${h(optLabel(opts, st.filters[id]))} ▾</span></div></div>`).join("")}</div></div>`;
    }
    const groupsHTML = () => `<div class="groups">${S.groups.map((g, i) => `<div class="btn${st.group === i ? " primary" : ""}" data-f data-k="group:${i}" data-act="group" data-arg="${i}"><span class="lbl">${h(g)}</span></div>`).join("")}</div>`;

    /* ----- detail ----- */
    function detailHTML() {
      const t = byId(st.detail), pb = S.pb[t.id], cont = pb && pb.pos > 0;
      const info = `<div class="dinfo scroll" data-sk="dinfo">
          <div class="dhead" data-f data-k="detail-info"><div class="dposter"><div class="fit">${artHTML(t)}<span class="year">${t.year}</span></div></div>
            <div><div class="dt">${h(t.name)}</div><div class="ds">${h(metaText(t))}\n${t.count} Video</div></div></div>
          <div class="btn" data-f data-k="favorite" data-act="fav" data-long="favorite" data-arg="${t.id}"><span class="lbl">${isFav(t.id) ? "♥ Favoriden çıkar" : "♡ Favoriye ekle"}</span></div>
          <div class="btn" data-f data-k="more" data-act="dialog" data-arg="more"><span class="lbl">Daha Fazla</span></div>
          <p class="desc" data-f data-k="detail-description">${h(DESC[t.genres[0]])}</p></div>`;
      const eps = `<div class="eps">${cont ? `<div class="btn primary" data-f data-k="continue" data-act="play" data-arg="${pb.ep}:${pb.pos}"><span class="lbl wrap">▶ Devam et · ${clock(pb.pos)}\n${pb.ep + 1}. ${h(t.eps[pb.ep])}</span></div>` : ""}
          <div class="eplist scroll" data-sk="eps">${t.eps.map((e, i) => `<div class="btn start${pb && pb.ep === i ? " green" : ""}" data-f data-k="ep:${i}" data-act="play" data-arg="${i}:${pb && pb.ep === i ? pb.pos : 0}" data-long="playstart"><span class="lbl">${i + 1}. ${h(e)}</span></div>`).join("")}
          <div class="btn" data-f data-k="refresh" data-act="refresh"><span class="lbl">Listeyi Güncelle</span></div></div></div>`;
      return `<div class="detail">${info}${eps}</div>`;
    }

    /* ----- live ----- */
    function liveButtons() {
      const b = [];
      if (!st.hiddenLive.has("free")) b.push(["free", "Free TV"]);
      if (!st.hiddenLive.has("everywhere")) b.push(["everywhere", "TV Her Yerde"]);
      if (!st.hiddenLive.has("add")) { S.iptv.forEach(l => b.push([l.id, l.name])); b.push(["add", "IPTV Ekle"]); }
      return b;
    }
    const liveToolbar = () => !st.hiddenLive.has("add") || (!st.hiddenLive.has("free") && !st.hiddenLive.has("everywhere"));
    function liveSelected() {
      const avail = liveButtons().map(b => b[0]).filter(x => x !== "add");
      if (!avail.includes(st.liveSource)) st.liveSource = avail[0] || "";
      return st.liveSource;
    }
    function chlistHTML() {
      const list = channelsOf(st.liveSource), q = st.liveQuery.trim().toLocaleLowerCase("tr");
      return `<div class="chlist scroll" data-sk="ch:${st.liveSource}">${list.map((c, i) => c.name.toLocaleLowerCase("tr").includes(q) ? `<div class="btn${st.liveSel === c.id ? " green" : ""}" data-f data-k="ch:${c.id}" data-act="channel" data-arg="${c.id}"><span class="num">${i + 1}.</span><span class="clogo"><i style="--a:${c.a};--b:${c.b}">${h(c.code)}</i></span><span class="lbl">${h(c.name)}</span></div>` : "").join("")}</div>`;
    }
    function liveHTML() {
      const src = liveSelected(), b = liveButtons();
      let out = "";
      if (liveToolbar()) out += `<div class="srcbar">${b.map(([id, label]) => `<div class="btn${id === src ? " primary" : ""}" data-f data-k="live-source:${id}" data-act="${id === "add" ? "dialog" : "source"}" data-arg="${id === "add" ? "iptv-add" : id}"><span class="lbl">${h(label)}</span></div>`).join("")}${src !== "free" && src !== "everywhere" && src ? `<div class="btn" data-f data-k="iptv-delete" data-act="dialog" data-arg="iptv-delete"><span class="lbl">Sil</span></div>` : ""}</div>`;
      if (!liveToolbar() && !src) return out + `<div class="note">Canlı TV seçenekleri kapalı.</div><div class="btn" data-f data-k="live-settings" data-act="dialog" data-arg="live-visibility">Canlı TV seçenekleri</div>`;
      if (src === "everywhere" && !S.everywhereIn) {
        return out + `<div class="livelogin scroll"><div><h3>TV Her Yerde hesabıyla giriş yapın</h3>
          ${fieldHTML("live-login-user", "TV Her Yerde kullanıcı adı", "", "evu")}${fieldHTML("live-login-password", "Parola", "", "evp", "password")}
          <div class="btn primary" data-f data-k="live-login" data-act="ev-login"><span class="lbl">Giriş yap</span></div>
          <div class="note">Giriş bilgileriniz bu cihazın güvenli deposunda saklanır; oturum gerektiğinde otomatik yenilenir. Çıkış yaptığınızda silinir. Elle girişte cihaz sınırı doluysa en eski cihazın oturumu kapatılır.</div>
          <div class="note" style="color:#c4b5fd">Demo: bilgiler hiçbir yere gönderilmez.</div>
          <div class="btn" data-f data-k="live-close" data-act="nav" data-arg="tab:0"><span class="lbl">Kapat</span></div></div></div>`;
      }
      if (!src) return out + `<div class="note">IPTV Ekle ile bir liste ekleyin.</div>`;
      return out + fieldHTML("channel-search", "Kanal ara…", st.liveQuery, "lq") + chlistHTML();
    }

    /* ----- player (Media3 style controls) ----- */
    const ib = (k, icon, cls = "", act = "pbtn") => `<button class="ib ${cls}" data-f data-k="p:${k}" data-act="${act}" data-arg="${k}" aria-label="${k}">${SVG[icon]}</button>`;
    function playerHTML() {
      const p = st.playing, live = p.live, c = live ? p.ch : byId(p.id);
      const extra = live ? `<button class="tbtn" data-f data-k="p:streams" data-act="pbtn" data-arg="streams">Yayınlar</button><button class="tbtn" data-f data-k="p:channels" data-act="pbtn" data-arg="channels">Kanal listesi</button>`
        : (p.ep > 0 ? ib("prev", "prev", "sm") : "") + (p.ep < c.eps.length - 1 ? ib("next", "next", "sm") : "");
      let out = `<div class="player"><div class="vid">${sceneHTML(c.a, c.b, p.paused)}</div><div class="tap" data-act="ptap"></div><div class="subs"></div>
        ${p.loading ? `<div class="loadingv"><div class="spin"></div></div>` : ""}
        ${p.notice ? `<div class="pnotice">${h(p.notice)}</div>` : ""}<div class="lnotice" hidden></div>
        <div class="ctl${p.ctl ? " show" : ""}" data-act="ctlbg">
          <div class="cmid">${live ? "" : ib("rew", "rew")}${ib("toggle", p.paused ? "play" : "pause", "big")}${live ? "" : ib("ffw", "ffw")}</div>
          <div class="cbot">${live ? "" : `<div class="tbar"><i></i><b></b></div>`}<div class="crow"><span class="ctime"></span><span class="sp"></span>${extra}${ib("cc", "cc", "sm")}${ib("audio", "gear", "sm")}</div></div></div>
        ${live ? "" : `<div class="seekonly"><div class="tbar"><i></i><b></b></div></div>`}`;
      if (p.quick) out += `<div class="qpanel" data-act="qclose"><div class="scroll">${channelsOf(p.ch.src).map((ch, i) => `<div class="btn${ch.id === p.ch.id ? " green" : ""}" data-f data-k="q:${ch.id}" data-act="qchannel" data-arg="${ch.id}"><span class="num">${i + 1}.</span><span class="clogo"><i style="--a:${ch.a};--b:${ch.b}">${h(ch.code)}</i></span><span class="lbl">${h(ch.name)}</span></div>`).join("")}</div></div>`;
      if (p.opening) out += `<div class="opening"><div><div style="font-size:18px">${h(live ? p.ch.name : c.name)}</div><div style="font-size:13px;color:#aaa9b8">${live ? "" : h(c.eps[p.ep])}</div><div class="spin"></div></div></div>`;
      return out + `</div>`;
    }
    const sceneHTML = (a, b, paused) => `<div class="scene${paused ? " paused" : ""}" style="--a:${a};--b:${b}"><div class="sun"></div><div class="hill h1"></div><div class="hill h2"></div><div class="bird"></div></div>`;
    function playerUpdate() {
      const p = st.playing; if (!p) return;
      const time = root.querySelector(".ctime");
      if (p.live) { if (time) time.innerHTML = `<span style="color:#ef4444">●</span> CANLI`; return; }
      const w = (p.pos / p.dur * 100) + "%";
      root.querySelectorAll(".tbar").forEach(bar => { bar.querySelector("i").style.width = w; bar.querySelector("b").style.left = w; });
      if (time) time.innerHTML = `${clock(p.pos)} <span>/ ${clock(p.dur)}</span>`;
      const sub = root.querySelector(".subs");
      if (sub) sub.textContent = p.cc ? SUBS[Math.floor(p.pos / 4) % SUBS.length][p.cc - 1] : "";
    }

    /* ----- dialogs ----- */
    function dialogHTML() {
      const d = st.dialog, D = st.d;
      const simple = (title, body, compact) => `<div class="dlg-bg" data-act="dlg-bg"><div class="dlg${compact ? " compact" : ""}"><h2>${h(title)}</h2>${body}</div></div>`;
      const btn = (k, text, act, arg = "", cls = "") => `<div class="btn ${cls}" data-f data-k="${k}" data-act="${act}" data-arg="${h(arg)}"><span class="lbl">${h(text)}</span></div>`;
      const cancel = (cls = "") => btn("cancel", "Vazgeç", "close", "", cls);
      const chk = (k, text, on, act, arg) => `<div class="btn chkrow" data-f data-k="${k}" data-act="${act}" data-arg="${arg}"><span class="chk${on ? " on" : ""}"></span><span class="lbl">${h(text)}</span></div>`;
      switch (d) {
        case "settings":
          return simple("Ayarlar (demo)", btn("settings:visibility", "Düğme görünürlüğü", "dialog", "visibility") + btn("settings:live-visibility", "Canlı TV seçenekleri", "dialog", "live-visibility")
            + btn("settings:reset", "Canlı TV sıralamalarını sıfırla", "dialog", "live-order-reset") + btn("settings:contact", "İletişim", "dialog", "contact")
            + btn("settings:logout", "Çıkış yap", "dialog", "logout") + `<div class="ver">Sürüm 1.0.87 · demo</div>`);
        case "visibility":
          return simple("Düğme görünürlüğü", `<div class="note">Üst menüde gösterilecek düğmeler</div>` + [...NAV.map(n => [n[0], n[1]]), ["search", "Arama"]]
            .map(([id, label]) => chk("visibility:" + id, label, !st.hiddenButtons.has(id), "toggle-button", id)).join(""));
        case "live-visibility":
          return simple("Canlı TV seçenekleri", Object.entries(LIVE_LABELS).map(([id, label]) => chk("live-visibility:" + id, label, !st.hiddenLive.has(id), "toggle-live", id)).join(""));
        case "live-order-reset":
          return simple("Canlı TV sıralamalarını sıfırla", `<div class="note">Bu hesabın Free TV, TV Her Yerde ve kişisel IPTV kanal sıralamaları varsayılana dönecek. Kanallar ve eklediğiniz listeler korunur.</div>`
            + (D.msg ? `<div class="note">${h(D.msg)}</div>` : "") + btn("live-order-reset:confirm", "Sıfırla", "reset-orders", "", "primary") + btn("live-order-reset:cancel", "Vazgeç", "dialog", "settings"));
        case "contact":
          return simple("İletişim", `<div class="note">Mesajınızı bize iletin (20–1000 karakter).</div>${fieldHTML("contact:content", "Mesajınız", D.text || "", "contact")}
            <div class="note" style="font-size:12px">${(D.text || "").trim().length}/1000 karakter</div>${D.msg ? `<div class="note">${h(D.msg)}</div>` : ""}${btn("contact:send", "Gönder", "contact-send", "", "primary")}`);
        case "logout":
          return simple("Çıkış", `<div>Hesabınızdan çıkmak istiyor musunuz?</div>${btn("logout:yes", "Evet, çıkış yap", "logout", "", "primary")}${cancel()}`);
        case "favorite": {
          const t = byId(D.id);
          return simple("Favori grubu", btn("poster-more", "Daha Fazla (TMDB)", "dialog", "more", "small") + "<hr>"
            + S.groups.map((g, i) => btn("favorite-group:" + i, g, "fav-group", i, "small" + (S.fav[t.id] === i ? " primary" : ""))).join("")
            + (isFav(t.id) ? btn("favorite-remove", "Favoriden çıkar", "fav-remove", "", "small") : "") + cancel("small"), true);
        }
        case "playstart":
          return simple("Oynat", btn("play-start:begin", "Baştan oynat", "play-begin", "", "primary")
            + (TV ? "" : btn("play-on-device", "Cihazda oynat", "devices", "play") + btn("device-control", "Cihaz kontrol", "devices", "control")) + cancel());
        case "devices":
          return simple(D.control ? "Hangi cihazı kontrol etmek istiyorsunuz?" : "Hangi cihazda oynatmak istiyorsunuz?",
            (D.busy ? `<div class="note">İşlem yapılıyor…</div>` : "") + (D.notice ? `<div class="note">${D.notice}</div>` : "")
            + (D.list || []).map(dev => btn("device:" + dev.id, dev.name, "device", dev.id)).join("") + (D.busy ? "" : btn("devices:refresh", "Yenile", "devices", D.control ? "control" : "play")));
        case "control":
          return `<div class="dlg-bg" data-act="dlg-bg"><div class="dlg"><h2>Cihaz kontrol · ${h(D.name)}</h2>
            <div class="row"><button class="ctlbtn" data-f data-k="control:back" data-rk="back">−10 sn</button><button class="ctlbtn" data-f data-k="control:pause" data-rk="pause">Start/Stop</button><button class="ctlbtn" data-f data-k="control:forward" data-rk="forward">+10 sn</button></div>
            <div class="row"><button class="ctlbtn" data-f data-k="control:subtitle" data-rk="subtitle">CC</button><button class="ctlbtn" data-f data-k="control:audio" data-rk="audio">Dil</button></div>
            <div class="row"><button class="ctlbtn" data-f data-k="control:volume-down" data-rk="vdown">Ses −</button><button class="ctlbtn" data-f data-k="control:volume-up" data-rk="vup">Ses +</button></div></div></div>`;
        case "iptv-add": {
          const f = D.form || (D.form = { kind: "m3u" }); const m3u = f.kind === "m3u";
          return simple("IPTV Ekle", `<div class="row">${btn("iptv-m3u", "M3U / M3U8", "iptv-kind", "m3u", m3u ? "primary" : "")}${btn("iptv-xtream", "Xtream giriş", "iptv-kind", "xtream", m3u ? "" : "primary")}</div>`
            + fieldHTML("iptv-name", "Liste adı", f.name || "", "f:name") + fieldHTML("iptv-url", m3u ? "M3U liste URL" : "Xtream sunucu URL", f.url || "", "f:url")
            + fieldHTML("iptv-user", m3u ? "Kullanıcı adı (isteğe bağlı HTTP giriş)" : "Kullanıcı adı", f.user || "", "f:user")
            + fieldHTML("iptv-password", "Parola", f.pass || "", "f:pass", "password") + fieldHTML("iptv-epg", "XMLTV EPG URL (isteğe bağlı)", f.epg || "", "f:epg")
            + `<div class="note" style="font-size:13px">Live TV, VOD ve Catch-up TV sağlayıcınızın sunduğu içeriklerle çalışır. Listeleriniz ve kanal sıralarınız hesabınızda saklanır.</div>`
            + `<div class="note" style="font-size:13px;color:#c4b5fd">Demo: bağlantı kurulmaz, örnek kanallar eklenir.</div>`
            + btn("iptv-save", D.busy ? "Liste doğrulanıyor…" : "Doğrula ve ekle", "iptv-save", "", "primary") + cancel());
        }
        case "iptv-delete":
          return simple("IPTV listesini sil",`<div>Bu IPTV listesi hesabınızdan silinsin mi?</div>${btn("iptv-delete:yes", "Sil", "iptv-delete")}${cancel()}`);
        case "more": {
          const t = byId(D.id || st.detail);
          return simple(t.name, `<div class="note">${t.year} · ${h(metaText(t))}</div><div style="font-size:16px;color:#ddd6fe">Özet</div><div class="note" style="font-size:15px">${h(DESC[t.genres[0]])}</div>
            <div style="font-size:16px;color:#ddd6fe">Oyuncular</div><div class="note">Uygulamada TMDB'den oyuncu, ekip ve fotoğraflar gösterilir. Demo bu bilgileri içermez.</div>${btn("more:close", "Kapat", "close")}`);
        }
        case "picker": case "track": {
          const opts = d === "track" ? D.opts : FILTERS.find(f => f[0] === D.id)[2], title = d === "track" ? D.title : FILTERS.find(f => f[0] === D.id)[1];
          const value = d === "track" ? D.value : st.filters[D.id];
          return `<div class="dlg-bg" data-act="dlg-bg"><div class="picker"><h2>${h(title)}</h2><div class="list scroll">${opts.map(([k, label], i) =>
            `<div class="btn${k === value ? " primary" : ""}" data-f data-k="opt:${i}" data-act="pick" data-arg="${i}"><span class="lbl">${h(label)}</span></div>`).join("")}</div></div></div>`;
        }
      }
      return "";
    }

    /* ----- login ----- */
    const loginHTML = () => `<div class="login"><div><img src="assets/icons/vipbox_logo.png" alt="VIPBox"><h1>Hoş geldiniz</h1>
      ${fieldHTML("login-user", "Kullanıcı adı", "", "lu")}${fieldHTML("login-password", "VIPDepo şifresi", "", "lp", "password")}
      <div class="btn primary" data-f data-k="login" data-act="login"><span class="lbl">Giriş yap</span></div>
      <div class="note">Hesabınız bu cihazda otomatik hatırlanır.</div><div class="note" style="color:#c4b5fd">Demo: herhangi bir değerle giriş yapılır, bilgiler gönderilmez.</div></div></div>`;

    /* ----- render ----- */
    function bodyHTML() {
      if (st.detail) return detailHTML();
      if (st.filterPage) return filterToolbarHTML() + `<div class="body" style="gap:0">${gridHTML(applyFilters(st.filters))}</div>`;
      if (st.searchOpen && st.q.trim()) return gridHTML(search(st.q));
      if (st.tab === 3) return liveHTML();
      if (st.tab === 1) return groupsHTML() + `<div class="body" style="gap:0">${gridHTML(TITLES.filter(t => S.fav[t.id] === st.group))}</div>`;
      if (st.tab === 2) return gridHTML(S.hist.map(byId));
      return gridHTML(TITLES);
    }
    function viewKey() { return [st.loggedIn, st.playing ? "p" : "", st.detail, st.filterPage, st.searchOpen, st.tab, st.group, st.liveSource].join("|"); }
    function render() {
      const key = viewKey(), saved = {};
      scr.querySelectorAll("[data-sk]").forEach(s => { saved[s.dataset.sk] = s.scrollTop; });
      const dlgScroll = scr.querySelector(".dlg, .picker .list"); const dlgTop = dlgScroll ? dlgScroll.scrollTop : 0;
      let html;
      if (!st.loggedIn) html = loginHTML();
      else if (st.playing) html = playerHTML();
      else html = `<div class="main">${headerHTML()}<div class="body">${bodyHTML()}</div></div>`;
      if (st.dialog) html += dialogHTML();
      if (!TV && !(st.playing)) { const d = new Date(); html += `<div class="sbar"><span>${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}</span>${STATUS_ICONS}</div>`; }
      scr.innerHTML = html; cur = null;
      if (key === lastKey) {
        scr.querySelectorAll("[data-sk]").forEach(s => { if (s.dataset.sk in saved) { s.style.scrollBehavior = "auto"; s.scrollTop = saved[s.dataset.sk]; s.style.scrollBehavior = ""; } });
        const ds = scr.querySelector(".dlg, .picker .list"); if (ds) ds.scrollTop = dlgTop;
      }
      lastKey = key;
      if (st.playing) playerUpdate();
      if (st.dialog === "control") bindControl();
      if (!TV) bindSwipe();
      if (TV) restoreFocus();
    }
    subs.push(() => {
      if (st.playing && !st.dialog) return;
      const a = document.activeElement; if (a && root.contains(a) && a.matches("input")) return;
      render();
    });

    /* ----- TV focus (remote control) ----- */
    function scope() {
      const d = scr.querySelector(".dlg, .picker"); if (d) return d;
      if (st.playing) return scr.querySelector(".qpanel") || (st.playing.ctl ? scr.querySelector(".ctl") : null);
      return scr;
    }
    function reveal(el, instant) {
      const sc = el.closest(".scroll"); if (!sc) return;
      const r = el.getBoundingClientRect(), s = sc.getBoundingClientRect(), pad = Math.min(r.height * .15, s.height * .05);
      let d = 0;
      if (r.top < s.top + pad) d = r.top - s.top - pad; else if (r.bottom > s.bottom - pad) d = r.bottom - s.bottom + pad;
      if (d) sc.scrollTo({ top: sc.scrollTop + d / scale(), behavior: instant || REDUCED ? "auto" : "smooth" });
    }
    const scale = () => root.getBoundingClientRect().width / W || 1;
    function focusEl(el, scroll = true, instant = false) {
      if (!el) return;
      if (cur && cur !== el) cur.classList.remove("tvf");
      cur = el; el.classList.add("tvf"); st.focus = el.dataset.k;
      if (scroll) reveal(el, instant);
    }
    function defaultFocus() {
      if (st.dialog === "picker" || st.dialog === "track") return ".picker .btn.primary";
      if (st.dialog) return ".dlg [data-f]";
      if (st.playing) return st.playing.quick ? ".qpanel .btn.green" : '[data-k="p:toggle"]';
      if (!st.loggedIn) return '[data-k="login-user"]';
      if (st.detail) return '[data-k="continue"], [data-k="ep:0"]';
      if (st.tab === 3 && !st.filterPage && !st.searchOpen) return ".srcbar .btn.primary, [data-f]";
      return ".hdr .btn.primary, .hdr [data-f]";
    }
    function restoreFocus() {
      const sc = scope(); if (!sc) { if (cur) cur.classList.remove("tvf"); cur = null; return; }
      let el = st.focus && sc.querySelector(`[data-k="${CSS.escape(st.focus)}"]`);
      if (!el) el = sc.querySelector(defaultFocus()) || sc.querySelector("[data-f]");
      cur = null; if (el) focusEl(el, true, true);
    }
    function move(dir) {
      const sc = scope(); if (!sc) return;
      const els = [...sc.querySelectorAll("[data-f]")].filter(e => e.getClientRects().length && !e.closest("[hidden]"));
      if (!els.length) return;
      if (!cur || !sc.contains(cur)) { focusEl(sc.querySelector(defaultFocus()) || els[0]); return; }
      const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
      let best = null, bestScore = Infinity;
      for (const e of els) {
        if (e === cur) continue;
        const b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
        let main, gap, off;
        if (dir === "left" || dir === "right") {
          main = dir === "left" ? a.left - b.right : b.left - a.right;
          if ((dir === "left" ? ax - bx : bx - ax) <= 2) continue;
          gap = Math.max(0, Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom)); off = Math.abs(by - ay);
        } else {
          main = dir === "up" ? a.top - b.bottom : b.top - a.bottom;
          if ((dir === "up" ? ay - by : by - ay) <= 2) continue;
          gap = Math.max(0, Math.max(a.left, b.left) - Math.min(a.right, b.right)); off = Math.abs(bx - ax);
        }
        const score = Math.max(0, main) + gap * 4 + off * .15;
        if (score < bestScore) { bestScore = score; best = e; }
      }
      if (best) focusEl(best);
    }

    /* ----- actions ----- */
    function openDialog(name, d = {}) { st.dialog = name; st.d = d; st.focus = null; render(); }
    function closeDialog() {
      const back = st.dialog === "picker" ? "filter:" + st.d.id : st.d.returnFocus || null;
      st.dialog = null; st.d = {}; st.focus = back; render();
    }
    function nav(id) {
      st.detail = null; st.searchOpen = false; st.q = "";
      if (id === "filters") { st.filterPage = true; }
      else { st.filterPage = false; st.tab = +id.slice(4); }
      st.focus = id; render();
    }
    function readForm() {
      const f = st.d.form;
      scr.querySelectorAll("input[data-in^='f:']").forEach(i => { const k = i.dataset.in.slice(2); f[k === "pass" ? "pass" : k] = i.value; });
    }
    function startPlay(id, ep, pos) {
      const t = byId(id);
      st.playing = { live: false, id, ep: +ep, pos: Math.min(+pos || 0, t.dur - 30), dur: t.dur, paused: false, cc: 1, audio: 0, ctl: false, opening: true, savedAt: 0 };
      st.dialog = null; st.focus = null; render();
      const p = st.playing;
      setTimeout(() => { if (st.playing === p) { p.opening = false; if (!st.dialog) render(); else scr.querySelector(".opening")?.remove(); showCtl(3000); } }, 700);
    }
    function playChannel(ch) {
      st.liveSel = ch.id;
      st.playing = { live: true, ch, paused: false, cc: 0, audio: 0, ctl: false, opening: true, quick: false };
      st.dialog = null; st.focus = null; render();
      const p = st.playing;
      setTimeout(() => {
        if (st.playing !== p) return;
        p.opening = false;
        if (ch.alts > 1) { p.loading = true; p.notice = "Alternatif 1/" + ch.alts; render();
          setTimeout(() => { if (st.playing !== p) return; p.notice = "Alternatif 2/" + ch.alts; render();
            setTimeout(() => { if (st.playing !== p) return; p.loading = false; render();
              setTimeout(() => { if (st.playing === p) { p.notice = null; render(); } }, 2500); }, 900); }, 1100);
        } else render();
      }, 600);
    }
    function exitPlayer() {
      const p = st.playing; if (!p) return;
      if (!p.live) { savePlayback(p.id, p.ep, p.pos); st.focus = "continue"; }
      st.playing = null; render(); changed();
    }
    let ctlTimer;
    function showCtl(ms = 4000) {
      const p = st.playing; if (!p) return;
      p.ctl = true; const c = scr.querySelector(".ctl"); if (c) c.classList.add("show");
      if (TV && (!cur || !scr.querySelector(".ctl").contains(cur))) { st.focus = "p:toggle"; restoreFocus(); }
      clearTimeout(ctlTimer); ctlTimer = setTimeout(() => { if (st.playing === p && !p.paused && !st.dialog) hideCtl(); }, ms);
    }
    function hideCtl() { const p = st.playing; if (!p) return; p.ctl = false; scr.querySelector(".ctl")?.classList.remove("show"); if (TV) { if (cur) cur.classList.remove("tvf"); cur = null; } }
    let seekT;
    function seek(d, remote) {
      const p = st.playing; if (!p || p.live) return;
      p.pos = Math.max(0, Math.min(p.dur - 1, p.pos + d)); playerUpdate();
      if (!p.ctl || remote) { const s = scr.querySelector(".seekonly"); if (s) { s.classList.add("show"); clearTimeout(seekT); seekT = setTimeout(() => s.classList.remove("show"), 2000); } }
    }
    function togglePause() {
      const p = st.playing; if (!p) return; p.paused = !p.paused;
      scr.querySelector(".scene")?.classList.toggle("paused", p.paused);
      const b = scr.querySelector('[data-k="p:toggle"]'); if (b) b.innerHTML = SVG[p.paused ? "play" : "pause"];
      if (p.paused && !p.live) savePlayback(p.id, p.ep, p.pos);
    }
    let langT;
    function languageNotice() {
      const p = st.playing, n = scr.querySelector(".lnotice"); if (!n) return;
      n.textContent = `Dil: ${AUDIO[p.audio]}\nAltyazı: ${CC[p.cc]}`; n.hidden = false;
      clearTimeout(langT); langT = setTimeout(() => { n.hidden = true; }, 3000);
    }
    let volT;
    function volume(d) {
      const v = root.querySelector(".vol"); if (!v) return;
      st.vol = Math.max(0, Math.min(15, st.vol + d)); v.querySelector("i").style.height = (st.vol / 15 * 100) + "%";
      v.classList.add("show"); clearTimeout(volT); volT = setTimeout(() => v.classList.remove("show"), 1500);
    }
    function openDevices(control, payload) {
      const D = { control, busy: true, list: [], payload };
      openDialog("devices", D);
      discover(list => {
        if (st.dialog !== "devices" || st.d !== D) return;
        D.busy = false; D.list = list;
        if (!list.length) D.notice = PHONE_ONLY ? 'Aynı ağda VIPBox açık bir cihaz bulunamadı. <a href="./" target="_blank" rel="noopener" style="color:#c4b5fd">Televizyonu başka bir sekmede açın.</a>' : "Aynı ağda VIPBox açık bir cihaz bulunamadı.";
        if (control && list.length === 1) { openDialog("control", { name: list[0].name }); return; }
        render();
      });
    }

    function act(name, arg, el, e) {
      switch (name) {
        case "nav": nav(arg); break;
        case "search": st.searchOpen = true; st.q = ""; st.focus = "search-field"; render(); if (!TV) scr.querySelector('[data-in="q"]')?.focus(); break;
        case "dialog": openDialog(arg, { id: st.d && st.d.id, returnFocus: st.focus }); break;
        case "close": closeDialog(); break;
        case "dlg-bg": if (e.target === el) closeDialog(); break;
        case "type": { const i = el.querySelector("input"); if (i) { i.focus(); i.setSelectionRange?.(i.value.length, i.value.length); } break; }
        case "open":
          st.detail = arg; st.focus = null; render(); const dinfo = scr.querySelector(".dinfo"); if (dinfo) dinfo.scrollTop = 0;
          if (!TV && !st.hinted) { st.hinted = true; toast("İpucu: bir bölüme uzun basın → Cihazda oynat / Cihaz kontrol", 4200); }
          break;
        case "fav": if (isFav(arg)) delete S.fav[arg]; else S.fav[arg] = 0; changed(); break;
        case "refresh": toast("Bölüm listesi güncel"); break;
        case "play": { const [ep, pos] = arg.split(":"); startPlay(st.detail, ep, pos); break; }
        case "picker": openDialog("picker", { id: arg }); break;
        case "pick": {
          const i = +arg;
          if (st.dialog === "track") { const D = st.d; D.apply(i); st.dialog = null; st.d = {}; render(); if (TV) showCtl(); }
          else { st.filters[st.d.id] = FILTERS.find(f => f[0] === st.d.id)[2][i][0]; closeDialog(); }
          break;
        }
        case "group": st.group = +arg; st.focus = "group:" + arg; render(); break;
        case "source": st.liveSource = arg; st.liveQuery = ""; st.focus = "live-source:" + arg; render(); break;
        case "channel": playChannel(channelsOf(st.liveSource).find(c => c.id === arg)); break;
        case "ev-login": S.everywhereIn = true; st.focus = null; changed(); break;
        case "toggle-button":
          if (st.hiddenButtons.has(arg)) st.hiddenButtons.delete(arg); else if (visibleIds().length > 1) st.hiddenButtons.add(arg);
          st.focus = "visibility:" + arg; render(); break;
        case "toggle-live":
          if (st.hiddenLive.has(arg)) st.hiddenLive.delete(arg); else st.hiddenLive.add(arg);
          st.focus = "live-visibility:" + arg; render(); break;
        case "reset-orders": st.d.msg = "Canlı TV sıralamaları sıfırlandı."; render(); break;
        case "contact-send": {
          const v = (scr.querySelector('[data-in="contact"]') || {}).value || ""; st.d.text = v;
          st.d.msg = v.trim().length < 20 ? "Mesaj en az 20 karakter olmalı." : "Demo: mesaj gönderilmez. Uygulamada mesajınız yöneticiye iletilir.";
          render(); break;
        }
        case "logout": st.dialog = null; st.loggedIn = false; st.focus = null; render(); break;
        case "login": st.loggedIn = true; st.tab = 0; st.detail = null; st.focus = null; render(); break;
        case "fav-group": S.fav[st.d.id] = +arg; closeDialog(); changed(); break;
        case "fav-remove": delete S.fav[st.d.id]; closeDialog(); changed(); break;
        case "play-begin": { const D = st.d; st.dialog = null; startPlay(st.detail, D.ep, 0); break; }
        case "devices": openDevices(arg === "control", st.d.payload || (st.dialog === "playstart" ? { id: st.detail, ep: st.d.ep, pos: st.d.pos } : null)); break;
        case "device": {
          const D = st.d, dev = D.list.find(x => x.id === arg);
          if (D.control) openDialog("control", { name: dev.name });
          else { send({ type: "play", id: D.payload.id, ep: D.payload.ep, pos: D.payload.pos }); st.dialog = null; render(); toast(dev.name + " cihazında oynatılıyor"); }
          break;
        }
        case "iptv-kind": readForm(); st.d.form.kind = arg; st.focus = "iptv-" + arg; render(); break;
        case "iptv-save": {
          readForm(); const D = st.d; D.busy = true; render();
          setTimeout(() => {
            const n = (D.form.name || "").trim() || "Listem " + (S.iptv.length + 1), id = "iptv" + (S.iptv.length + 1);
            const kinds = ["Haber", "Spor", "Film", "Dizi", "Müzik", "Çocuk", "Belgesel", "Yerel"];
            S.iptv.push({ id, name: n, channels: mkCh(kinds.map(k => [k + " " + (S.iptv.length + 1), k.slice(0, 3).toLocaleUpperCase("tr")]), id, S.iptv.length * 3 + 1) });
            st.hiddenLive.delete("add"); st.liveSource = id; st.dialog = null; st.d = {}; st.focus = "live-source:" + id; changed(); render();
          }, 900);
          break;
        }
        case "iptv-delete": S.iptv = S.iptv.filter(l => l.id !== st.liveSource); st.dialog = null; st.liveSource = "free"; changed(); render(); break;
        // player
        case "ptap": if (st.playing.ctl) hideCtl(); else showCtl(); break;
        case "ctlbg": if (e.target === el) hideCtl(); break;
        case "qclose": if (e.target === el) { st.playing.quick = false; render(); } break;
        case "qchannel": playChannel(channelsOf(st.playing.ch.src).find(c => c.id === arg)); break;
        case "pbtn": {
          const p = st.playing; showCtl();
          if (arg === "toggle") togglePause();
          else if (arg === "rew") seek(-10); else if (arg === "ffw") seek(15);
          else if (arg === "prev" || arg === "next") { savePlayback(p.id, p.ep, p.pos); startPlay(p.id, p.ep + (arg === "next" ? 1 : -1), 0); }
          else if (arg === "cc") openDialog("track", { title: "Altyazı", opts: CC.map((c, i) => [i, c]), value: p.cc, apply: i => { p.cc = i; } });
          else if (arg === "audio") openDialog("track", { title: "Ses", opts: AUDIO_LONG.map((c, i) => [i, c]), value: p.audio, apply: i => { p.audio = i; } });
          else if (arg === "channels") { p.quick = true; st.focus = null; render(); }
          else if (arg === "streams") { const n = p.ch.alts; openDialog("track", { title: "Alternatif yayınlar", opts: Array.from({ length: n }, (_, i) => [i, p.ch.name + (n > 1 ? " · Yayın " + (i + 1) : "")]), value: n > 1 ? 1 : 0, apply: () => {} }); }
          break;
        }
      }
    }
    function long(name, arg, el) {
      if (name === "favorite") openDialog("favorite", { id: el.dataset.arg, returnFocus: st.focus });
      else if (name === "playstart") { const [ep, pos] = el.dataset.arg.split(":"); openDialog("playstart", { ep: +ep, pos: +pos, returnFocus: st.focus }); }
    }

    /* ----- pointer: click + long press ----- */
    let pressT = null, longFired = false, px = 0, py = 0;
    root.addEventListener("pointerdown", e => {
      const el = e.target.closest("[data-long]"); longFired = false;
      if (!el || !root.contains(el)) return;
      px = e.clientX; py = e.clientY;
      pressT = setTimeout(() => { pressT = null; longFired = true; if (TV && el.hasAttribute("data-f")) focusEl(el, false); long(el.dataset.long, el.dataset.arg, el); }, 550);
    });
    const cancelPress = () => { clearTimeout(pressT); pressT = null; };
    // A long press swallows only the click that ends it; if no click follows, the next tap must still work.
    const endPress = () => { cancelPress(); if (longFired) setTimeout(() => { longFired = false; }, 120); };
    // On document: the pressed element is usually replaced by the dialog before the finger lifts.
    document.addEventListener("pointerup", endPress); document.addEventListener("pointercancel", endPress);
    root.addEventListener("pointermove", e => { if (pressT && Math.hypot(e.clientX - px, e.clientY - py) > 10) cancelPress(); });
    root.addEventListener("contextmenu", e => { if (e.target.closest("[data-long]")) e.preventDefault(); });
    /* ----- press and drag to scroll lists with the mouse (touch scrolls natively) ----- */
    let drag = null, dragged = false;
    root.addEventListener("dragstart", e => e.preventDefault());
    root.addEventListener("pointerdown", e => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      const sc = e.target.closest(".scroll");
      if (!sc || !root.contains(sc) || e.target.closest("input, [data-rk]")) return;
      drag = { sc, x: e.clientX, y: e.clientY, top: sc.scrollTop, moved: false, v: 0, t: performance.now(), ly: e.clientY };
    });
    document.addEventListener("pointermove", e => {
      if (!drag) return;
      const k = scale(), dy = (e.clientY - drag.y) / k;
      if (!drag.moved) {
        if (Math.abs(dy) < 6 || drag.sc.scrollHeight <= drag.sc.clientHeight) return;
        drag.moved = true; cancelPress(); drag.sc.classList.add("dragging"); drag.sc.style.scrollBehavior = "auto";
      }
      drag.sc.scrollTop = drag.top - dy;
      const now = performance.now(), dt = now - drag.t;
      if (dt > 0) { drag.v = .7 * drag.v + .3 * (-(e.clientY - drag.ly) / k / dt); drag.t = now; drag.ly = e.clientY; }
      e.preventDefault();
    });
    const endDrag = () => {
      if (!drag) return;
      const d = drag; drag = null;
      if (!d.moved) return;
      dragged = true; setTimeout(() => { dragged = false; }, 60);
      d.sc.classList.remove("dragging");
      // Let the list glide a little after release, like a flick.
      let v = performance.now() - d.t > 80 ? 0 : d.v * 16;
      const glide = () => {
        if (Math.abs(v) < .5 || !d.sc.isConnected) { d.sc.style.scrollBehavior = ""; return; }
        d.sc.scrollTop += v; v *= .93; requestAnimationFrame(glide);
      };
      if (REDUCED) v = 0;
      requestAnimationFrame(glide);
    };
    document.addEventListener("pointerup", endDrag); document.addEventListener("pointercancel", endDrag);

    root.addEventListener("click", e => {
      if (dragged) { dragged = false; e.preventDefault(); return; }
      if (longFired) { longFired = false; e.preventDefault(); return; }
      if (swiped) { swiped = false; return; }
      const el = e.target.closest("[data-act]"); if (!el || !root.contains(el)) return;
      if (TV && el.hasAttribute("data-f")) focusEl(el, false);
      act(el.dataset.act, el.dataset.arg, el, e);
    });
    root.addEventListener("input", e => {
      const k = e.target.dataset.in;
      if (k === "q") { st.q = e.target.value; const b = scr.querySelector(".body"); if (b) { b.innerHTML = bodyHTML(); } }
      else if (k === "lq") { st.liveQuery = e.target.value; const l = scr.querySelector(".chlist"); if (l) l.outerHTML = chlistHTML(); }
      else if (k === "contact") { st.d.text = e.target.value; }
    });
    root.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.in === "q") e.target.blur(); });

    /* ----- phone: swipe the header left → right to open device control ----- */
    let swiped = false;
    function bindSwipe() {
      const hdr = scr.querySelector(".hdr"); if (!hdr || st.searchOpen) return;
      let sx = 0, sy = 0, on = false, furthest = 0, cancelled = false;
      hdr.addEventListener("pointerdown", e => { on = true; sx = e.clientX; sy = e.clientY; furthest = 0; cancelled = false; });
      hdr.addEventListener("pointermove", e => {
        if (!on) return; const dx = (e.clientX - sx) / scale(), dy = (e.clientY - sy) / scale();
        furthest = Math.max(furthest, dx); if (Math.abs(dy) > 48 || furthest - dx > 48) cancelled = true;
      });
      hdr.addEventListener("pointerup", e => {
        if (!on) return; on = false; const dx = (e.clientX - sx) / scale();
        if (Math.abs(dx) > 8) swiped = true;
        if (!cancelled && dx >= W * .4 && !st.dialog) openDevices(true, null);
      });
    }

    /* ----- device-control buttons: tap, hold-to-repeat, long press ----- */
    function bindControl() {
      const cmds = { back: ["seekRelative", -10], forward: ["seekRelative", 10], pause: ["togglePause"], subtitle: ["nextSubtitle"], audio: ["nextAudio"], vdown: ["volumeDown"], vup: ["volumeUp"] };
      scr.querySelectorAll("[data-rk]").forEach(b => {
        const k = b.dataset.rk; let timer = null, held = false, down = false, step = 0;
        const out = (c, v) => send({ type: c, value: v });
        const stop = () => { down = false; clearTimeout(timer); b.classList.remove("press"); };
        const begin = () => {
          if (down) return; down = true; held = false; step = 0; b.classList.add("press");
          if (k === "back" || k === "forward") {
            const rep = () => { if (!down) return; held = true; step = Math.min(step + 1, 360); out("seekRelative", (k === "forward" ? 1 : -1) * step * 10); timer = setTimeout(rep, 500); };
            timer = setTimeout(rep, 500); // every 500 ms with a growing step (10, 20, 30… s)
          } else if (k === "subtitle") timer = setTimeout(() => { if (down) { held = true; out("disableSubtitles"); } }, 500);
        };
        const end = click => { const short = down && !held && click; stop(); if (short) { const c = cmds[k]; out(c[0], c[1]); b.classList.add("press"); setTimeout(() => b.classList.remove("press"), 250); } };
        b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } begin(); });
        b.addEventListener("pointerup", () => end(true));
        b.addEventListener("pointercancel", () => end(false));
        b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) begin(); } });
        b.addEventListener("keyup", e => { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); end(true); } });
      });
    }

    /* ----- TV keys ----- */
    let enterT = null, enterLong = false;
    function key(k, phase) {
      if (k === "enter") {
        if (phase === "down") {
          if (cur && cur.hasAttribute("data-long") && !st.dialog) { enterLong = false; enterT = setTimeout(() => { enterT = null; enterLong = true; long(cur.dataset.long, cur.dataset.arg, cur); }, 600); }
          else if (cur && cur.dataset.rk) { cur.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })); }
          else enterNow();
        } else if (phase === "up") {
          if (enterT) { clearTimeout(enterT); enterT = null; activate(); }
          else if (cur && cur.dataset.rk) cur.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter" }));
        }
        return;
      }
      if (phase !== "down") return;
      const p = st.playing;
      if (st.dialog) { if (k === "back") closeDialog(); else move(k); return; }
      if (p && !p.quick && !p.ctl) {
        if (k === "back") exitPlayer();
        else if (k === "left") seek(-10); else if (k === "right") seek(15);
        else showCtl();
        return;
      }
      if (p && p.quick) { if (k === "back") { p.quick = false; render(); } else move(k); return; }
      if (p && p.ctl) { if (k === "back") hideCtl(); else { move(k); showCtl(); } return; }
      if (k === "back") return back();
      move(k);
    }
    function enterNow() {
      const p = st.playing;
      if (p && !p.quick && !p.ctl && !st.dialog) { showCtl(); return; }
      activate();
    }
    function activate() {
      if (!cur) return;
      if (cur.classList.contains("field")) { act("type", null, cur); return; }
      cur.click();
    }
    function back() {
      if (st.detail) { st.focus = "v:" + st.detail; st.detail = null; render(); return; }
      if (st.searchOpen) { st.searchOpen = false; st.q = ""; st.focus = "search"; render(); return; }
      if (st.focus && !st.focus.startsWith("tab:") && st.focus !== "filters") { st.focus = st.filterPage ? "filters" : "tab:" + st.tab; restoreFocus(); return; }
      if (st.filterPage || st.tab !== 0) { nav("tab:0"); return; }
      toast("Çıkmak için tekrar Geri'ye basın");
    }

    /* ----- remote commands (target side) ----- */
    function command(c) {
      if (c.type === "play") {
        st.dialog = null; st.searchOpen = false; st.filterPage = false; st.detail = c.id;
        if (st.playing && !st.playing.live) savePlayback(st.playing.id, st.playing.ep, st.playing.pos);
        startPlay(c.id, c.ep, c.pos); return;
      }
      if (c.type === "volumeUp") { volume(1); return; }
      if (c.type === "volumeDown") { volume(-1); return; }
      const p = st.playing; if (!p || p.opening) return; // commands only; nothing is sent back
      switch (c.type) {
        case "seekRelative": seek(c.value, true); break;
        case "togglePause": togglePause(); break;
        case "nextSubtitle": p.cc = (p.cc + 1) % CC.length; playerUpdate(); languageNotice(); break;
        case "disableSubtitles": p.cc = 0; playerUpdate(); languageNotice(); break;
        case "nextAudio": p.audio = (p.audio + 1) % AUDIO.length; languageNotice(); break;
      }
    }

    function tick() {
      const p = st.playing; if (!p || p.live || p.paused || p.opening) return;
      p.pos += .25;
      if (p.pos >= p.dur - 1) { p.pos = 0; exitPlayer(); return; }
      if (Date.now() - p.savedAt > 5000) { p.savedAt = Date.now(); savePlayback(p.id, p.ep, p.pos); }
      playerUpdate();
    }

    // Android system Back / Home buttons under the screens.
    function navBack() {
      if (TV) { key("back", "down"); return; }
      if (st.dialog) { closeDialog(); return; }
      const p = st.playing;
      if (p) { if (p.quick) { p.quick = false; render(); } else exitPlayer(); return; }
      if (!st.loggedIn) return;
      if (st.detail) { st.detail = null; render(); return; }
      if (st.searchOpen) { st.searchOpen = false; st.q = ""; render(); return; }
      if (st.filterPage || st.tab !== 0) { nav("tab:0"); return; }
      toast("Çıkmak için tekrar Geri'ye basın");
    }
    function navHome() {
      const p = st.playing;
      if (p && !p.live) savePlayback(p.id, p.ep, p.pos);
      reset(); if (p) changed();
    }

    // Back to the Yeniler page with nothing open (used by the guided tour).
    function reset() {
      st.dialog = null; st.d = {}; st.detail = null; st.playing = null; st.filterPage = false; st.searchOpen = false; st.q = "";
      st.tab = 0; st.focus = null; lastKey = ""; render();
      scr.querySelectorAll(".scroll").forEach(s => { s.scrollTop = 0; });
    }

    render();
    return { render, key, command, tick, st, reset, navBack, navHome, toast, focusEl, restoreFocus, get cur() { return cur; } };
  }

  /* ---------------- start ---------------- */
  const tvRoot = $("#tv-app"), phRoot = $("#ph-app"), boot = $("#boot"), tvEl = $("#tv");
  const phoneApp = createApp(phRoot, false);
  if (!PHONE_ONLY) tvApp = createApp(tvRoot, true);
  function fit() {
    const ts = $("#tv-screen");
    if (tvApp && ts.clientWidth) { tvRoot.style.width = "960px"; tvRoot.style.height = "540px"; tvRoot.style.transform = `scale(${ts.clientWidth / 960})`; }
    const ps = $("#phone-screen");
    if (ps.clientWidth) {
      const s = ps.clientWidth / 392, nav = ps.querySelector(".navbar");
      phRoot.style.width = "392px"; phRoot.style.height = ((ps.clientHeight - (nav ? nav.offsetHeight : 0)) / s) + "px"; phRoot.style.transform = `scale(${s})`;
    }
  }
  // Android system buttons: phone navigation bar and the keys under the TV.
  document.querySelectorAll(".navbar [data-nav]").forEach(b => b.addEventListener("click", () => {
    const n = b.dataset.nav;
    if (n === "back") phoneApp.navBack();
    else if (n === "home") phoneApp.navHome();
    else phoneApp.toast("Demoda yalnız VIPBox açık");
  }));
  document.querySelectorAll(".tv-keys [data-nav]").forEach(b => b.addEventListener("click", () => {
    if (!tvApp) return;
    const n = b.dataset.nav;
    b.blur();
    if (n === "start") { showBoot(); return; }
    if (!started) { startDemo(); return; }
    if (n === "back") tvApp.navBack();
    else tvApp.navHome();
  }));
  // Side by side, the TV (with its bar and stand) and the phone get the same height:
  // the largest height at which both fit in the room.
  const tvEl0 = $("#tv"), phoneEl = $("#phone"), portrait = matchMedia("(max-aspect-ratio: 4/5)");
  function layoutRoom() {
    const ts = $("#tv-screen");
    const area = $("#tv-area");
    tvEl0.style.width = ""; phoneEl.style.height = ""; area.style.flex = ""; area.style.width = "";
    // Portrait (same rule as the CSS max-aspect-ratio: 4/5): TV above phone, CSS handles sizes.
    if (PHONE_ONLY || room.clientWidth / room.clientHeight <= 0.8 || room.classList.contains("phone-hidden")) return;
    const cs = getComputedStyle(room);
    const availW = room.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const availH = room.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const gap = parseFloat(cs.columnGap) || 0, phoneRatio = 9 / 19.5;
    let H = Math.min(availH, 800);
    for (let i = 0; i < 3; i++) { // bezel padding depends on width; settle in a few passes
      const oh = tvEl0.offsetHeight - ts.offsetHeight, ow = tvEl0.offsetWidth - ts.offsetWidth;
      const byWidth = (availW - gap - ow + oh * 16 / 9) / (16 / 9 + phoneRatio);
      H = Math.max(200, Math.min(availH, 800, byWidth));
      tvEl0.style.width = ((H - oh) * 16 / 9 + ow) + "px";
      phoneEl.style.height = H + "px";
    }
    // The TV area hugs the TV so the pair sits centred together.
    area.style.flex = "none"; area.style.width = tvEl0.style.width;
  }
  addEventListener("resize", layoutRoom); portrait.addEventListener?.("change", layoutRoom); layoutRoom();
  // Run again shortly after: while the portrait/landscape CSS switches over, one pass can measure the old layout.
  let relayT;
  const relayout = () => { requestAnimationFrame(layoutRoom); clearTimeout(relayT); relayT = setTimeout(layoutRoom, 200); };
  addEventListener("resize", relayout);
  if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(room);
  if ("ResizeObserver" in window) { const ro = new ResizeObserver(fit); ro.observe($("#tv-screen")); ro.observe($("#phone-screen")); }
  addEventListener("resize", fit); fit();
  setInterval(() => { phoneApp.tick(); if (tvApp) tvApp.tick(); }, 250);

  if (bc && !PHONE_ONLY) bc.onmessage = e => { const d = e.data; if (!d) return; if (d.type === "ping") bc.postMessage({ type: "pong" }); else if (d.type !== "pong") { startDemo(); tvApp.command(d); } };

  /* ----- boot screen ----- */
  let started = PHONE_ONLY, bootCur = null;
  function bootScreen() {
    // Markup lives in index.html (the download link is edited there).
    bootCur = boot.querySelector('[data-b="start"]');
    boot.addEventListener("click", e => {
      if (e.target.closest('[data-b="start"]')) startDemo();
      else if (e.target.closest('[data-b="tour"]')) startTour(CONTROL_TOUR);
      else if (e.target.closest('[data-b="favtour"]')) startTour(FAVORITE_TOUR);
    });
    setTimeout(() => tvEl.classList.add("on"), 600);
  }
  function startDemo() {
    if (started) return; started = true;
    boot.classList.add("gone"); setTimeout(() => { if (started) boot.hidden = true; }, 700);
    tvEl.classList.add("on"); tvApp.render();
  }
  if (!PHONE_ONLY) bootScreen();
  // House key under the TV: back to the opening screen, replaying its intro.
  function showBoot() {
    if (tour) endTour();
    if (!started) return;
    const p = tvApp.st.playing;
    if (p && !p.live) savePlayback(p.id, p.ep, p.pos);
    tvApp.reset();
    started = false;
    boot.hidden = false; boot.classList.remove("gone");
    boot.querySelectorAll(".line, .box").forEach(el => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
    boot.querySelectorAll("[data-b]").forEach(el => el.classList.remove("tvf"));
    bootCur = boot.querySelector('[data-b="start"]'); bootCur.classList.add("tvf");
  }

  /* ----- guided tour: phone → TV play and control, step by step ----- */
  let tour = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ph = sel => phRoot.querySelector(sel);
  const WIFI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5c3.9 0 7.4 1.5 10 4l-1.9 2A11.4 11.4 0 0 0 12 7.3c-3.2 0-6.1 1.2-8.1 3.2l-1.9-2c2.6-2.5 6.1-4 10-4Zm0 5.4c2.4 0 4.6.9 6.2 2.5l-1.9 2A6.1 6.1 0 0 0 12 12.7c-1.7 0-3.2.6-4.3 1.7l-1.9-2a8.9 8.9 0 0 1 6.2-2.5Zm0 5.4c1 0 1.9.4 2.6 1L12 19l-2.6-2.7c.7-.6 1.6-1 2.6-1Z"/></svg>';
  const CONTROL_TOUR = [
    { title: "Telefondan TV kontrolü", center: true, btn: "Başla",
      text: "Bu gösterimde bir videoyu telefondan televizyonda açıp telefonla nasıl kontrol edeceğinizi adım adım göreceksiniz.",
      wifi: "Telefon ve televizyon <b>aynı Wi‑Fi ağına</b> bağlı olmalı, ikisinde de VIPBox açık ve aynı hesapla giriş yapılmış olmalı." },
    { title: "Bir film ya da dizi açın", target: () => ph('[data-k="v:kasaba-doktoru"]'),
      text: "Telefonda izlemek istediğiniz film ya da diziye dokunun.", act: async el => { tap(el); await wait(500); } },
    { title: "Bölüme uzun basın", target: () => ph('[data-k="ep:0"]'),
      text: "Kısa dokunuş videoyu telefonda oynatır. <b>Uzun basış</b> Oynat penceresini açar.", act: async el => { await longPress(el); } },
    { title: "Cihazda oynat", target: () => ph('[data-k="play-on-device"]'),
      text: "<b>Cihazda oynat</b>'a dokunun. Telefon aynı ağdaki VIPBox açık cihazları arar.", act: async el => { tap(el); await wait(1300); } },
    { title: "Televizyonu seçin", target: () => ph('[data-k="device:salon"]'),
      text: "Listeden televizyonunuzu seçin.",
      wifi: "Cihaz listede yoksa: ikisi aynı Wi‑Fi'de mi, TV'de VIPBox açık mı? Kontrol edip <b>Yenile</b>'ye basın.",
      act: async el => { tap(el); await wait(2000); } },
    { title: "Video televizyonda başladı", target: () => $("#tv-screen"), tv: true,
      text: "Telefon yalnız komut gönderir; video doğrudan televizyonda oynar. Telefonda başka şeyler yapmaya devam edebilirsiniz." },
    { title: "Cihaz kontrolü açın", target: () => ph('[data-k="ep:0"]'),
      text: "Bölüme yine uzun basıp <b>Cihaz kontrol</b>'ü seçin. Kısayol: üstteki menü çubuğunu parmağınızla soldan sağa kaydırın.",
      act: async el => { await longPress(el); const c = ph('[data-k="device-control"]'); if (c) { await finger(c); tap(c); } await wait(1300); } },
    { title: "10 saniye ileri", target: () => ph('[data-k="control:forward"]'),
      text: "<b>+10 sn</b>'ye dokunmak 10 saniye ileri sarar. Televizyonda ilerleme çubuğu görünür.", act: async el => { press(el, 0); await wait(900); } },
    { title: "Basılı tutup hızlı sarın", target: () => ph('[data-k="control:forward"]'),
      text: "Basılı tuttuğunuzda her yarım saniyede <b>10, 20, 30…</b> saniye artarak sarar.", act: async el => { await press(el, 2100); await wait(800); } },
    { title: "Geri sarın", target: () => ph('[data-k="control:back"]'),
      text: "<b>−10 sn</b> geri sarar; o da basılı tutunca hızlanır.", act: async el => { press(el, 0); await wait(900); } },
    { title: "Durdurun ve devam ettirin", target: () => ph('[data-k="control:pause"]'),
      text: "<b>Start/Stop</b> videoyu durdurur, bir daha basınca devam ettirir.", act: async el => { press(el, 0); await wait(1400); press(el, 0); await wait(700); } },
    { title: "Altyazı", target: () => ph('[data-k="control:subtitle"]'),
      text: "<b>CC</b> sıradaki altyazıya geçer; uzun basış altyazıyı kapatır. Televizyonda dil bildirimi çıkar.", act: async el => { press(el, 0); await wait(1400); } },
    { title: "Ses dili", target: () => ph('[data-k="control:audio"]'),
      text: "<b>Dil</b> videonun ses kanalını değiştirir (ör. Türkçe → English).", act: async el => { press(el, 0); await wait(1400); } },
    { title: "Ses seviyesi", target: () => ph('[data-k="control:volume-up"]'),
      text: "<b>Ses −</b> ve <b>Ses +</b> televizyonun sesini ayarlar.", act: async el => { for (let i = 0; i < 3; i++) { press(el, 0); await wait(450); } await wait(600); } },
    { title: "Hepsi bu kadar!", center: true, btn: "Kendim deneyeyim",
      text: "Artık telefondaki ve televizyondaki her düğmeyi kendiniz deneyebilirsiniz. Klavyedeki ok tuşları ve Enter televizyon kumandası gibi çalışır." }
  ];

  // Favourites: long-press a poster, pick a group, find it under Favoriler (on the TV too).
  const FAV_ID = "liman-sokagi";
  const FAVORITE_TOUR = [
    { title: "Favorilere ekleme", center: true, btn: "Başla",
      prepare: () => { delete S.fav[FAV_ID]; changed(); },
      text: "Bir afişe <b>basılı tutarak</b> filmi ya da diziyi istediğiniz favori grubuna ekleyebilirsiniz. Favoriler hesabınızda saklanır; telefonda eklediğiniz televizyonda da görünür." },
    { title: "Afişe basılı tutun", target: () => ph(`[data-k="v:${FAV_ID}"]`),
      text: "Telefonda afişe parmağınızla <b>basılı tutun</b>. Televizyonda aynı şeyi kumandanın <b>OK</b> tuşunu basılı tutarak yaparsınız. Kısa dokunuş ise detay sayfasını açar.",
      act: async el => { await longPress(el); } },
    { title: "Bir grup seçin", target: () => ph('[data-k="favorite-group:1"]'),
      text: "<b>Favori grubu</b> penceresi açıldı. Filmi eklemek istediğiniz gruba dokunun. Gruplar Favoriler sekmesinde ayrı ayrı listelenir; grup adına uzun basarak adını değiştirebilirsiniz.",
      act: async el => { tap(el); await wait(600); } },
    { title: "Favorilere eklendi", target: () => ph(`[data-k="v:${FAV_ID}"]`),
      text: "Afişin altındaki <b>♥</b> işareti filmin favorilerinizde olduğunu gösterir." },
    { title: "Favoriler sekmesi", target: () => ph('[data-k="tab:1"]'),
      text: "Üst menüdeki <b>Favoriler</b> düğmesine dokunun.", act: async el => { tap(el); await wait(500); } },
    { title: "Grubu açın", target: () => ph('[data-k="group:1"]'),
      text: "Eklediğiniz grubu seçin.", act: async el => { tap(el); await wait(500); } },
    { title: "İşte burada", target: () => ph(`[data-k="v:${FAV_ID}"]`),
      text: "Film bu grupta. Favoriden çıkarmak ya da başka gruba taşımak için afişe yine basılı tutun." },
    { title: "Televizyonda da aynı liste", target: () => $("#tv-screen"), tv: true,
      prepare: () => { tvApp.reset(); tvApp.st.tab = 1; tvApp.st.group = 1; tvApp.render(); },
      text: "Aynı hesapla giriş yapılan her cihazda favoriler aynıdır. Telefonda eklediğiniz film televizyonun Favoriler sekmesinde de görünür." },
    { title: "Hepsi bu kadar!", center: true, btn: "Kendim deneyeyim",
      text: "Şimdi siz deneyin: telefonda bir afişe basılı tutun ya da televizyonda bir afiş seçiliyken <b>Enter</b> tuşunu basılı tutun." }
  ];

  function tap(el) { el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })); el.click(); }
  async function longPress(el) {
    tour && tour.finger.classList.add("hold");
    el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await wait(800);
    document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    tour && tour.finger.classList.remove("hold");
    await wait(450);
  }
  async function press(el, holdMs) {
    const o = { bubbles: true, pointerId: 7 };
    tour && tour.finger.classList.add(holdMs ? "hold" : "tap");
    el.dispatchEvent(new PointerEvent("pointerdown", o));
    await wait(holdMs || 90);
    el.dispatchEvent(new PointerEvent("pointerup", o));
    setTimeout(() => tour && tour.finger.classList.remove("hold", "tap"), 200);
  }
  async function finger(el) {
    if (!tour) return;
    const r = el.getBoundingClientRect();
    tour.finger.style.transform = `translate(${r.left + r.width / 2}px,${r.top + r.height / 2}px)`;
    tour.finger.classList.add("show");
    await wait(REDUCED ? 50 : 550);
  }

  function startTour(steps) {
    if (tour) return;
    startDemo();
    phoneApp.st.hinted = true;
    phoneApp.reset(); tvApp.reset();
    const layer = document.createElement("div");
    layer.className = "tour";
    layer.innerHTML = `<div class="tour-block"></div><div class="tour-ring"></div><div class="tour-finger"></div>
      <div class="tour-pop" role="dialog" aria-live="polite"><div class="tour-step"></div><h3></h3><p class="tour-text"></p><div class="tour-wifi"></div>
      <div class="tour-acts"><button type="button" class="tour-skip">Turu kapat</button><button type="button" class="tour-next"></button></div></div>`;
    document.body.appendChild(layer);
    const T = tour = { steps, i: 0, busy: false, layer, ring: layer.querySelector(".tour-ring"), finger: layer.querySelector(".tour-finger"), pop: layer.querySelector(".tour-pop"), raf: 0 };
    T.next = async () => {
      if (T.busy || tour !== T) return;
      const s = T.steps[T.i];
      if (s.act) {
        const el = s.target && s.target();
        if (el) {
          T.busy = true; T.pop.classList.add("busy");
          el.scrollIntoView({ block: "nearest" });
          await finger(el);
          try { await s.act(el); } catch (_) { /* demo step failed; continue */ }
          T.busy = false; T.pop.classList.remove("busy");
          if (tour !== T) return;
        }
      }
      if (T.i >= T.steps.length - 1) { endTour(); return; }
      T.i++; showStep();
    };
    layer.querySelector(".tour-next").addEventListener("click", T.next);
    layer.querySelector(".tour-skip").addEventListener("click", endTour);
    const follow = () => {
      if (tour !== T) return;
      const s = T.steps[T.i], el = !s.center && s.target && s.target();
      if (el) {
        const r = el.getBoundingClientRect(), pad = s.tv ? 4 : 5;
        Object.assign(T.ring.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
        T.ring.classList.add("show");
      } else T.ring.classList.remove("show");
      T.raf = requestAnimationFrame(follow);
    };
    T.raf = requestAnimationFrame(follow);
    setTimeout(showStep, 750);
  }
  function showStep() {
    const T = tour; if (!T) return;
    const s = T.steps[T.i];
    if (s.prepare) s.prepare();
    T.pop.querySelector(".tour-step").textContent = s.center ? "" : `${T.i}/${T.steps.length - 2}`;
    T.pop.querySelector("h3").textContent = s.title;
    T.pop.querySelector(".tour-text").innerHTML = s.text;
    const w = T.pop.querySelector(".tour-wifi");
    w.innerHTML = s.wifi ? WIFI + `<span>${s.wifi}</span>` : ""; w.hidden = !s.wifi;
    T.pop.querySelector(".tour-next").textContent = s.btn || (s.act ? "Göster ›" : "İleri ›");
    T.finger.classList.remove("show");
    T.layer.classList.toggle("dim", !!s.center);
    const el = !s.center && s.target && s.target();
    if (el && !s.tv) el.scrollIntoView({ block: "nearest" });
    placePop(el, s);
    T.pop.classList.remove("in"); void T.pop.offsetWidth; T.pop.classList.add("in");
    T.pop.querySelector(".tour-next").focus({ preventScroll: true });
  }
  function placePop(el, s) {
    const pop = tour.pop, vw = innerWidth, vh = innerHeight, m = 12;
    pop.style.left = pop.style.top = "0px";
    const pw = pop.offsetWidth, phh = pop.offsetHeight;
    let x, y;
    if (!el) { x = (vw - pw) / 2; y = (vh - phh) / 2; }
    else {
      const r = el.getBoundingClientRect();
      // Phone targets: beside the whole phone, so the popup never covers its buttons.
      const side = el.closest("#phone") ? $("#phone").getBoundingClientRect().left : r.left;
      if (s.tv) { x = r.left + r.width / 2 - pw / 2; y = r.top + m; }
      else if (side - pw - 24 > m) { x = side - pw - 24; y = r.top + r.height / 2 - phh / 2; }
      else if (r.top - phh - 18 > m) { x = r.left + r.width / 2 - pw / 2; y = r.top - phh - 18; }
      else { x = r.left + r.width / 2 - pw / 2; y = r.bottom + 18; }
    }
    pop.style.left = Math.max(m, Math.min(vw - pw - m, x)) + "px";
    pop.style.top = Math.max(m, Math.min(vh - phh - m, y)) + "px";
  }
  addEventListener("resize", () => { if (tour && !tour.busy) { const s = tour.steps[tour.i]; placePop(!s.center && s.target && s.target(), s); } });
  function endTour() {
    const T = tour; if (!T) return;
    tour = null; cancelAnimationFrame(T.raf);
    T.layer.classList.add("out"); setTimeout(() => T.layer.remove(), 300);
  }

  /* ----- keyboard = TV remote ----- */
  const KEYMAP = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Enter: "enter", Escape: "back", Backspace: "back" };
  function onKey(e, phase) {
    if (PHONE_ONLY || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t.matches && t.matches("input, textarea")) {
      if (phase === "down" && tvRoot.contains(t) && ["Enter", "Escape", "ArrowUp", "ArrowDown", "Tab"].includes(e.key)) {
        e.preventDefault(); t.blur();
        if (e.key === "ArrowDown") tvApp.key("down", "down"); else if (e.key === "ArrowUp") tvApp.key("up", "down");
      }
      return;
    }
    const k = KEYMAP[e.key]; if (!k) return;
    if (k === "enter" && t.closest && t.closest("#phone")) return; // a focused phone button keeps its own click
    e.preventDefault();
    if (tour) {
      if (phase !== "down") return;
      if (k === "back") endTour(); else if (k === "enter" || k === "right") tour.next();
      return;
    }
    if (!started) {
      if (phase !== "down") return;
      if (k === "enter") bootCur.click();
      else if (k !== "back") {
        const all = [...boot.querySelectorAll("[data-b]")], i = all.indexOf(bootCur);
        // Rows: [start, download] / [phone-control tour] / [favourites tour]
        const row = n => n < 2 ? 0 : n - 1, step = k === "left" ? -1 : k === "right" ? 1 : 0;
        let j = i + step;
        if (k === "down") j = i < 2 ? 2 : i + 1;
        if (k === "up") j = i <= 1 ? i : i === 2 ? 0 : i - 1;
        if (step && row(Math.max(0, Math.min(all.length - 1, j))) !== row(i)) j = i;
        bootCur.classList.remove("tvf"); bootCur = all[Math.max(0, Math.min(all.length - 1, j))]; bootCur.classList.add("tvf");
      }
      return;
    }
    if (phase === "down" && e.repeat && k === "enter") return;
    tvApp.key(k, phase);
  }
  document.addEventListener("keydown", e => onKey(e, "down"));
  document.addEventListener("keyup", e => onKey(e, "up"));
  if (PHONE_ONLY) setTimeout(() => pageToast("Telefon modu: televizyon başka bir sekmede açık olmalı."), 800);
})();

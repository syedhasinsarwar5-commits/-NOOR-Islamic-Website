// NOOR frontend. Firebase config is intentionally kept in firebase-config.js.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, updateProfile,
  onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = (id) => document.getElementById(id);
let auth = null, currentUser = null, surahs = [], tasbih = 0;
const demoMode = !firebaseConfig.apiKey || firebaseConfig.apiKey.includes("PASTE_");

if (!demoMode) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  onAuthStateChanged(auth, user => { currentUser = user; showApp(user); });
} else {
  $("auth-message").textContent = "Demo mode: Firebase config যোগ করলে আসল Login/Sign Up চালু হবে।";
}
function showApp(user) {
  if (user) {
    $("auth-screen").classList.add("hidden"); $("app").classList.remove("hidden");
    $("welcome-user").textContent = `Assalamu Alaikum, ${user.displayName || user.email || ""}`;
    loadPrayers(); renderDuas();
  } else if (!demoMode) {
    $("app").classList.add("hidden"); $("auth-screen").classList.remove("hidden");
  }
}
document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === btn));
  $("login-form").classList.toggle("hidden", btn.dataset.tab !== "login");
  $("register-form").classList.toggle("hidden", btn.dataset.tab !== "register");
  $("auth-message").textContent = "";
}));
$("register-form").addEventListener("submit", async e => {
  e.preventDefault();
  if (demoMode) return authMsg("আগে firebase-config.js-এ Firebase config বসান।");
  try {
    const cred = await createUserWithEmailAndPassword(auth, $("reg-email").value, $("reg-password").value);
    await updateProfile(cred.user, {displayName:$("reg-name").value});
    authMsg("অ্যাকাউন্ট তৈরি হয়েছে।");
  } catch(err) { authMsg(friendlyError(err)); }
});
$("login-form").addEventListener("submit", async e => {
  e.preventDefault();
  if (demoMode) return authMsg("Login চালু করতে Firebase config প্রয়োজন।");
  try { await signInWithEmailAndPassword(auth,$("login-email").value,$("login-password").value); }
  catch(err) { authMsg(friendlyError(err)); }
});
$("google-btn").addEventListener("click", async () => {
  if (demoMode) return authMsg("Google Login চালু করতে Firebase config প্রয়োজন।");
  try { await signInWithPopup(auth,new GoogleAuthProvider()); } catch(err){authMsg(friendlyError(err));}
});
$("forgot-btn").addEventListener("click", async () => {
  if (demoMode) return authMsg("Firebase config প্রয়োজন।");
  const email=$("login-email").value;
  if(!email) return authMsg("প্রথমে ইমেইল লিখুন।");
  try { await sendPasswordResetEmail(auth,email); authMsg("Password reset email পাঠানো হয়েছে।"); }
  catch(err){authMsg(friendlyError(err));}
});
$("logout-btn").addEventListener("click", async()=>{if(auth) await signOut(auth); else location.reload();});
function authMsg(s){$("auth-message").textContent=s;}
function friendlyError(e){return e.code?.replace("auth/","").replaceAll("-"," ") || "কিছু সমস্যা হয়েছে।";}

async function loadPrayers(){
  $("today-date").textContent=new Date().toLocaleDateString("bn-BD",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
  const city=encodeURIComponent($("city-input").value.trim()), country=encodeURIComponent($("country-input").value.trim());
  $("prayer-grid").innerHTML='<div class="loading">নামাজের সময় আনা হচ্ছে...</div>';
  try{
    const res=await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${city}&country=${country}&method=1`);
    const data=await res.json(); if(data.code!==200) throw new Error("Prayer API error");
    const t=data.data.timings;
    const names=[["ফজর","Fajr"],["যোহর","Dhuhr"],["আসর","Asr"],["মাগরিব","Maghrib"],["ইশা","Isha"]];
    $("prayer-grid").innerHTML=names.map(([bn,en])=>`<div class="prayer-card"><strong>${bn}</strong><span>${t[en]}</span></div>`).join("");
    const now=new Date(), upcoming=names.map(([bn,en])=>({bn,time:t[en]})).map(x=>({...x,date:new Date(`${now.toDateString()} ${x.time}`)})).find(x=>x.date>now);
    $("next-prayer").textContent=upcoming?`পরবর্তী নামাজ: ${upcoming.bn} — ${upcoming.time}`:"আজকের পাঁচ ওয়াক্ত নামাজ সম্পন্ন।";
  }catch(e){$("prayer-grid").innerHTML='<div class="info-card">সময় পাওয়া যায়নি। ইন্টারনেট ও শহরের নাম পরীক্ষা করুন।</div>';}
}
$("load-prayers").addEventListener("click",loadPrayers);

$("load-surahs").addEventListener("click",loadSurahs);
async function loadSurahs(){
  $("surah-list").innerHTML='<div class="loading">১১৪টি সূরার তালিকা লোড হচ্ছে...</div>';
  try{
    const r=await fetch("https://api.alquran.cloud/v1/surah"); const j=await r.json();
    if(j.code!==200) throw new Error(); surahs=j.data; renderSurahList();
  }catch{$("surah-list").innerHTML='<div class="info-card">সূরার তালিকা লোড হয়নি। পরে আবার চেষ্টা করুন।</div>';}
}
function renderSurahList(){
  const q=$("surah-search").value.toLowerCase();
  $("surah-list").innerHTML=surahs.filter(s=>`${s.number} ${s.englishName} ${s.name} ${s.englishNameTranslation}`.toLowerCase().includes(q)).map(s=>
    `<button class="surah-item" data-surah="${s.number}"><span class="surah-number">${s.number}</span><span><b>${s.englishName}</b><br><small class="muted">${s.englishNameTranslation}</small></span><span class="arabic">${s.name}</span></button>`
  ).join("");
  document.querySelectorAll("[data-surah]").forEach(b=>b.addEventListener("click",()=>openSurah(Number(b.dataset.surah))));
}
$("surah-search").addEventListener("input",()=>{if(surahs.length)renderSurahList();});
async function openSurah(n){
  const box=$("surah-reader"); box.classList.remove("hidden"); box.innerHTML='<div class="loading">সূরা লোড হচ্ছে...</div>';
  box.scrollIntoView({behavior:"smooth",block:"start"});
  try{
    const [ar,bn]=await Promise.all([
      fetch(`https://api.alquran.cloud/v1/surah/${n}`).then(r=>r.json()),
      fetch(`https://api.alquran.cloud/v1/surah/${n}/bn.bengali`).then(r=>r.json())
    ]);
    const s=ar.data, translations=bn.data.ayahs;
    box.innerHTML=`<h3>${s.name} — ${s.englishName}</h3><p class="muted" style="text-align:center">${s.englishNameTranslation} • ${s.numberOfAyahs} আয়াত</p>`+
      s.ayahs.map((a,i)=>`<div class="ayah"><div class="ar">${a.text} ۞ ${a.numberInSurah}</div><div class="translation">${translations[i]?.text || "বাংলা অনুবাদ পাওয়া যায়নি।"}</div></div>`).join("");
  }catch{box.innerHTML='<div class="info-card">এই সূরাটি লোড করা যায়নি।</div>';}
}

// Hadith API key is required by hadithapi.com; set it in the field below or via a backend proxy.
const HADITH_API_KEY = "";
$("search-hadith").addEventListener("click",searchHadith);
async function searchHadith(){
  const book=$("hadith-book").value, number=$("hadith-query").value.trim();
  if(!number) return $("hadith-results").innerHTML='<div class="info-card">একটি হাদিস নম্বর লিখুন।</div>';
  if(!HADITH_API_KEY) return $("hadith-results").innerHTML='<div class="info-card">Hadith API key এখনো সেট করা হয়নি। README-তে নির্দেশনা আছে। API key কখনো public GitHub-এ রাখবেন না; production-এ backend proxy ব্যবহার করুন।</div>';
  $("hadith-results").innerHTML='<div class="loading">হাদিস খোঁজা হচ্ছে...</div>';
  try{
    const url=`https://hadithapi.com/api/hadiths?apiKey=${encodeURIComponent(HADITH_API_KEY)}&book=${book}&hadithNumber=${encodeURIComponent(number)}`;
    const j=await fetch(url).then(r=>r.json()); const h=j.hadiths?.data?.[0];
    if(!h) throw new Error("Not found");
    $("hadith-results").innerHTML=`<article class="info-card"><p class="eyebrow">${book} • হাদিস ${h.hadithNumber||number}</p><div class="hadith-ar">${h.hadithArabic||""}</div><p>${h.hadithEnglish||""}</p><p>${h.hadithUrdu||""}</p><small class="muted">গ্রেড: ${h.status||"উৎসে উল্লেখ নেই"}</small></article>`;
  }catch{$("hadith-results").innerHTML='<div class="info-card">হাদিস পাওয়া যায়নি বা API অনুরোধ ব্যর্থ হয়েছে।</div>';}
}

const duas=[
{
  title: "ঘুমানোর আগে",
  ar: "اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا",
  pron: "আল্লাহুম্মা বিসমিকা আমূতু ওয়া আহইয়া।",
  meaning: "হে আল্লাহ! আপনার নামেই আমি মরি এবং জীবিত হই।",
  source: "সহিহ বুখারি, হাদিস: ৬৩২৫"
},
{title:"ঘুম থেকে ওঠার পর",ar:"الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",pron:"আলহামদু লিল্লাহিল্লাযী আহইয়ানা বা‘দা মা আমাতানা ওয়া ইলাইহিন নুশূর।",meaning:"সব প্রশংসা আল্লাহর, যিনি আমাদের মৃত্যুর (ঘুমের) পর জীবিত করেছেন; তাঁর কাছেই পুনরুত্থান।",source:"সহিহ বুখারি"},
{title:"খাবার শুরুতে",ar:"بِسْمِ اللَّهِ",pron:"বিসমিল্লাহ।",meaning:"আল্লাহর নামে শুরু করছি।",source:"আবু দাউদ / তিরমিজি"},
{title:"খাবার শেষে",ar:"الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",pron:"আলহামদু লিল্লাহিল্লাযী আত‘আমানী হাযা ওয়া রাযাকানীহি মিন গাইরি হাওলিম মিন্নী ওয়া লা কুওয়াহ।",meaning:"সব প্রশংসা আল্লাহর, যিনি আমাকে এ খাবার খাইয়েছেন ও আমার শক্তি-সামর্থ্য ছাড়াই রিজিক দিয়েছেন।",source:"আবু দাউদ / তিরমিজি"},
{title:"ঘর থেকে বের হওয়ার সময়",ar:"بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",pron:"বিসমিল্লাহি তাওয়াক্কালতু আলাল্লাহ, ওয়া লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ।",meaning:"আল্লাহর নামে, আল্লাহর ওপর ভরসা করলাম; আল্লাহর সাহায্য ছাড়া কোনো শক্তি ও সামর্থ্য নেই।",source:"আবু দাউদ / তিরমিজি"},
{title:"বাবা-মায়ের জন্য",ar:"رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",pron:"রব্বির হামহুমা কামা রব্বাইয়ানী সাগীরা।",meaning:"হে আমার রব! তাঁদের প্রতি দয়া করুন, যেমন তাঁরা শৈশবে আমাকে লালন-পালন করেছেন।",source:"আল-কুরআন ১৭:২৪"},
{title:"ক্ষমা প্রার্থনা",ar:"أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",pron:"আস্তাগফিরুল্লাহা ওয়া আতূবু ইলাইহি।",meaning:"আমি আল্লাহর কাছে ক্ষমা চাই এবং তাঁর কাছে তওবা করি।",source:"সহিহ বুখারি / মুসলিম"},
{title:"দুনিয়া ও আখিরাতের কল্যাণ",ar:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",pron:"রব্বানা আতিনা ফিদ্দুনিয়া হাসানাতাও ওয়া ফিল আখিরাতি হাসানাতাও ওয়া কিনা আযাবান নার।",meaning:"হে আমাদের রব! দুনিয়ায় কল্যাণ দিন, আখিরাতেও কল্যাণ দিন এবং আগুনের শাস্তি থেকে রক্ষা করুন।",source:"আল-কুরআন ২:২০১"}
];
function renderDuas(){
 const q=($("dua-search")?.value||"").toLowerCase();
 $("dua-list").innerHTML=duas.filter(d=>(d.title+d.meaning+d.pron).toLowerCase().includes(q)).map(d=>`<article class="dua-card"><h3>${d.title}</h3><div class="ar">${d.ar}</div><p><b>উচ্চারণ:</b> ${d.pron}</p><p><b>অর্থ:</b> ${d.meaning}</p><small class="muted">সূত্র: ${d.source}</small></article>`).join("");
}
$("dua-search").addEventListener("input",renderDuas);
$("tasbih-plus").addEventListener("click",()=>{$("tasbih-count").textContent=++tasbih;});
$("tasbih-reset").addEventListener("click",()=>{tasbih=0;$("tasbih-count").textContent=tasbih;});
if(demoMode){$("auth-screen").classList.remove("hidden");$("login-form").addEventListener("submit",e=>{e.preventDefault();authMsg("এটি Preview mode। Firebase সেটআপ করলে বাস্তব লগইন হবে।");});}

document.querySelectorAll(".password-toggle").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);

    if (!input) return;

    if (input.type === "password") {
      input.type = "text";
      button.textContent = "🙈";
    } else {
      input.type = "password";
      button.textContent = "👁";
    }
  });
});

const forgotBtn = document.getElementById("forgot-btn");

if (forgotBtn) {
  forgotBtn.addEventListener("click", async () => {
    const email = document.getElementById("login-email").value.trim();

    if (!email) {
      alert("প্রথমে আপনার Gmail বা Email লিখুন।");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      alert("আপনার Email-এ Password Reset Link পাঠানো হয়েছে। Inbox চেক করুন।");
    } catch (error) {
      alert("সমস্যা হয়েছে: " + error.message);
    }
  });
}
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(() => console.log("NOOR App Ready!"))
      .catch(error => console.log("Service Worker Error:", error));
  });
}

# NOOR — The Islamic Companion

Black & Gold theme-এ তৈরি একটি responsive Islamic web-app starter। Frontend: HTML, CSS, JavaScript (ES modules)।

## চালু করার নিয়ম
1. ZIP extract করুন।
2. GitHub-এ নতুন repository তৈরি করে সব ফাইল upload করুন।
3. Repository → Settings → Pages → Deploy from a branch → `main` / `root` নির্বাচন করুন।
4. `index.html` সরাসরি file double-click করে চালানোর বদলে local server ব্যবহার করুন (ES module-এর জন্য):
   - VS Code-এ Live Server extension, অথবা
   - `python -m http.server 8000`
   - browser-এ `http://localhost:8000`

## Firebase Login / Sign Up
1. https://console.firebase.google.com/ এ project তৈরি করুন।
2. Build → Authentication → Get started।
3. Sign-in method-এ Email/Password ও Google enable করুন।
4. Project settings → Your apps → Web app config কপি করে `firebase-config.js`-এ বসান।
5. Authentication → Settings → Authorized domains-এ GitHub Pages domain যোগ করুন।
6. Password reset email Firebase নিজে পাঠাবে।

### Phone OTP
এই starter-এ Phone OTP UI/flow এখনো wired-up নয়। Firebase Phone Authentication চালু করতে reCAPTCHA verifier, phone sign-in confirmation flow এবং test numbers যোগ করতে হবে। GitHub Pages-এ SMS/OTP backend secrets রাখবেন না। OTP authentication-কে নিরাপদভাবে সম্পন্ন করতে HTTPS domain এবং Firebase console configuration প্রয়োজন।

## নামাজের সময়
AlAdhan public API: `https://api.aladhan.com/v1/timingsByCity`
ডিফল্ট Dhaka, Bangladesh। শহর/দেশ পরিবর্তন করে সময় দেখা যায়। Calculation method 1 (Karachi) ব্যবহৃত; আপনার স্থানীয় মসজিদ/ইসলামিক কর্তৃপক্ষের সময়ের সঙ্গে মিলিয়ে নিন।

## Quran
Al Quran Cloud API ব্যবহার করা হয়েছে:
- Surah list: `https://api.alquran.cloud/v1/surah`
- Arabic: `https://api.alquran.cloud/v1/surah/{number}`
- Bengali translation: `https://api.alquran.cloud/v1/surah/{number}/bn.bengali`

API-তে বাংলা অনুবাদের প্রাপ্যতা/বানান যাচাই করুন। প্রকাশের আগে নির্ভরযোগ্য মুদ্রিত মুসহাফ ও অনুমোদিত অনুবাদের সঙ্গে মিলিয়ে নিন।

## Hadith
Hadith API provider-এর API key প্রয়োজন হতে পারে। `app.js`-এর `HADITH_API_KEY` placeholder-এ key বসানোর সরল demo hook রাখা হয়েছে; **কখনো public GitHub repository-তে secret API key commit করবেন না**। বাস্তব deployment-এ নিজস্ব backend/serverless proxy দিয়ে API call করুন এবং provider-এর বর্তমান endpoint, subscription, book slug, pagination ও license যাচাই করুন। বাংলা অনুবাদ field এই starter-এ নিশ্চিত নয়—প্রদর্শিত ভাষা API-র response-এর ওপর নির্ভর করে। সব হাদিসের বইয়ের সব সংস্করণ এক API-তে পাওয়া যাবে এমন নিশ্চয়তা নেই।

## গুরুত্বপূর্ণ সীমাবদ্ধতা ও ধর্মীয় নির্ভুলতা
- কুরআনের ১১৪টি সূরা API থেকে লোড হয়; সব আয়াতের বাংলা অনুবাদ সবসময় API-তে উপলব্ধ নাও হতে পারে।
- Hadith section নম্বর দিয়ে API query করার starter interface; সম্পূর্ণ নয়টি গ্রন্থের পূর্ণ, যাচাইকৃত বাংলা অনুবাদ bundled নয়।
- Dua section-এ কিছু নির্বাচিত দোয়া আছে; ইসলামে “সব দোয়া”র একক সম্পূর্ণ তালিকা নেই। সূত্র, আরবি, উচ্চারণ ও অর্থ আলেম/বিশ্বস্ত প্রকাশনার মাধ্যমে যাচাই করে আরও যোগ করুন।
- নামাজের সময় গণনা পদ্ধতি ও আসরের মাজহাবভেদে সময় আলাদা হতে পারে।
- এই starter-এ Qibla compass, push notifications, user profile database, bookmark cloud sync, audio recitation এবং পূর্ণ phone OTP এখনো implement করা হয়নি।
- ধর্মীয় কনটেন্ট প্রকাশের আগে যোগ্য আলেম/বিশ্বস্ত উৎস দিয়ে যাচাই করুন।

## প্রযুক্তি
HTML5 • CSS3 • Vanilla JavaScript • Firebase Authentication • AlAdhan API • AlQuran Cloud API

# Taklifnoma Studio

Premium raqamli taklifnoma studiyasi — shablon kutubxonasi, vizual muharrir, haqiqiy 3D
ochilish, musiqa, RSVP va mehmonlar boshqaruvi.

React 18 + TypeScript + Vite + Three.js (React Three Fiber).

---

## 1. Holat: nima ishlaydi va nima sozlashni talab qiladi

Bu bo'lim ataylab birinchi o'rinda — demo emas, halol holat.

### Ishlaydi (to'liq, lokal)

- **104 ta shablon / 16 ta kompozitsiya tizimi** — kategoriya filtri, qidiruv, sevimlilar,
  to'liq ekran ko'rish, mobil va kompyuter ko'rinishi.
- **Vizual muharrir** — jonli ko'rinish, 6 bo'lim (kontent, dizayn, dastur, media, musiqa,
  ulashish), bekor qilish/qayta bajarish, avtomatik saqlash, validatsiya, qurilma ko'rinishi.
- **3D ochilish** — konvert ochilishi va muqovali kitobning egiluvchan varaqlanishi (Three.js,
  vertex darajasida bukiladigan qog'oz). Kam quvvatli qurilmalar uchun zarrachalar va piksel
  nisbati avtomatik kamayadi; `prefers-reduced-motion` va ilova sozlamasi statik rejimga o'tadi.
- **Musiqa** — 6 ta original trek, Web Audio API'da brauzerda sintezlanadi (mualliflik huquqi
  xavfi yo'q), oldindan eshitish, ovoz balandligi, ovozsiz rejim. Ovoz faqat foydalanuvchi
  harakatidan keyin boshlanadi.
- **Mehmonlar va RSVP** — mehmon ro'yxati, har bir mehmonga shaxsiy havola, QR kodlar,
  javoblar jadvali, tashrif statistikasi, qurilma taqsimoti, CSV eksport.
- **Ommaviy taklifnoma sahifasi** — `/i/:slug`, 3D ochilish, musiqa, xarita havolasi,
  RSVP formasi, til almashtirgich (kiritilgan tarjimalar bo'lsa).
- **Loyihalar boshqaruvi** — qoralama/nashr, nusxa olish, o'chirish, statistika.
- **Admin panel** (`/admin`) — server roli bo'yicha 9 bo'lim: umumiy ko'rinish, analitika,
  foydalanuvchilar, taklifnomalar, RSVP, shablonlar, kategoriyalar, tizim holati, sozlamalar.
  Server ulanmagan bo'lsa «Mahalliy» bo'limi shu brauzerdagi ish maydonini boshqaradi.
- **Server analitikasi** — `supabase/migrations/0002_admin_analytics.sql`: ega/admin uchun
  ko'rish, unikal tashrif, RSVP va kunlik faollik; barcha funksiyalar `is_admin()` bilan
  himoyalangan. Jadvallar hali qo'llanmagan bo'lsa panel «Ma'lumot olinmadi» deb yozadi,
  nolni soxta ko'rsatmaydi.
- **Dizayn tizimi** — gradient yo'q, o'tkir burchaklar, yagona tipografika shkalasi,
  yengil animatsiyalar, to'liq responsiv.

### Sozlashni talab qiladi (ataylab soxta qilinmagan)

| Imkoniyat | Holat | Nima kerak |
| --- | --- | --- |
| AI yordamchi (matn, qayta yozish, imlo, tarjima) | Server proksi tayyor; kalit bo'lmasa o'chirilgan | Serverda `AI_API_KEY` (yoki `OPENAI_API_KEY`); `AI_MODEL`, `AI_API_URL` (ixtiyoriy) |
| Hisoblar, ko'p foydalanuvchi | Auth kodi bor, jadvallar qo'llanmagan | `supabase db push` (`0001` + `0002`) |
| Serverda saqlash, mehmon statistikasi | Lokal (brauzer) | Supabase adapter (`src/lib/storage.ts` almashtiriladi) |
| Server admin paneli | UI va RPC tayyor, jadvallar yo'q | `0002` migratsiyasi + `profiles.role = 'admin'` |
| Buyurtmalar, to'lov | Yo'q | To'lov provayderi + server hisob-kitobi |
| Email/SMS eslatmalar | Yo'q | Email/SMS provayderi |

Ma'lumotlar hozircha **brauzer xotirasida** (localStorage) saqlanadi. Havolalar shu qurilmada
ishlaydi; boshqa qurilmada ochish uchun backend kerak.

---

## 2. Ishga tushirish

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # tsc -b && vite build
npm run preview    # http://127.0.0.1:4173
```

> **Windows eslatmasi.** Bu qurilmada Application Control siyosati Rollup'ning native
> (`.node`) binarini bloklaydi. Shu sababli `package.json`da Rollup rasmiy WebAssembly
> nusxasiga almashtirilgan:
>
> ```json
> "devDependencies": { "rollup": "npm:@rollup/wasm-node@^4.24.0" },
> "overrides": { "rollup": "npm:@rollup/wasm-node@^4.24.0" }
> ```
>
> Bu boshqa muhitlarda ham ishlaydi (biroz sekinroq). Native Rollup kerak bo'lsa, ikkala
> yozuvni olib tashlab `npm install` qiling.

Talab: Node 18+ (test qilingan: Node 24).

---

## 3. Loyiha tuzilishi

```
src/
  lib/
    types.ts              — domen modeli (Invitation, Guest, Rsvp, ...)
    templates/catalog.ts   — 11 kategoriya, 104 shablon, 16 kompozitsiya
    invitation.ts          — standart kontent, validatsiya, zavod funksiyalari
    storage.ts             — lokal saqlash adapteri (kvota va buzilishga chidamli)
    music.ts               — Web Audio sintezatori (6 original trek)
    qr.ts                  — QR generatsiyasi va havolalar
    ai.ts                  — AI proksi mijozi (kalitsiz)
    image.ts               — surat tekshiruvi, EXIF tozalash, thumbnail va crop geometriyasi
    media.ts               — IndexedDB media kutubxonasi, `media:<id>` havolalari, eski base64 migratsiyasi
    safeUrl.ts             — xavfsiz URL allow-list (rasm uchun `media:` ham)
  components/
    invitation/            — InvitationCanvas (12 layout), ScaledFrame, TemplateThumb
    editor/MediaLibrary.tsx — media kutubxonasi, yuklash navbati, kadrlash oynasi
    media/SafeImage.tsx    — `media:` havolasini yechish va buzuq rasmga fallback
    three/                 — EnvelopeScene, BookScene, teksturalar, InvitationOpener
  hooks/useMediaSrc.ts     — media havolasini IndexedDB blob URL ga aylantiradi
  pages/                   — Home, Templates, Dashboard, Editor, InvitationPublic, Guests,
                             Admin, Settings, NotFound
  state/StudioContext.tsx  — ish maydoni holati, avtosaqlash, barcha amallar
  styles/                  — tokens, base, app, pages, invitation
public/images/             — tahririy suratlar (shablonlar uchun standart)
supabase/                  — migratsiya va RLS siyosatlari (kelajakdagi backend uchun)
```

---

## 4. Shablon arxitekturasi

Har bir shablon — `layout + palette + font + photo + 3D rejimi` kombinatsiyasi.

- **12 ta haqiqiy kompozitsiya**: klassik ramka, jurnal bo'linishi, surat ustida, faqat harf,
  gul ravoq, dastur chizig'i, rangli polosa, tipo bosma, tun va oltin, Shveytsariya plakati,
  karta + QR, lenta. Ular shunchaki rang varianti emas — tuzilishi boshqacha.
- **104 ta shablon** = 16 kompozitsiya × turli palitra/tipografiya/kayfiyat, kategoriyalar
  bo'ylab taqsimlangan.
- Yangi shablon qo'shish: `src/lib/templates/catalog.ts` dagi `SEEDS` massiviga bitta yozuv
  qo'shing. Yangi kompozitsiya kerak bo'lsa `InvitationCanvas.tsx` ga yangi layout va
  `invitation.css` ga uning uslubi qo'shiladi.

### 4.1 Sahifa blueprinti (`src/lib/templates/blueprint.ts`)

Mehmon sahifasining tuzilishi endi React komponentida emas, **ma'lumotda** turadi:

- `SECTION_LIBRARY` — mavjud bloklar (taklif maktubi, sana/sanoq, dastur, manzil, to'yona, RSVP).
- `LAYOUT_SECTIONS` — har bir kompozitsiya uchun o'qish tartibi. Dastur chizig'i dasturdan
  boshlanadi, plakat sanadan, surat ustida kompozitsiya manzildan — bu shablonning tuzilishi,
  rang varianti emas.
- `normalizeSections()` — saqlangan tartibni shablon tartibi bilan birlashtiradi: noma'lum id
  tashlanadi, keyin qo'shilgan bo'lim oxiriga qo'shiladi (eski loyiha blok yo'qotmaydi).
- `moveSection()`, `toggleSection()`, `sectionPlan()` — muharrir va ommaviy sahifa ishlatadigan
  sof funksiyalar.

Muharrirda (Dizayn → «Sahifa bo'limlari») mezbon bo'limni o'chirishi va tartibini
ko'chirishi mumkin; `InvitationExperience` shu reja bo'yicha render qiladi va RSVP
o'chirilganda sahifadagi RSVP tugmasi ham yo'qoladi. 100+ shablon qo'shish uchun yangi
komponent kerak emas — `SEEDS` yozuvi va (agar kerak bo'lsa) bitta `LAYOUT_SECTIONS` qatori.

---

## 5. Muharrir

- Jonli ko'rinish bir xil 820×1180 kanvasda ishlaydi (muharrir, ommaviy sahifa va 3D
  teksturalar bir xil natija beradi).
- Bekor qilish/qayta bajarish: tez yozish bitta qadamga birlashtiriladi (700 ms oyna).
- Avtomatik saqlash: 450 ms debounce, `beforeunload` da majburiy saqlash.
- Validatsiya: tadbir nomi, ism, sana, joy majburiy; vaqt `18:00` formatida; matn ≤ 900 belgi.
  Xatolar maydon ostida va nashr etishda to'siq sifatida ko'rsatiladi.
- Suratlar 1600px gacha kichraytiriladi (JPEG 0.82) — brauzer xotirasini tejash uchun.
- Kvota to'lsa, yuqorida aniq ogohlantirish chiqadi (jimgina yo'qotish yo'q).
- **Bosib tahrirlash**: kanvasdagi ism, matn, sana, vaqt, joy yoki manzilni bosish o'sha
  maydonni ochib, fokuslaydi (kanvasdagi elementlar `data-field` bilan belgilangan).
- **Masshtab**: sahna panelida `− / 100% / +` (60–160%). Nolga bosilsa asl masshtabga qaytadi.
- **Klaviatura**: `Ctrl/Cmd + Z` bekor qilish, `Ctrl/Cmd + Shift + Z` qayta bajarish,
  `Ctrl/Cmd + S` saqlash tasdig'ini ko'rsatadi (saqlash baribir avtomatik).

---

## 6. 3D va harakat

- `EnvelopeScene` — qalin qog'oz korpusi, ichki astar (endpaper teksturasi), yon va pastki
  buklamalar, haqiqiy qalinlikdagi karta (6 tomonli material: old tomoni bosma, chetlari
  qog'oz), ikki tomonlama qopqoq va bosma monogrammali mum muhr. Muhr burilib kichrayadi,
  karta ko'tarilib oldinga chiqadi, issiq yorug'lik chaqnashi so'nadi.
- `BookScene` — muqova umurtqa atrofida ochiladi (yopiq kitob markazda turadi va ochilganda
  varaqlar markazga suriladi), 4 varaq uchlari egilib buriladi, sahifa bloki, muqova qatlami,
  lentacha va yelka. Muqova ichida endpaper naqshi.
- Soyalar: `shadowMaterial` pol tekisligida, faqat `mid`/`high` qurilmalarda (pastda o'chiriladi).
- Pointer paralaksi: sichqoncha harakatiga obyekt bir necha gradus engashadi (tegishli
  qurilmalarda o'chadi).
- Teksturalar `canvas`da chiziladi — taklifnoma matni haqiqiy 3D yuzada ko'rinadi.
- Harakatni kamaytirish: OS sozlamasi yoki `Sozlamalar → Harakat`. Statik rejimda 3D
  yuklanmaydi ham (kod bo'linishi), taklifnoma to'g'ridan-to'g'ri ochiladi.
- **Ishlash**: `useInView` orqali scena ekrandan chiqqanda yoki tab yashirilganda render
  to'xtaydi; DPR 1.6 bilan cheklangan, `performance.min = 0.6` adaptiv sifat beradi;
  telefonlarda daraja `high` ga chiqmaydi; 3D chunk tugma hover/fokusida oldindan yuklanadi.
- Three.js alohida chunk sifatida yuklanadi va faqat 3D kerak bo'lganda.

---

## 7. Musiqa

Barcha treklar `src/lib/music.ts` da Web Audio API orqali sintezlanadi: akkord progerssiyasi,
pad, bas, siyrak melodiya va generatsiya qilingan reverb. Tashqi audio fayl yo'q, litsenziya
cheklovi yo'q. Ovoz `AudioContext` faqat foydalanuvchi bosishidan keyin ochiladi — brauzer
siyosatiga mos.

---

## 8. Mehmonlar, RSVP va maxfiylik

- Har bir mehmonga 10 belgili token: `/i/<slug>/g/<token>`.
- Shu havola orqali kelgan tashrif mehmonga bog'lanadi va RSVP formasi oldindan to'ldiriladi.
- **Ommaviy havola `/i/<slug>` anonim**: kim ochgani aniqlanmaydi va shaxsiy kuzatuv deb
  ko'rsatilmaydi.
- Saqlanadi: tashrif vaqti, qurilma turi (mobil/planshet/kompyuter), mehmon bog'lanishi
  (faqat shaxsiy havola bo'lsa), RSVP javobi.
- Saqlanmaydi: IP manzil, to'liq user-agent, joylashuv, uchinchi tomon trekerlar.
- Bularning hammasi ommaviy RSVP formasida mehmonga tushuntiriladi.

---

## 9. AI yordamchi

AI **faqat** server proksisi orqali ishlaydi. Brauzerda API kalit yo'q va brauzer provayderga
to'g'ridan-to'g'ri murojaat qilmaydi. Oqim: brauzer → `/api/ai` → OpenAI-mos provayder.

### Fayllar

- `api/_ai-core.ts` — so'rovni tekshirish, kategoriya/uslub/uzunlik bo'yicha prompt qurish,
  provayderga so'rov yuborish (20 s server timeouti). Kalit faqat shu yerda o'qiladi.
- `api/ai.ts` — Vercel uslubidagi serverless funksiya (`GET` holat, `POST` vazifa).
- `vite.config.ts` — `vite dev` va `vite preview` uchun `/api/ai` middleware; aynan shu
  `_ai-core.ts` mantiqini ishlatadi, alohida server kerak emas.
- `src/lib/ai.ts` — brauzer mijozi: holat tekshiruvi, 25 s timeout, aniq xato turlari.
- `src/components/editor/AiAssistant.tsx` — muharrirdagi AI paneli: vazifa, til, uslub,
  uzunlik, preview, tahrirlash va faqat foydalanuvchi roziligi bilan qo'llash.

### Sozlash

Serverda (yoki lokal `.env` da, `vite dev`/`vite preview` ularni server tomonida o'qiydi):

```env
AI_API_KEY=<provayder kaliti>      # yoki OPENAI_API_KEY
AI_MODEL=gpt-4o-mini
AI_API_URL=                        # bo'sh bo'lsa OpenAI; yoki .../v1 yoki to'liq .../chat/completions
```

**Kalit nomiga `VITE_` qo'shmang.** `VITE_*` o'zgaruvchilari brauzer to'plamiga tushadi.
`.env.example` dagi `VITE_AI_ENDPOINT` faqat ixtiyoriy: o'z proksingiz manzilini ko'rsatish
uchun. U bo'sh bo'lsa, ilova `/api/ai` dan foydalanadi.

Provayder OpenAI-mos chat-completions API bo'lishi kerak (masalan OpenAI yoki BytePlus
ModelArk: `AI_API_URL` va `AI_MODEL` ni provayder hujjatiga moslang).

### Shartnoma

```
GET  /api/ai  → 200 { configured, provider, model, reason }   // kalit qiymati qaytmaydi

POST /api/ai  Content-Type: application/json
{
  "task": "message | rewrite | fix | translate",
  "language": "uz | ru | en",
  "targetLanguage": "uz | ru | en",
  "style": "formal | sincere | romantic | traditional",
  "length": "short | medium | long",
  "category": "nikoh | fotiha | sunnat | tugilgan-kun | ...",
  "text": "mavjud matn (rewrite, fix, translate uchun)",
  "context": { "eventTitle": "...", "names": "...", "hosts": "...", "dateISO": "...", "timeText": "...", "venue": "..." }
}
→ 200 { "content": "..." }
```

Server xatolari: `400` noto'g'ri so'rov, `503 { code: "not-configured" }` kalit yo'q,
`429` band, `502` provayder xatosi, `504` timeout. Provayder javobi brauzerga o'zgartirilmasdan
uzatilmaydi. So'rov hajmi 32 KB, matn 2000 belgi bilan cheklangan; boshqa saytdagi
brauzerlar `Origin` tekshiruvi bilan rad etiladi.

### Xatti-harakat

- Tillar: o'zbek (lotin), rus, ingliz. Kategoriyalar: nikoh, fotiha, qiz uzatish, sunnat,
  beshik, tug'ilgan kun, yubiley, bitiruv, nahor oshi, korporativ va boshqa.
- Uslublar: rasmiy, samimiy, romantik, an'anaviy. Uzunlik: qisqa / o'rta / keng.
- Natija avval ko'rib chiqiladi va tahrirlanadi; maydon faqat «Mavjud matnni almashtirish»
  yoki «Matnni joylash» bosilganda yangilanadi. «Bekor qilish» matnni o'zgartirmaydi.
- Kalit bo'lmasa yoki server ishlamasa panel buni ochiq aytadi va sozlash yo'riqnomasini
  ko'rsatadi; barcha matn maydonlari qo'lda tahrirlash uchun ochiq qoladi. Soxta AI javobi
  hech qachon qaytmaydi.
- `VITE_AI_ENDPOINT` bilan tashqi proksi ishlatilsa, u yuqoridagi POST shartnomasini bajarishi
  kerak; `GET` 404/405 qaytarsa ham mijoz uni ulangan deb hisoblaydi.

### Hosting

Vercel `api/` papkasidagi funksiyalarni avtomatik marshrutga aylantiradi: `/api/ai`, `/api/og`,
`/api/sitemap`, `/health` va `/health/ready` (`vercel.json` dagi rewrites orqali). Boshqa statik hostingda
`api/` funksiyalari ishlamaydi: yo Node marshrutini qo'shing, yo `VITE_AI_ENDPOINT` ga tashqi
proksini ko'rsating. Aks holda AI paneli «AI serveri topilmadi (HTTP 404)» deb ko'rsatadi.
Deploy, monitoring va rollback bo'yicha to'liq qo'llanma: `docs/DEVOPS_INFRASTRUCTURE.md` va
`docs/OPERATIONS_RUNBOOK.md`.

---

## 10. Backend va xavfsizlik (Supabase)

### 10.1 Ulangan holat (2026-12-07)

Supabase loyihasi `.env` orqali ulandi:

```env
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable / anon key>
```

Kodda amalga oshirilgani:

- `src/lib/supabase.ts` — mijoz faqat env bo'lsa yaratiladi (publishable key, service-role yo'q).
- `src/lib/remote.ts` — `invitations` CRUD (slug bo'yicha upsert), `guests` (token bo'yicha
  upsert), `guest_by_token` RPC, RSVP va tashrif yozuvlari, `invitation-media` bucketga yuklash.
- `/kirish` sahifasi — email/parol bilan kirish va ro'yxatdan o'tish, «Loyihalarni bulutga
  yuklash», «Bulutdan olish», chiqish.
- Nashr etishda, agar hisobga kirilgan bo'lsa, taklifnoma serverga yoziladi; mehmon sahifasi
  lokal nusxa bo'lmasa `/i/:slug` orqali serverdan o'qiydi (RLS: faqat `published`).
- Shaxsiy havola `guest_by_token` orqali yechiladi — `guests` jadvali anon kalitga yopiq.
- RSVP va tashriflar serverga yoziladi; jurnal hech qachon mehmon sahifasini buzmaydi.
- Suratlar kirgan foydalanuvchi uchun Storage'ga progress bilan yuklanadi; xatoda lokal
  IndexedDB media kutubxonada qoladi (localStorage ichiga base64 yozilmaydi).

**Qo'lda bajariladigan bir qadam:** jadvallar hali yaratilmagan. Supabase Dashboard →
**SQL Editor** → `supabase/migrations/0001_init.sql` mazmunini qo'yib **Run** bosing. Shundan
keyingina hisob, nashr va RSVP serverda ishlaydi (hozir API javobi: `invitations` topilmadi).
Keyingi xavfsizlik tuzatishlari `supabase/migrations/0004_security_final.sql` da; ular ham
qo'lda qo'llanadi (storage select siyosati va bucket cheklovlari).

### 10.1 Media kutubxonasi

- **Tekshiruv:** `image.ts` fayl sihirli baytlarini (JPG/PNG/WebP) tekshiradi, 12 MB, 64×64 dan
  12000 px gacha va 50 MP chegaralarini qo'llaydi. Xato matni foydalanuvchiga aniq ko'rsatiladi.
- **EXIF/GPS:** har bir rasm canvas orqali qayta chiziladi (orientatsiya `from-image` bilan
  hisobga olinadi) va WebP (kerak bo'lsa JPEG) sifatida saqlanadi; eski EXIF/GPS metadata
  chiqmaydi.
- **Saqlash:** manba nusxa (eng katta tomoni 2000 px), thumbnail (320 px) va kesilgan
  variantlar (1400/1200 px) IndexedDB `taklifnoma-media` bazasida (`meta`, `blobs`) turadi.
  Taklifnomada faqat qisqa `media:<id>` havolasi yoziladi; localStorage'da base64 yo'q.
- **Migratsiya:** eski loyihadagi `data:image/...` suratlar muharrir ochilganda avtomatik
  kutubxonaga ko'chiriladi (hisob bo'lsa bulutga ham).
- **UI:** `MediaLibrary.tsx` — kutubxona gridi, ko'p faylli navbat, foizli progress, uchta joy
  (asosiy/portret/qo'shimcha), 8 tagacha galereya, almashtirish, o'chirish (ishlatilayotgan
  surat bloklanadi), kadrlash oynasi (nisbat tanlash, sudrab joylash, zoom/offset sliderlari).
- **Bulut:** kirgan foydalanuvchi uchun XHR orqali `invitation-media/{userId}/...` ga
  progress bilan yuklanadi; sessiya/ruxsat xatosi aniq xabar bilan lokal saqlashga qaytadi.
  `deleteMediaByUrl` bulut nusxasini ham o'chiradi. RLS talab qiladi: bucket yo'li
  `{auth.uid()}/...` bo'lishi shart.
- **Xavfsizlik va fallback:** rasm URLlari `safeUrl.ts` allow-list'idan o'tadi (`media:` faqat
  rasm turi uchun); `SafeImage.tsx` yuklanmagan rasmda avval shablon suratiga, keyin mahalliy
  placeholder SVG ga o'tadi.
- **Cheklov:** hisobsiz (mehmon) rejimda `media:` havolalar faqat shu brauzer/qurilmada
  ochiladi; boshqa qurilmada ko'rinishi uchun hisob bilan bulutga yuklash kerak.

Hozirgi ilova lokal-first: hisobsiz ham ishlaydi, ma'lumot brauzerda. Ko'p foydalanuvchili
versiya uchun `supabase/` papkasida tayyor migratsiya va RLS siyosatlari bor:

- `supabase/migrations/0001_init.sql` — jadvallar, indekslar, RLS, `is_admin()`, RSVP
  `guest_by_token()` RPC, storage bucket siyosatlari.
- `supabase/README.md` — qo'llash tartibi va adapterni ulash bosqichlari.

Muhim: admin panelidagi qulf — **faqat qurilma darajasidagi qulflash**, u xavfsizlik chegarasi
emas. Haqiqiy avtorizatsiya serverda (RLS + admin roli) bo'lishi kerak va ilova buni
yashirmaydi.

---

## 11. Ishlash va qulaylik

- Route darajasida kod bo'linishi (`React.lazy`): muharrir, ommaviy sahifa, admin, mehmonlar.
- 3D faqat kerak bo'lganda yuklanadi; `three` alohida chunk.
- Suratlar `loading="lazy"`, `decoding="async"`; shablon kartalari CSS kompozitsiya
  (104 ta og'ir DOM render o'rniga yengil miniatyura).
- Klaviatura: barcha tugmalar fokuslanadi, `:focus-visible` ko'rinadi, modal `Esc` bilan
  yopiladi, forma maydonlari `label` bilan bog'langan.
- Semantika: `main`, `header`, `footer`, `nav`, `table`, `dl`.
- Gradientlar yo'q; ranglar kontrasti matn uchun tekshirilgan (qorong'i palitralarda matn
  ochiq, aksent esa metall ton).

---

## 12. Ma'lum cheklovlar

- Havolalar faqat shu qurilmada ishlaydi (lokal saqlash). Boshqa qurilmada ochish uchun
  backend kerak.
- Suratlar localStorage emas, IndexedDB'da saqlanadi; localStorage faqat qisqa `media:`
  havolalarini tutadi. Brauzer xotirasi to'lsa yuklash xato bilan to'xtaydi.
- Hisobsiz rejimda suratlar faqat shu qurilmada; Supabase Storage integratsiyasi hisob va
  tirik Supabase loyihasini talab qiladi (bulut yuklash oqimi ushbu muhitda sinalmadi).
- Buyurtmalar, to'lov, email eslatmalar, ko'p tilli avtomatik tarjima — yo'q (yuqoridagi
  jadvalga qarang).
- 3D WebGL talab qiladi; qo'llab-quvvatlanmasa statik rejim ishlaydi.

## 13. Qo'lda tekshirilgan

Ishlab chiqish vaqtida quyidagilar haqiqiy brauzerda bajarildi:

- `npm run build` (tsc + Vite) — xatosiz o'tadi.
- `/`, `/shablonlar`, `/boshqaruv`, `/editor/:id`, `/i/:slug`, `/admin`, `/sozlamalar` —
  konsolda xatolik yo'q (faqat React Router'ning v7 kelajak bayroqlari haqida ogohlantirish).
- Shablondan loyiha yaratish → muharrirda jonli ko'rinish → nashr etish → ommaviy havola va QR.
- 3D konvert ochilishi → taklifnomaga o'tish.
- RSVP formasi yuborilishi va localStorage'ga yozilishi.
- Admin qulfi va panel tablari.
- 288 px kenglikda barcha asosiy sahifalarda gorizontal toshish yo'qligi (topilgan va tuzatilgan
  uchta real muammo: filtr tablari, admin filtri, sozlamalar paneli).
- Yangi 3D: konvert sahnasi mount bo'ladi, ochilish tugmasi 2.4 s dan keyin taklifnomaga
  o'tadi; kitob sahnasi muharrirning «3D ko'rish» oynasida xatosiz mount bo'ladi.
- Bosib tahrirlash: kanvasdagi ism bosilganda «Kontent» tabi ochilib, `firstName` maydoni
  fokuslanadi.

Tekshirilmagan: real iOS/Android qurilmalarda 3D ishlashi, past darajali qurilmada FPS,
Supabase migratsiyasini haqiqiy loyihada qo'llash (kalitlar yo'q), AI proksisi (endpoint yo'q).
3D animatsiyaning yakuniy vizual kompozitsiyasi preview panelida kadr o'lchamlari
noto'g'ri olinayotgani uchun piksel darajasida tasdiqlanmagan — brauzerda o'zingiz ko'ring.

## 14. Keyingi qadamlar

1. Supabase Auth + `invitations` jadvali adapter (lokal adapter bilan bir xil interfeys).
2. Suratlarni Supabase Storage'ga ko'chirish (base64 o'rniga).
3. Mehmon havolalarini imzolangan tokenlar bilan himoyalash.
4. Email/SMS eslatmalar va `.ics` kalendar taklifi.
5. To'lov + buyurtma oqimi.

## 19. GitHub workflow va CI/CD

Bu loyihada professional GitHub workflow va avtomatlashtirilgan CI/CD tizim ishlatiladi.

### Branch strategy

- `main` — production ready kod, her push avtomatli publish bo'ladi
- `develop` — integratsiya branch, oddiy feature branch'lar birlashtiriladi
- `feature/*` — yangi funktsiyalar uchun maxsus branch

### Commit standartlari

Foydalanalat: Conventional Commit format:
```
<type>(<scope>): <subject>
masalan: feat: add support ticket creation
fix: resolve ticket status update bug
docs: update README workflow
ci: add GitHub Actions pipeline
refactor: simplify component
```

Qabul qilinayotganlar: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.

### GitHub Actions CI/CD pipeline

Avtomatik tekshiruvlar `.github/workflows/ci.yml` da konfiguratsiyalangan (2026-12-23 dan yangilangan):

1. **Frontend** — `npm ci`, `npm run check:env`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run deploy:check`; `dist` artefaktini saqlaydi.
2. **Tests** — Bun orqali `tests/` dagi barcha testlar (`bun test tests`).
3. **Python** — `ruff check tools` va data intelligence, media factory, admin ops testlari.
4. **Security** — `npm audit --audit-level=high` va `.env` fayli git'da yo'qligini tekshirish.

CI avtomatik deploy qilmaydi va tag yaratmaydi. Vercel'ga ulangan bo'lsa, deploy Vercel Git integratsiyasi orqali bo'ladi. To'liq ma'lumot: `docs/DEVOPS_INFRASTRUCTURE.md`.

### Development va Production ajralishi

- `npm run dev` — lokal dev server (`127.0.0.1:5173`), `/api/ai`, `/health`, `/health/ready` middleware bilan.
- `npm run build` — production build (`tsc -b`, `vite build`, service worker stamp, sitemap).
- `npm run deploy:check` — build va Vercel konfiguratsiyasini tekshiradi.
- `.env.example`, `.env.development.example`, `.env.production.example` — xavfsiz namunalar; haqiqiy `.env` commit qilinmaydi.
- `npm run check:env` — o'zgaruvchilarni qiymatlarni chiqarmasdan tekshiradi.
- Docker va FastAPI ishlatilmaydi; sabablari `docs/DEVOPS_INFRASTRUCTURE.md` da yozilgan.

### Commit tartibi

1. `git status` - holatni tekshirish
2. Faqat o'zgartirilgan fayllarni saqlash
3. `npm run typecheck` va `npm run build` bajarish
4. Commit yaratish (conventional format)
5. `git push origin main` - GitHub'ga yuborish

Har bir keyingi vazifada `git status` bilan boshlanadi vafaqat bajarilgan vazifaga tegishli fayllar commit qilinadi.

## 15. Benchmark: Webild tahlili va bizning qarorlar

Webild — promptdan 3D, scroll-storytelling va muharrir bilan sayt yasaydigan builder.
Uning kuchli tomonlarini o'rgandik, lekin **dizaynini ko'chirmadik** va uning ish
modelini (sayt generatsiyasi) takrorlamadik: bizning mahsulot — taklifnoma, ya'ni
bitta marosim uchun bir varaq, bayramona ochilish va mehmonlar oqimi.

**Olingan g'oyalar (moslashtirilgan):**

| Webild yondashuvi | Bizda qanday amalga oshdi |
| --- | --- |
| 3D Mode: obyekt sahna markazida, yumshoq yorug'lik, soya | Konvert/kitob sahnasi: real soyalar, issiq yorug'lik chaqnashi, pointer paralaksi |
| «Google Doc» kabi bosib tahrirlash | Kanvasda ism/matn/sana/joyni bosish → maydon fokusi (faqat muharrirda) |
| AI bilan tahrirlash | AI paneli mavjud, lekin endpoint bo'lmasa **hech narsa yasamaydi** — sozlash kartasi ko'rsatiladi |
| Tayyor shablon galereyasi | 104 shablon / 16 kompozitsiya, har biri haqiqiy kanvas bilan |
| Scroll storytelling | Bir sahifali marosim oqimi: ochilish → taklifnoma → RSVP (ortiqcha scroll yo'q) |

**Rad etilganlari:** gradientli «AI dashboard» estetikasi (bizda gradient umuman yo'q),
cheksiz animatsiya (harakatni kamaytirish rejimi bor), soxta AI demo, Webild brendi yoki
uning tayyor matnlari.

**Backup:** `backup/source-before-webild-upgrade-2026-12-06.tar.gz` — o'zgarishlardan
oldingi manba (73 fayl). Tiklash: `tar -xzf backup/source-before-webild-upgrade-2026-12-06.tar.gz`.

## 16. Marketplace-first UX (yangi tuzilma)

Bosh sahifa endi bitta "qora-oltin" taklifnomaga emas, **shablon bozoriga** qurilgan:
birinchi ekranda qidiruv, kategoriya chiplari va katalog kartochkalari ko'rinadi.

**Yangi marshrutlar**

| Yo'l | Sahifa |
| --- | --- |
| `/` | Bosh sahifa: qisqa hero + katalog + kategoriyalar + 3D + qadamlar |
| `/shablonlar` | Katalog: qidiruv, chiplar, 3D/sevimli filtri, 104 shablon |
| `/kategoriya/:id` | Kategoriya sahifasi (11 tur: nikoh, fotiha, beshik...) |
| `/shablon/:id` | To'liq shablon sahifasi: jonli preview, 3D ochilish, musiqa |
| `/editor/:id` | 3 ustunli muharrir |
| `/boshqaruv`, `/boshqaruv/mehmonlar/:id`, `/admin`, `/sozlamalar` | Avvalgidek |

**Komponentlar**: `CategoryChips`, yangi `TemplateCard` (katta preview + "Ko'rish" +
"Shu shablondan foydalanish"), `TemplateThumb` miniaturalari, yangi `marketplace.css`.

**Dizayn**: bitta uslub emas — har bir shablon o'z palitrasi va kompozitsiyasida
(`artDirection()` shu palitrani "Elegant ivory", "Emerald luxury", "Luxury black & gold"
kabi nomlar bilan ko'rsatadi). Gradient yo'q.

**Muharrir**: janubda 3 ustun — chapda bo'limlar, markazda jonli kanvas (masshtab,
bosib tahrirlash), o'ngda tezkor palitra/shrift/kompozitsiya/3D. O'ng ustun 1240px dan
tor ekranlarda yashiriladi (telefonda ish stoli buzilmasin).

**Halol cheklovlar**: login/ro'yxatdan o'tish sahifasi yo'q — loyihada server autentifikatsiyasi
hali ulanmagan, soxta kirish ekrani yasamadik. `Narxlar` sahifasi ham yo'q: to'lov oqimi
mavjud emas. Admin panel va mehmonlar bo'limi avvalgi ko'rinishida.

## 17. Product roadmap va birinchi P1 slice

To'liq roadmap artefakt sifatida: **«Digital Invitation Studio — Product Roadmap va UX Flow (2026)»**
(15 funksiya, har biri uchun muammo, biznes qiymati, UX, texnik arxitektura, API, xarajat,
xavfsizlik, murakkablik va test mezonlari; P0/P1/P2).

Kodda shu bosqichda bajarilgani — **Smart QR Check-in (P1)**:

- `Guest.checkedInAt` maydoni (eski ma'lumotlar uchun ixtiyoriy, migratsiya kerak emas).
- `setGuestCheckIn(invitationId, guestId, checkedIn)` — kontekst amali, sanani yozadi.
- Mehmonlar sahifasida **«Kirish nazorati»** paneli: QR kod oxirini yoki havolani kiritib
  mehmonni «kirdi» deb belgilash; takroriy kod va noma'lum kod uchun aniq xato xabari.
- Jadvalda yangi **«Kirish»** ustuni: `Belgilash` / `Kirgan` (vaqt bilan), qaytarish mumkin.
- Beshinchi stat kartasi: **Kirganlar** — foiz va o'tirindiqlar soni.
- CSV eksportga `Kirish` ustuni qo'shildi.
- Test: mehmon qo'shish → kod `2SCB7S` bilan check-in (`checkedInAt` yozildi, 100%) →
  takroriy kod xatosi → bekor qilish (`null`) → mehmonni o'chirish (test ma'lumoti tozalandi).

Keyingi P1: personalizatsiya (mehmon ismi bilan salomlashuv), `.ics` kalendar, tavsiyalar,
yangi 8 ta layout (12 → 20), keyin 100+ shablon matritsasi.

## 18. Adaptiv 3D dvigatel (barcha qurilmalar uchun)

3D hech qayerdan olib tashlanmadi: sifat qurilmaga qarab **uch darajaga** bo‘linadi va
o‘lchangan kadr tezligi bo‘yicha yana pasayadi.

### Darajalar (`src/lib/quality.ts`)

| | HIGH | BALANCED | PERFORMANCE |
| --- | --- | --- | --- |
| DPR | 1–2 | 1–1.5 | 1–1.15 |
| Antialias | ha | ha | yo‘q |
| Soyalar | 2048px | 1024px | o‘chiq |
| Tekstura | 100% | 75% | 50% |
| Sahifa segmentlari | 24 | 16 | 8 |
| Anisotropiya | 8 | 4 | 1 |
| Zarrachalar | 160 | 80 | 24 |
| Material | Standard (PBR) | Standard | Lambert |
| Normal qayta hisoblash | har kadr | har 2 | har 3 |
| Dekorativ qatlamlar | to‘liq | to‘liq | qisqartirilgan |

### Daraja qanday tanlanadi

RAM yetarli emas. `readCapabilities()` quyidagilarni o‘qiydi: WebGL/WebGL2 mavjudligi,
`WEBGL_debug_renderer_info` orqali GPU nomi, `MAX_TEXTURE_SIZE`, yadro soni, xotira,
touch/ekran sinfi va `saveData`. Zaif GPU ro‘yxati (SwiftShader, llvmpipe, Mali-4xx/T,
Adreno 2xx–5xx, PowerVR SGX, Intel GMA/HD 2–4k) darhol PERFORMANCE beradi.

So‘ng `use3DQuality` bir marta **~1.3 s real kadr tezligini** o‘lchaydi: 40 fps dan past
bo‘lsa daraja bir pog‘ona tushadi. Batareya 20% dan kam va quvvatlanmayotgan bo‘lsa ham
tejamkor rejim tanlanadi.

### Fallback (3D ishlamasa ham taklifnoma ochiladi)

- WebGL yo‘q, `saveData` yoqilgan, xato yuz bergan yoki foydalanuvchi harakatni o‘chirgan
  bo‘lsa — `StaticCover` ko‘rsatiladi: taklifnoma palitrasi va shriftida qog‘oz karta,
  monogramm muhr, ismlar, sana, joy. Gradient ishlatilmagan.
- `SceneBoundary` render xatosini, `webglcontextlost` hodisasi esa kontekst yo‘qolishini
  ushlaydi va 2D ga o‘tadi. «3D ni qayta urinish» tugmasi bor.
- Ochish tugmasi 3D dan mustaqil: sahna yuklanmasa ham taklifnoma ochiladi.

### Harakat, batareya va boshqaruv

- `prefers-reduced-motion` va studiya sozlamasi hurmat qilinadi; ochilish ekranida
  «Harakatni kamaytirish / yoqish» tugmasi bor.
- `IntersectionObserver` + `visibilitychange`: sahna ko‘rinmasa yoki tab yashirilsa
  render to‘xtaydi.
- Telefonda: sahna ustiga tap yoki chapga/yuqoriga swipe — ochadi; `touch-action: pan-y`
  vertikal scrollni buzmaydi.
- Ovoz faqat foydalanuvchi bosishida boshlanadi (autoplay siyosati).

### Tekshiruv matritsasi (halol holat)

| Muhit | Usul | Holat |
| --- | --- | --- |
| Windows desktop, Chromium | haqiqiy brauzer, 1280×900 | ✅ sahna mount bo‘ldi, 3D ochildi |
| 375×760 mobil ko‘rinish | brauzer o‘lchami (emulyatsiya) | ✅ toshish 0, 2D cover 240×380, UI ustma-ust emas |
| WebGL yo‘q / reduced motion | UI orqali majburiy 2D | ✅ StaticCover, taklifnoma ochildi |
| macOS / iPhone / iPad / Android | — | ⬜ **sinanmagan** (qurilma yo‘q) |
| Past quvvatli Android | — | ⬜ **sinanmagan** |

Qurilmada sinanmagan natijani «tekshirildi» deb hisoblash noto‘g‘ri — yuqoridagi ⬜ lar
qo‘lda sinovni kutmoqda. Sinovda FPS (1 daqiqa), birinchi kadrgacha vaqt, JS heap va
`webglcontextlost` soni yoziladi.

## 19. Account settings markazi (`/sozlamalar`)

`src/pages/Settings.tsx` — 10 bo‘limli, dashboard uslubidagi sozlamalar markazi:

1. **Profil ma'lumotlari** — ism, telefon, bog‘lanish emaili, studiya nomi; maydon
   tekshiruvi, `Saqlanmagan o‘zgarishlar` / `Saqlanmoqda…` / `Saqlandi · HH:MM` holati va
   sahifadan chiqishda ogohlantirish (`beforeunload`). Ochilmagan o‘zgarish «Bekor qilish»
   bilan qaytariladi.
2. **Profil rasmi** — `saveAssetFromFile` orqali WebP (768px gacha, 160px nusxa) IndexedDB
   media kutubxonasiga saqlanadi; kirgan hisobda Supabase Storage ga progress bilan
   yuklanadi, eski havola tozalanadi, olib tashlash va bosh harflar fallback’i bor.
3. **Email sozlamalari** — bog‘lanish emaili (profil saqlashi bilan) va Supabase Auth hisob
   emailini o‘zgartirish (tasdiqlash havolasi yuboriladi).
4. **Til tanlash** — `uz/ru/en`; mehmon taklifnomalarining standart tili
   `taklifnoma.language` ga yoziladi (studiya interfeysi o‘zbekcha qoladi — UI’da ochiq
   yozilgan).
5. **Theme tanlash** — yorug‘/tungi/tizim; `html[data-theme]` va `tokens.css` tokenlari
   orqali butun ilovaga qo‘llanadi, `main.tsx` da renderdan oldin o‘rnatiladi. Harakat va
   3D sifat rejimlari ham shu yerda.
6. **Bildirishnomalar** — haqiqiy brauzer `Notification` API ruxsati va sinov xabari;
   email bildirishnoma tanlovlari profil/eksportda saqlanadi (pochta yuborish serveri hali
   ulanmagan — UI’da yozilgan).
7. **Xavfsizlik** — joriy parolni qayta tekshirib yangi parol o‘rnatish (Supabase Auth);
   diagnostika paneli (AI endpoint holati, admin/hujjat havolalari).
8. **Faol sessiyalar** — joriy sessiya qurilma/tur/brauzer/vaqt ma'lumotlari va barcha
   qurilmalardan chiqish (`signOut({ scope: 'global' })`) tasdiqlash modali bilan. Supabase
   foydalanuvchi API’si boshqa qurilmalar ro‘yxatini bermaydi, shuning uchun soxta qatorlar
   ko‘rsatilmaydi.
9. **Eksport** — profil, sozlamalar, loyihalar, mehmonlar, RSVP, sevimlilar va media
   metadatasini JSON faylga yuklab olish.
10. **Akkauntni o‘chirish** — qurilma ish maydonini tozalash (`TOZALASH` yozib tasdiqlash)
    yoki akkauntni butunlay o‘chirish (`O‘CHIRISH`; kirgan hisobda joriy parol ham). Oxirgi
    amal `delete_own_account()` RPC ni talab qiladi; RPC/migratsiya bo‘lmasa xato ko‘rsatiladi
    va lokal ma’lumot **o‘chirilmaydi**.

**Saqlash va xavfsizlik:** sozlamalar lokal-first — `StudioContext` avtosaqlashi (~450ms,
`beforeunload`) ishlaydi; profil maydonlari aniq «Saqlash» bilan yoziladi va hisobga kirgan
bo‘lsa `saveRemoteProfile(account.id, …)` orqali faqat o‘z qatoriga (`.eq('id', userId)`,
RLS) 900ms debounce bilan yuboriladi. `0005_account_settings.sql` qo‘llanmagan bo‘lsa, faqat
`full_name`/`phone` saqlanadi va ogohlantirish ko‘rsatiladi. Boshqa foydalanuvchining
sozlamalarini o‘zgartirish yo‘li yo‘q (RLS + `id = auth.uid()`).

**Migratsiya:** `supabase/migrations/0005_account_settings.sql` — `profiles.avatar_url`,
`profiles.preferences jsonb`, yangi ustunlarga UPDATE granti va `delete_own_account()`
(`security definer`, argument yo‘q — faqat `auth.uid()` ni o‘chiradi). Qo‘lda qo‘llanadi:
`supabase db push` yoki SQL editor.

**Fayllar:** `src/lib/account.ts`, `src/lib/theme.ts`, `src/styles/settings.css`,
`src/components/Modal.tsx` (fokus faqat modal ochilganda o‘rnatiladi).

**Halol tekshiruv holati:** brauzerda (Chromium, guest rejim) 10 bo‘lim, profil
validatsiyasi/saqlash/reload, avatar yuklash, yorug‘/tungi theme, til, bildirishnoma
ruxsati (stub) va sinov xabari, JSON eksport, xavfli modal qulfi/bekor qilish, mobil 390px
va akkauntni o‘chirish (lokal tozalash) sinovdan o‘tdi. Supabase jonli oqimlari (email
o‘zgartirish, parol, sessiyalar, bulutga saqlash, RPC orqali o‘chirish) tarmoq/konfiguratsiya
yo‘qligi sababli **sinanmagan**; 0005 qo‘llangach haqiqiy loyihada tekshirish kerak.

## 20. Yagona design system

Barcha CSS fayllar audit qilindi va umumiy qatlam `src/styles/design-system.css`
ga yig‘ildi. U `main.tsx` da eng oxirida import qilinadi; `tokens.css` esa
yagona token manbasi.

**Dizayn yo‘nalishi:** premium editorial — ivory (`#f5f1e8`), warm white
(`#fbf8f1`), deep black (`#191510`), muted gold (`#8a6438`). Gradientlar yo‘q,
glassmorphism yo‘q, kartalar va modallar kvadrat (radius 0). Doira/pill faqat
status nuqtasi, avatar va ataylab yumaloq media uchun.

**Shriftlar:** mavjud brend shriftlari saqlangan — sarlavhalar uchun Cormorant
Garamond (serif), interfeys uchun Inter, geometrik yorliqlar uchun Jost.
Loyihada Michroma/Tenor Sans yuklanmagan; ularning o‘rniga mavjud brend
shriftlari tokenlar orqali izchil qo‘llanadi.

**Tokenlar (`tokens.css`)**

| Guruh | Asosiy tokenlar |
| --- | --- |
| Rang | `--paper`, `--paper-2`, `--surface`, `--surface-2`, `--ink`, `--ink-2`, `--muted`, `--line`, `--line-strong`, `--accent`, `--accent-ink`, `--accent-soft`, `--gold`, `--green`, `--red`, `--warning` |
| Typography | `--font-display`, `--font-ui`, `--font-geometric`, `--text-2xs…--text-xl`, `--display-sm…--display-xl`, `--leading-*`, `--tracking-*` |
| Spacing | `--space-1…--space-10` (4px baza), eski `--s-1…--s-10` aliaslari |
| Radius | `--radius-card/control/badge: 0`, `--radius-pill: 999px`, `--radius-circle: 50%` |
| Shadow | `--shadow-xs/sm/card/lift/sheet/modal`, `--shadow-focus` |
| Layout | `--page-max: 1360px`, `--content-narrow: 720px`, `--gutter`, `--nav-h` |
| Motion/Layer | `--ease`, `--ease-out`, `--fast`, `--base`, `--z-nav/overlay/modal/toast` |

Tungi tema (`:root[data-theme='dark']`) xuddi shu rollarni teskari issiq juftlik
bilan almashtiradi; qo‘shimcha komponent override’lari minimal.

**Komponentlar (`design-system.css`)**

1. Tipografiya: `h1–h4` serif, `.display--xl/lg/md/sm`, `.eyebrow`, `.lede`, `.small`.
2. Tugmalar: `.btn` (solid ink), `--secondary`, `--ghost`, `--accent`, `--danger`,
   `--danger-ghost`, `--light`, `--outline-light`; o‘lchamlar `--sm`, `--lg`,
   `--block`; `.icon-btn`.
3. Formalar: `.field`, `.input`, `.textarea`, `.select`, `.checkbox`, `.range`,
   `.chip`, `.seg`; hover, focus (gold halo), error va disabled holatlari.
4. Kartalar: `.card` / `.panel` — surface + 1px line, radius 0, tinch holatda
   soya yo‘q; `--raised` yoki `.card--interactive` hover’da `--shadow-card`.
5. Badge/status: `.tag` / `.badge` variantlari (`--ink`, `--accent`, `--green`,
   `--danger`, `--muted`, `--solid`, `--soft`), `.status-dot--live/warning/
   danger/muted/pulse`, `.status-pill`.
6. Modallar: `.modal`, `--sm 460px`, `--md 620px`, `--lg 880px`; 640px dan pastda
   pastga yopishadigan sheet.
7. Focus/hover: yagona `:focus-visible` (2px accent outline), inputlarda gold
   halo, tugmalarda tokenli hover; `prefers-reduced-motion` hurmat qilinadi.

**Responsive breakpointlar:** `1200` (compact desktop), `1020` (tablet
landscape), `860` (tablet portrait), `640` (phone), `420` (small phone).
Media querylar CSS o‘zgaruvchisini o‘qimaydi, shuning uchun bu qiymatlar
`tokens.css` izohida shartnoma sifatida yozilgan va yangi qoidalar shunga
tayanadi. Ayrim eski maxsus layoutlar (3D sahna, taklifnoma tajribasi,
shablonlar galereyasi) o‘zlarining lokal breakpointlarini saqlab qolgan.

**Auditda tuzatilgani:** takroriy `:root` token bloklari (`polish.css`,
`studio.css`) olib tashlandi; eski gradientli `.btn::before` hover effekti
o‘chirildi; `.select`/`.chip` pill radiusi kvadratga keltirildi; `btn--danger`
va modal o‘lchamlari bitta joyda; navigatsiya uchun `display` ziddiyati
(mobil CTA/burger) tuzatildi; `base.css` faqat reset va layoutga qisqartirildi.

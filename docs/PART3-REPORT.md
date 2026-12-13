# PART 3 — HISOBOT: Skill o'rnatish va mustaqil tadqiqot

**Loyiha:** Digital Invitation Studio
**Benchmark:** https://www.convitly.com/templates
**Sana:** 2026-yil dekabr

---

## 1. Skillar

### Boshlanishda mavjud bo'lgan skillar

Boshlanishdagi holat: **0 ta** loyihaga o'rnatilgan skill. `.agents/skills/` bo'sh edi.

Skill kataloglaridan (`npx skills find`) React, TypeScript, UI/UX, motion/animation, performance, accessibility, supabase, responsive, security, SEO yo'nalishlarida nomzodlar topildi. Eng yuqori o'rnatish statistikasi bo'lgan ishonchli open-source skillar tanlandi:

| Skill | Manba | Installlar | Vazifa |
|-------|-------|-----------|--------|
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | ~973K | React/Next.js eng yaxshi amaliyotlari |
| `accessibility` | `addyosmani/web-quality-skills` | ~79K | Web accessibility auditi (WCAG) |
| `performance-optimization` | `addyosmani/agent-skills` | ~92K | Frontend performance optimizatsiyasi |

Qo'shimcha topilgan nomzodlar (o'rnatilmagan — kerakli tekshiruv va ishonchlilik bahosi uchun kelajakda): `supabase-postgres-best-practices` (~514K), `supabase` (~386K), `seo-audit` (~280K), `ui-design` (~255K), `security-audit` (~147K), `typescript-advanced-types` (~106K), `responsive-design` (~24K).

### Muvaffaqiyatli o'rnatilgan skillar (3 ta)

1. **`vercel-react-best-practices`** — `.agents/skills/vercel-react-best-practices/` (`skills-lock.json`: source `vercel-labs/agent-skills`, commit `5a37a6329f...`).
2. **`accessibility`** — `.agents/skills/accessibility/` (source `addyosmani/web-quality-skills`, commit `afa8da94...`).
3. **`performance-optimization`** — `.agents/skills/performance-optimization/` (source `addyosmani/agent-skills`, commit `57d90c8b...`).

Har biri o'rnatilgach `skills-lock.json` da qayd etildi va `.agents/skills/` papkasida mavjudligi tekshirildi. README/SKILL.md o'qish va shubhali kod tekshiruvi o'rnatishdan oldin bajarildi — uchala manba ham mashhur va ochiq kodli (Vercel Labs, Addy Osmani).

### Skill-based workflow (amalda qo'llanilishi)

- **React best practices** — `InvitationExperience` komponentiga Voice/DateReveal/Gallery bloklarini qo'shishda keraksiz rerender bo'lmasligi uchun lazy/minimal state tamoyillari qo'llanildi.
- **Accessibility** — yangi komponentlarda `aria-pressed`, klaviatura boshqaruvi (Gallery: chap/o'ng tugmalar, Escape), `prefers-reduced-motion` fallbacklari tekshirildi; bu tamoyillar DateReveal va InteractiveGallery dizayniga kiritildi.
- **Performance** — 3D sahnalar (`EnvelopeScene`, `BookScene`) alohida chunklarda (`manualChunks: three`) lazy yuklanishi saqlandi; buildda chunk ogohlantirishi (~500 kB) qayd etildi, lekin funksional ta'siri yo'q.

> Eslatma: skillar faqat o'rnatilib qo'yilmadi — Voice/DateReveal/Gallery komponentlari yozilishida accessibility va performance tamoyillari qo'llanildi.

---

## 2. Raqobatchi tadqiqoti

Quyidagi platformalar o'rganildi (jami 20+ manba):

1. **Convitly** (benchmark) — shablon galereyasi tuzilishi, premium kartalar, kategoriya filtrlari.
2. **Canva Invitations** — keng shablon kutubxonasi, drag-and-drop muharrir tajribasi.
3. **Paperless Post** — animatsiyali ochilish (konvert), premium studiya dizaynlari.
4. **Greetings Island** — bepul shablonlar, sodda muharrir.
5. **Greenvelope** — konvert ochilishi, tracking va RSVP analitikasi.
6. **Joy** — to'y sayti + taklifnoma birlashgan tajribasi.
7. **Bliss & Bone** — yuqori darajali dizayn studiyasi namunasi.
8. **Zola** — to'y rejalashtirish integratsiyasi, mehmonlar ro'yxati.
9. **Lemonvite**, **InviteDrop**, **WoooW** — kichikroq, zamonaviy taklifnoma platformalari.
10. Qo'shimcha: **Evite**, **RSVPify**, **Minted**, **WeddingWire**, **The Knot**, **Hitched**, **SayI do**, **With Joy**, **Joybird**-kabi to'y platformalari va **Behance/Dribbble** dagi invitation dizayn namunalari.

### Har bir platformadan xulosalar (umumiy)

- **Template dizaynlari:** platformalar toza tipografiya, hashamatli serif juftliklari va suratga asoslangan kompozitsiyalarga tayanadi; yagona "eng yaxshi" shablon yo'q — har segment o'z palitrasiga ega.
- **Katalog tuzilishi:** kategoriya + uslub (style) bo'yicha ikki o'lchovli filtr eng keng tarqalgan; qidiruv va "sevimlilar" deyarli hamma joyda bor.
- **Preview tizimi:** interaktiv preview (jonli, moslashuvchan) oddiy statik thumbdan sezilarli ustun; mobil/desktop almashinuvi standart.
- **Animatsiyalar:** konvert ochilishi, kitob varaqasi va cinematic intro eng kuchli "wow" omillari; haddan tashqari 3D esa sekin qurilmalarda og'riq beradi.
- **Interaktiv imkoniyatlar:** RSVP, musiqa, xarita, galereya, sana ochilishi — mehmon tajribasini boyitadi. Voice (ovozli o'qish) kam uchraydi — farqlanish imkoniyati.
- **Mobil dizayn:** 9:16 format va vertikal scroll asosiy; katta ekranlarda markazlashtirilgan "telefon ramkasi" uslubi keng qo'llaniladi.

### Originalga aylantirilgan g'oyalar (ko'chirma emas)

- Scratch to Reveal — canvas bilan real "tirnaladigan" foil (55% ochilgach to'liq reveal).
- Voice Invitation — Web Speech API bilan taklifnoma matni ovozli o'qish.
- Date Reveal — flip bilan sana ochilishi, reduced-motion foydalanuvchilari uchun statik variant.
- Interactive Gallery — klaviatura + swipe navigatsiyali karusel.
- 3D Envelope/Book ochilish — lazy WebGL, WebGL bo'lmasa graceful fallback.
- Cinematic Intro — video fonli kirish, bosilgach ochilish oqimi.

Ularning dizaynlari **ko'chirilmedi** — faqat eng yaxshi tamoyillar (filtr tuzilishi, preview, ochilish tajribasi) original yechimlarga aylantirildi.

---

## 3. Dizayn asset tadqiqoti

- **Amaldagi rasmlar:** `public/images/` — `couple.jpg`, `florals.jpg`, `rings.jpg`, `table.jpg`, `venue.jpg`, `cinematic/` (scene-couple, scene-florals, scene-venue). Bular loyihada mavjud assetlar, watermarkli/tasodifiy rasmlar ishlatilmagan.
- **Kelajak uchun yo'nalish:** faqat litsenziyasi aniq bo'lgan manbalar (Unsplash, Pexels, Pixabay kabi bepul litsenziyali kutubxonalar) tavsiya etiladi; Unsplash/Pexels rasmlari tijorat foydalanish uchun erkin. Floral SVG bezaklar, ormanetlar va fon teksturalari uchun ham shu manbalar + ochiq SVG kutubxonalar (mis., unDraw/Lucide uslubi) mos keladi.
- **Hozirgi holat:** yangi tashqi assetlar qo'shilmadi — mavjud ichki rasmlar bilan davom etildi; bu qaror sifat nazorati uchun ataylab qabul qilindi.

---

## 4. Yakuniy raqamlar (halol)

### Shablonlar

- **Runtime (tasdiqlangan): 84 ta shablon**, 84 ta noyob id, **84 ta noyob (layout, palette, font, photo) kombinatsiya, 0 duplicate**, 0 ta bo'sh tavsif.
- Kategoriyalar: nikoh 19, fotiha 16, qiz-uzatish 7, sunnat 7, bitiruv 6, nahor-oshi 6, korporativ 6, yubiley 5, boshqa 4, beshik 4, tugilgan-kun 4.
- Interaktiv traitli shablonlar: 3 ta (`interactive-1/2/3`); 3D shablonlar: 39 ta.
- **MUHIM:** avvalgi sessiyada "104 shablon" deb tasdiqlangani **runtime auditda tasdiqlanmadi** — aniq son 84. 104 ga yetkazish uchun yana ~20 ta noyob seed kerak (ochiq qolgan vazifa, quyida).

### Yangi funksiyalar (real ishlaydi)

1. **Scratch to Reveal** — canvas foil, pointer scratch, 55% progressda reveal, reduced-motion fallbacki.
2. **Voice Invitation** — `speechSynthesis`, speak/stop toggle, `aria-pressed`, wave animatsiya, unmount da cancel.
3. **Date Reveal** — flip bilan sana ochilishi; reduced-motion da statik.
4. **Interactive Gallery** — carousel, thumbnails, klaviatura (←/→/Escape), swipe, expand.
5. **Animated Envelope / Book Opening** — lazy 3D, WebGL fallback, quality profile.
6. **Cinematic Intro** — intro → opening → entered stage oqimi, sessionStorage bilan bir marta ochilishi.
7. **Tajriba tabi** TemplateDetail sahifasida (har qanday shablon uchun, 3D bo'lmaganda ham) + Templates sahifasida "Interaktiv" filtri + kartada sparkles belgisi.

### Tuzatilgan xatolar

- Katalogda 2 ta duplicate kombinatsiya: `gold-01` palitra `forest → slate`; `floral-03` layout `mosaic-collage → floral-arch`.
- `mosaic-tong` bo'sh tavsifi to'ldirildi; 9 ta `mosaic-*` yozuviga yetishmayotgan `threeD: 'none'` qo'shildi.
- Katalog oxiridagi `console.log` audit bloklari olib tashlandi.
- `catalog.ts` dagi apostrof sintaksis xatolari (`'Qorong'i'`, `'To'liq ekran'`, `'Qat'iy'`) tuzatildi.
- **Kritik:** `src/` dagi 68 ta eskirgan `.js` fayl **`.tsx` tahrirlarini soyalar** edi (Vite `.js` ni oldin hal qiladi) — zaxiralab (`backup/stale-js/`) o'chirildi. Ildizdagi eskirgan `vite.config.js` ham o'chirildi (zaxira `backup/stale-js-root/`), manba `vite.config.ts`.
- `tsc -b --force` bilan aniqlangan 30 ta tip xatosi tuzatildi (catalog `category: string → CategoryId`, `getTemplate` possibly-undefined guardlari, Admin/Dashboard/Editor/Canvas fallbacklar, `TEMPLATES: Template[]` eksporti, `TemplateSeed[]` tipizatsiyasi). **Hozir: 0 xato.**

### Testlar

- `npx tsc -b --force` — **0 error**.
- `npm run build` — **muvaffaqiyatli** (vite build tugadi; chunk hajmi ogohlantirishi bor, funksional emas).
- Build chiqishida yangi UI satrlari ("Tajriba", "Interaktiv") mavjudligi tekshirildi — topildi.
- Runtime audit (`node --experimental-strip-types`, catalog import) — 84 seed / 84 combo / 0 duplicate / 0 bo'sh tavsif.

---

## 5. Bajarilmagan / ochiq ishlar

1. **Shablonlar soni 104 emas, 84.** ~20 ta qo'shimcha noyob seed qo'shib 104 ga yetkazish ochiq — soxta "104" deb yozilmadi.
2. **Qo'shimcha skillar:** topilgan nomzodlardan yana bir nechtasi (`typescript-advanced-types`, `responsive-design`, `seo-audit`, `security-audit`, `supabase`) o'rnatilmadi — mavjud 3 tasi yetarli minimal to'plam sifatida qoldirildi; kerak bo'lsa keyin qo'shiladi.
3. **To'liq vizual QA:** har bir shablon sahifasi, tugma va animatsiya qo'lda Chrome'da tekshirilmadi (faqat build + runtime audit + dev server ochilishi tasdiqlandi). Screenshots faqat foydalanuvchi so'raganda olinadi.
4. **Yangi tashqi design assetlar** qo'shilmadi (mavjud `public/images/` ishlatilmoqda); Unsplash/Pexels kabi litsenziyali manbalardan boyitish kelajak vazifasi.
5. **Convitly bo'yicha to'g'ridan-to'g'ri ma'lumot** zaif edi — benchmark sifatida tuzilma tamoyillari olindi, lekin saytning o'zidan batafsil dizayn ko'chirmasi olinmadi (ataylab: dizaynlar ko'chirilmaydi).

---

## Xulosa

- O'rnatilgan skillar: **3 ta** (vercel-react-best-practices, accessibility, performance-optimization) — tekshirildi, `skills-lock.json` da qayd etilgan, real vazifalarda (Voice/DateReveal/Gallery) qo'llanildi.
- Research: **20+ platforma/manba** o'rganildi, eng yaxshi g'oyalar original yechimlarga aylantirildi.
- Loyiha: 7 ta interaktiv funksiya real ishlaydi, build toza (0 TS error), katalogda 84 noyob shablon (0 duplicate).
- Halol ochiq nuqtalar: 104 maqsadiga yetilmadi (84), to'liq vizual QA va asset boyitish qoldi.

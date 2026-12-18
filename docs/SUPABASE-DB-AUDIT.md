# Supabase database strukturasi auditi

**Sana:** 2026-12-17  
**Loyiha:** Taklifnoma Studio  
**Tekshiruv turi:** statik audit — `supabase/migrations/0001…0005` fayllari va ilovadagi Supabase so‘rovlari (`src/lib/remote.ts`, `src/lib/account.ts`, `src/lib/admin.ts`) o‘qildi.  
**Muhim:** Jonli Supabase bazasiga ulanilmadi, `EXPLAIN ANALYZE` bajarilmadi va haqiqiy ma’lumot hajmi tekshirilmadi. Quyidagi natijalar kod va migratsiya fayllariga asoslangan. Hech qanday SQL o‘zgartirish yoki o‘chirish bajarilmadi.

---

## 0. Qisqa xulosa

| Ko‘rsatkich | Holat |
| --- | --- |
| Jadvallar | 7 ta: `profiles`, `categories`, `templates`, `invitations`, `guests`, `rsvps`, `invitation_views` |
| Foreign keylar | 9 ta |
| RLS yoqilgan jadvallar | 7 tasi ham |
| RLS siyosatlari | 28 ta (24 tasi `public`, 4 tasi `storage.objects`) |
| Triggerlar | 8 ta |
| Funksiyalar / RPC | 21 ta |
| Indexlar | 7 ta maxsus index + PK/unique indexlar |
| Migratsiyalar | 5 ta: `0001` → `0005` |

**Asosiy xavflar:**

1. **Yuqori:** `0003_security_hardening.sql` mavjud RSVP yozuvlarini o‘zgartiradi: ism va xabarni qisqartiradi, o‘rindiqlar sonini o‘zgartiradi, qisqa ismlarni `Mehmon` bilan almashtiradi. Bu ma’lumot yo‘qolishiga olib kelishi mumkin.
2. **Yuqori:** `auth.users` → `profiles` → `invitations` → `guests` / `rsvps` / `invitation_views` zanjiri `ON DELETE CASCADE`. Akkaunt yoki taklifnoma o‘chirilsa, barcha bog‘liq yozuvlar o‘chadi. `delete_own_account()` storage fayllarini ham o‘chiradi.
3. **Yuqori:** Suspend qilingan foydalanuvchi `invitations`, `guests`, `rsvps` yozuvlarini o‘chirishi va profilini yangilashi mumkin — `is_active_user()` faqat insert/update siyosatlarida bor, delete siyosatlarida yo‘q.
4. **Yuqori:** `invitation_views.guest_id` qaysi taklifnomaga tegishli ekani tekshirilmaydi. `rsvps` uchun bu tekshiruv faqat RLS insert siyosatida bor, lekin keyin `guests.invitation_id` o‘zgartirilsa, eski RSVP/viewlar boshqa taklifnomaga bog‘lanib qolishi mumkin.
5. **O‘rta:** `invitations.template_id`, `templates.category_id`, `invitation_views.guest_id` uchun index yo‘q. Bu FK `SET NULL` amallarini va admin amallarini sekinlashtiradi.
6. **O‘rta:** Issiq so‘rovlar uchun kompozit indexlar yo‘q: `invitations(owner_id, updated_at)`, `guests(invitation_id, created_at)`, `rsvps(invitation_id, created_at)`, `invitation_views(invitation_id, viewed_at)`.
7. **O‘rta:** Matn maydonlarida uzunlik cheklovlari va JSON maydonlarida shakl tekshiruvi yo‘q. To‘g‘ridan-to‘g‘ri API orqali juda katta yoki noto‘g‘ri JSON yozilishi mumkin.
8. **O‘rta:** `invitation-media` bucket `public = true`. Draft taklifnomalarga yuklangan suratlar ham URL orqali ochiq bo‘lishi mumkin.

---

## 1. Jadvallar orasidagi bog‘lanishlar

```text
auth.users (Supabase Auth)
   │ 1:1  ON DELETE CASCADE
   ▼
profiles
   │ 1:N  ON DELETE CASCADE
   ▼
invitations ──────────────┐
   │ 1:N  ON DELETE CASCADE│ 1:N  ON DELETE CASCADE
   ├──────────────► guests │
   │                  │ 1:N (guest_id, ON DELETE SET NULL)
   ├──────────────► rsvps ◄┘
   │                  │
   └──────────────► invitation_views
                      │ guest_id, ON DELETE SET NULL
                      ▼
                    guests

categories ──1:N──► templates ──1:N──► invitations
              ON DELETE SET NULL        ON DELETE SET NULL
              (templates.category_id)   (invitations.template_id)
```

**Bog‘lanishlar:**

- `profiles.id` — `auth.users.id` bilan 1:1. Profil auth foydalanuvchisiz mavjud bo‘lmaydi.
- `invitations.owner_id` — bitta profil ko‘p taklifnomaga ega bo‘lishi mumkin.
- `guests.invitation_id` — bitta taklifnomada ko‘p mehmon.
- `rsvps.invitation_id` — bitta taklifnomada ko‘p RSVP.
- `rsvps.guest_id` — ixtiyoriy; shaxsiy havola orqali kelgan RSVP bitta mehmonga bog‘lanadi. Umumiy havolada `NULL`.
- `invitation_views.invitation_id` — tashriflar; `guest_id` ixtiyoriy.
- `templates.category_id` — ixtiyoriy; kategoriya o‘chirilsa `NULL` bo‘ladi.
- `invitations.template_id` — ixtiyoriy; lekin `templates_protect_delete` triggeri taklifnomada ishlatilayotgan shablonni o‘chirishga ruxsat bermaydi.

**Yetishmayotgan bog‘lanishlar / zaif joylar:**

- `rsvps(guest_id, invitation_id)` va `invitation_views(guest_id, invitation_id)` juftliklari `guests(id, invitation_id)` bilan majburiy bog‘lanmagan. Ya’ni mehmon boshqa taklifnomaga ko‘chirilsa yoki noto‘g‘ri `guest_id` yozilsa, baza buni to‘xtatmaydi.
- `storage.objects` fayllari `profiles` bilan FK orqali bog‘lanmagan; egalik `name` yo‘lining birinchi qismi (`auth.uid()`) orqali tekshiriladi. Bu ishlaydi, lekin bazaviy yaxlitlik kafolati emas.

---

## 2. Foreign keylar

| # | Bola jadval / ustun | Ota jadval / ustun | ON DELETE | Index bormi? | Baho |
| --- | --- | --- | --- | --- | --- |
| 1 | `profiles.id` | `auth.users.id` | `CASCADE` | PK | Akkaunt o‘chirilsa profil va uning barcha ma’lumotlari o‘chadi. Xavf — 7-bo‘limda. |
| 2 | `templates.category_id` | `categories.id` | `SET NULL` | **Yo‘q** | Kategoriya o‘chirilganda `templates` skanerlanadi. Index kerak. |
| 3 | `invitations.owner_id` | `profiles.id` | `CASCADE` | `invitations_owner_idx` | Yaxshi. Lekin profil o‘chirilsa barcha taklifnomalar o‘chadi. |
| 4 | `invitations.template_id` | `templates.id` | `SET NULL` | **Yo‘q** | `protect_template_delete` triggeri himoya qiladi, lekin `admin_migrate_template` va FK tekshiruvi uchun index kerak. |
| 5 | `guests.invitation_id` | `invitations.id` | `CASCADE` | `guests_invitation_idx` | Yaxshi. Taklifnoma o‘chirilsa mehmonlar o‘chadi. |
| 6 | `rsvps.invitation_id` | `invitations.id` | `CASCADE` | `rsvps_invitation_idx` | Yaxshi. Taklifnoma o‘chirilsa RSVP lar o‘chadi. |
| 7 | `rsvps.guest_id` | `guests.id` | `SET NULL` | `rsvps_guest_unique` (partial unique) | Mehmon o‘chirilsa RSVP saqlanadi, bog‘lanish yo‘qoladi. Partial index FK `SET NULL` uchun ishlatilishini `EXPLAIN` bilan tekshirish kerak. |
| 8 | `invitation_views.invitation_id` | `invitations.id` | `CASCADE` | `views_invitation_idx`, `views_viewer_idx` | Yaxshi, lekin `views_invitation_idx` ortiqcha (11-bo‘lim). |
| 9 | `invitation_views.guest_id` | `guests.id` | `SET NULL` | **Yo‘q** | Mehmon o‘chirilganda `invitation_views` to‘liq skanerlanadi. Index kerak. |

**Xulosa:** Barcha FK lar mantiqan to‘g‘ri, lekin 3 tasida index yetishmaydi. `ON DELETE CASCADE` zanjiri ma’lumot yo‘qolish xavfini oshiradi.

---

## 3. Indexlar

### Mavjud indexlar

| Index | Jadval | Ustunlar / shart | Maqsad |
| --- | --- | --- | --- |
| `invitations_owner_idx` | `invitations` | `(owner_id)` | RLS owner filtri, ro‘yxat |
| `invitations_published_idx` | `invitations` | `(slug) WHERE status = 'published'` | Nashr etilganlarni slug bo‘yicha izlash |
| `invitations_slug_key` (unique) | `invitations` | `(slug)` | Slug takrorlanmasligi |
| `guests_invitation_idx` | `guests` | `(invitation_id)` | FK, RLS, ro‘yxat |
| `guests_token_key` (unique) | `guests` | `(token)` | Mehmon havolasi |
| `rsvps_invitation_idx` | `rsvps` | `(invitation_id)` | FK, RLS, ro‘yxat |
| `rsvps_guest_unique` | `rsvps` | `(guest_id) WHERE guest_id IS NOT NULL` | Bir mehmonga bitta RSVP |
| `views_invitation_idx` | `invitation_views` | `(invitation_id)` | FK, RLS |
| `views_viewer_idx` | `invitation_views` | `(invitation_id, viewer_key)` | Unikal tashriflar |
| PK indexlar | barcha jadvallar | `id` | Asosiy kalit |

### Yetishmayotgan indexlar

| Ustuvorlik | Index | Nima uchun |
| --- | --- | --- |
| Yuqori | `invitations (template_id)` | `templates_protect_delete`, `admin_migrate_template`, FK `SET NULL` |
| Yuqori | `invitation_views (guest_id)` | FK `SET NULL` mehmon o‘chirilganda |
| Yuqori | `templates (category_id)` | FK `SET NULL` kategoriya o‘chirilganda |
| Yuqori | `invitations (owner_id, updated_at DESC)` | `listOwnInvitations()` — owner ro‘yxati oxirgi o‘zgarish bo‘yicha |
| Yuqori | `guests (invitation_id, created_at)` | `fetchOwnRecords()` — mehmonlar tartibi |
| Yuqori | `rsvps (invitation_id, created_at DESC)` | `fetchOwnRecords()`, `invitation_analytics()` |
| Yuqori | `invitation_views (invitation_id, viewed_at DESC)` | `fetchOwnRecords()`, `invitation_analytics()` |
| O‘rta | `invitation_views (viewed_at DESC)` | `admin_overview`, `admin_daily_activity` sana filtri |
| O‘rta | `rsvps (created_at DESC)` | `admin_overview`, `admin_daily_activity`, `admin_rsvp_feed` |
| O‘rta | `invitations (updated_at DESC)` | `admin_invitations` tartibi, admin ro‘yxati |
| O‘rta | `invitations (created_at)` | `admin_overview`, `admin_daily_activity` |
| O‘rta | `invitations (published_at)` | `admin_overview` `new_published` |
| O‘rta | `templates (archived, sort_order)` yoki `WHERE archived = false` | Public shablonlar ro‘yxati |
| Past | `profiles (role, status)` | Admin statistikasi; jadval kichik bo‘lsa shart emas |
| Past | `categories (sort_order)` | Kichik jadval; keyin kerak bo‘lishi mumkin |

### Ortiqcha / qayta ko‘riladigan indexlar

- `views_invitation_idx (invitation_id)` — `views_viewer_idx (invitation_id, viewer_key)` ning prefiksi. `invitation_id` bo‘yicha so‘rovlar ikkinchi indexdan ham foydalanishi mumkin. Yozish yukini kamaytirish uchun `views_invitation_idx` ni olib tashlash mumkin, lekin avval `EXPLAIN` bilan tekshirish kerak.
- `invitations_published_idx (slug) WHERE status = 'published'` — `slug` allaqachon unique index. `slug` bo‘yicha qidiruvda unique index yetarli. Partial index faqat `status = 'published'` bo‘yicha kengroq skanerlashda foyda berishi mumkin; hozirgi so‘rovlarda bu shart `slug` bilan birga keladi. Qayta ko‘rish tavsiya etiladi.

---

## 4. Takroriy yozuvlar

| Jadval | Himoya | Xulosa |
| --- | --- | --- |
| `profiles` | PK `id`, `handle_new_user` `on conflict do nothing` | Takrorlanmaydi. |
| `categories` | PK `id`, `admin_upsert_category` upsert | Takrorlanmaydi. |
| `templates` | PK `id` | Takrorlanmaydi. |
| `invitations` | `slug` unique, `pushInvitation` upsert `onConflict: 'slug'` | Bir xil slug takrorlanmaydi. |
| `guests` | `token` unique, `pushGuests` upsert `onConflict: 'token'` | Token takrorlanmaydi. Bir xil ismli mehmonlar ruxsat etilgan — bu odatda to‘g‘ri. |
| `rsvps` | `rsvps_guest_unique` faqat `guest_id` uchun | Shaxsiy havolada bitta javob. **Umumiy havolada bir xil ism bilan cheksiz RSVP yuborish mumkin** (10 daqiqada 30 ta limitdan tashqari). |
| `invitation_views` | Yo‘q | Har bir tashrif alohida yozuv; bu analytics uchun kutilgan. Takroriy tashriflar `viewer_key` orqali unikal hisoblanadi. |

**Muhim nuance:** `pushGuests` token bo‘yicha upsert qiladi. Agar bir xil token boshqa taklifnomada allaqachon mavjud bo‘lsa va ikkala taklifnoma bir foydalanuvchiga tegishli bo‘lsa, upsert mehmonni yangi taklifnomaga ko‘chirishi mumkin. Eski RSVP/viewlar esa eski `invitation_id` bilan qoladi. Bu ma’lumot nomuvofiqligiga olib keladi.

---

## 5. NULL qiymatlar

| Jadval / ustun | Null bo‘lishi | Baho |
| --- | --- | --- |
| `profiles.full_name`, `phone`, `role`, `status`, `avatar_url`, `preferences`, `created_at`, `updated_at` | Yo‘q (default bilan) | Yaxshi. |
| `templates.category_id` | Ha | Ataylab; `ON DELETE SET NULL`. |
| `templates.palette`, `font`, `three_d`, `description`, `traits`, `archived`, `featured`, `sort_order` | Yo‘q | Yaxshi. |
| `invitations.template_id` | Ha | Ataylab; `ON DELETE SET NULL`. |
| `invitations.published_at` | Ha | Draft uchun to‘g‘ri. **Lekin `status = 'published'` bo‘lganda `published_at` NULL bo‘lishi mumkin** — check yo‘q. |
| `invitations.content`, `design`, `music` | Yo‘q (default `{}`) | Yaxshi, lekin ichki shakl tekshirilmaydi. |
| `guests.*` | Yo‘q | Yaxshi. |
| `rsvps.guest_id` | Ha | Umumiy havola yoki mehmon o‘chirilganda. Ataylab. |
| `rsvps.name`, `answer`, `seats`, `message`, `created_at` | Yo‘q | Yaxshi. |
| `invitation_views.guest_id` | Ha | Ataylab. |
| `invitation_views.viewer_key` | Ha | Eski yozuvlar yoki anonim sessiya kaliti yo‘q bo‘lsa. Unikal hisob `guest_id` yoki `id` ga tushadi. |

**Xulosa:** Majburiy maydonlar to‘g‘ri `NOT NULL`. Asosiy muammo — `published_at` ning `status` bilan mosligi kafolatlanmaganligi va `guest_id` bog‘lanishlarining nomuvofiq bo‘lishi.

---

## 6. Constraintlar

### Mavjud constraintlar

- `profiles.role` — `customer | admin`; `profiles.status` — `active | suspended`.
- `templates.three_d`, `invitations.three_d` — `envelope | book | none`.
- `invitations.status` — `draft | published`.
- `guests.seats` — 1…12.
- `rsvps.answer` — `yes | no | maybe`.
- `rsvps.seats` — 0…12 (0001) va `rsvps_seats_sane` (0003): `no` → 0, `yes/maybe` → 1…12.
- `rsvps.name` — 2…80 belgi (0003); `rsvps.message` — ≤1000 belgi (0003).
- `invitation_views.device` — `mobile | tablet | desktop`.
- `invitation_views.viewer_key` — NULL yoki ≤64 belgi (0003).
- `guests.token` — trigger orqali 10…128 belgi (0004); default 32 hex belgi.
- `invitations.slug` unique; `guests.token` unique; `rsvps.guest_id` partial unique.
- `templates` delete trigger — taklifnomada ishlatilayotgan shablonni o‘chirishni bloklaydi.

### Yetishmayotgan constraintlar

1. **Matn uzunliklari:** `profiles.full_name`, `profiles.phone`, `profiles.avatar_url`, `templates.name`, `templates.description`, `templates.layout`, `templates.font`, `categories.name`, `categories.latin`, `categories.description`, `invitations.title`, `invitations.slug`, `guests.name`, `guests.group_name` uchun DB darajasidagi uzunlik chegarasi yo‘q. Ilova ba’zi maydonlarni kesadi, lekin API to‘g‘ridan-to‘g‘ri chaqirilsa cheklov ishlamaydi.
2. **Slug formati:** `invitations.slug` bo‘sh string bo‘lishi mumkin (unique bo‘lgani uchun faqat bitta). Format (masalan, `^[a-z0-9-]+$`) tekshirilmaydi.
3. **`published_at` mantiqiy bog‘liqligi:** `status = 'published'` bo‘lganda `published_at IS NOT NULL` sharti yo‘q.
4. **JSON shakli:** `profiles.preferences`, `templates.palette`, `invitations.content`, `invitations.design`, `invitations.music` uchun `jsonb_typeof(...) = 'object'` kabi tekshiruv yo‘q. Bo‘sh massiv yoki noto‘g‘ri tuzilma yozilishi mumkin.
5. **Mehmon va taklifnoma mosligi:** `rsvps` va `invitation_views` uchun `guest_id` shu `invitation_id` ga tegishli ekanini kafolatlaydigan constraint yoki trigger yo‘q. `rsvps` da bu faqat RLS insert siyosatida tekshiriladi; `invitation_views` da umuman tekshirilmaydi.
6. **`guests.invitation_id` ni o‘zgartirish:** RLS update ruxsat beradi (o‘z taklifnomasiga). Eski RSVP/viewlar bilan moslik buziladi.
7. **`templates.category_id` ni tozalash:** `admin_update_template` `coalesce(p_category_id, category_id)` ishlatadi, shuning uchun kategoriyani `NULL` qilib bo‘lmaydi. Bu constraint emas, funksiya kamchiligi.
8. **`admin_upsert_category`:** conflict bo‘lganda `latin` yangilanmaydi; eski qiymat qoladi.

---

## 7. Cascade delete xavfi

### Zanjirlar

```text
auth.users o‘chirilsa
  └─ profiles (CASCADE)
       └─ invitations (CASCADE)
            ├─ guests (CASCADE)
            │    ├─ rsvps.guest_id (SET NULL) — lekin rsvps invitation CASCADE bilan o‘chadi
            │    └─ invitation_views.guest_id (SET NULL) — lekin views invitation CASCADE bilan o‘chadi
            ├─ rsvps (CASCADE)
            └─ invitation_views (CASCADE)
```

- **Akkaunt o‘chirish:** `delete_own_account()` avval `storage.objects` dagi foydalanuvchi papkasini, keyin `auth.users` qatorini o‘chiradi. Bu bitta funksiya/transaksiya ichida bajariladi, shuning uchun xato bo‘lsa hammasi qaytadi. Lekin muvaffaqiyatli bo‘lsa, foydalanuvchining barcha taklifnomalari, mehmonlari, RSVP lari, tashriflari va suratlari butunlay o‘chadi. **Backup yoki soft-delete yo‘q.**
- **Taklifnoma o‘chirish:** `removeRemoteInvitation()` `invitations` qatorini o‘chiradi. Barcha mehmonlar, RSVP lar va tashriflar cascade bilan o‘chadi. `guests` va `rsvps` uchun alohida arxiv yo‘q.
- **Mehmon o‘chirish:** `removeRemoteGuest()` mehmonni o‘chiradi. RSVP va view yozuvlari qoladi, lekin `guest_id = NULL` bo‘ladi. RSVP dagi ism saqlanadi; shaxsiy havola endi ishlamaydi.
- **Shablon o‘chirish:** `templates_protect_delete` triggeri taklifnomada ishlatilayotgan shablonni o‘chirishni bloklaydi. `admin_migrate_template` orqali taklifnomalarni boshqa shablonga ko‘chirish mumkin. Bu yaxshi himoya.
- **Kategoriya o‘chirish:** Himoya yo‘q; `templates.category_id` `NULL` bo‘ladi. Kategoriya o‘chirilsa, shablonlar kategoriyasiz qoladi. Bu odatda xavfli emas, lekin admin tasdiqlashi kerak.
- **Profilni to‘g‘ridan-to‘g‘ri o‘chirish:** `profiles` qatori o‘chirilsa, `invitations` cascade bilan o‘chadi, lekin `auth.users` qatori qolib ketadi. Akkauntni faqat `auth.users` orqali (yoki `delete_own_account()` orqali) o‘chirish kerak.

### Baho

| Amal | Ma’lumot yo‘qolishi | Tavsiya |
| --- | --- | --- |
| Akkauntni o‘chirish | Barcha loyihalar, mehmonlar, RSVP, tashriflar, media | Avval eksport/backup; soft-delete (`deleted_at`) yoki 30 kunlik saqlash muddati; tasdiqlashni kuchaytirish |
| Taklifnomani o‘chirish | Mehmonlar, RSVP, tashriflar | Avval arxivlash/soft-delete; foydalanuvchiga nechta yozuv o‘chishini ko‘rsatish |
| Mehmonni o‘chirish | Mehmon havolasi; RSVP/view bog‘lanishi | RSVP tarixi saqlanadi; foydalanuvchiga tushuntirish |
| Shablonni o‘chirish | Bloklangan | Yaxshi; `admin_migrate_template` dan keyin o‘chirish |
| Kategoriyani o‘chirish | Shablon kategoriyasi `NULL` | Admin tasdig‘i; oldin shablonlarni ko‘chirish |

---

## 8. Migration ketma-ketligi

| Migratsiya | Nima qiladi | Oldingi migratsiyaga bog‘liqligi | Ma’lumotni o‘zgartiradimi? |
| --- | --- | --- | --- |
| `0001_init.sql` | 7 jadval, indexlar, funksiyalar, triggerlar, RLS, storage bucket | `auth.users`, `storage` (Supabase) | Yo‘q (yangi sxema) |
| `0002_admin_analytics.sql` | `profiles.status`, `invitation_views.viewer_key`, `templates.featured/sort_order`, admin RPC lar, shablon delete trigger | `0001` (`is_admin`, jadvallar) | Yo‘q (yangi ustunlar default bilan) |
| `0003_security_hardening.sql` | RSVP constraintlari, RLS tuzatishlari, storage limitlari, `is_active_user()` | `0001` (`rsvps`, `invitations`, `guests`), `0002` (`viewer_key`) | **Ha:** `rsvps` qatorlarini normalizatsiya qiladi |
| `0004_security_final.sql` | Profil privilege himoyasi, admin role/status RPC, RLS tuzatishlari, guest token trigger, rate limit | `0001`, `0002`, `0003` (`is_active_user`) | Yo‘q (default o‘zgarishi; mavjud tokenlar saqlanadi) |
| `0005_account_settings.sql` | `profiles.avatar_url`, `profiles.preferences`, `delete_own_account()` | `0001`, `0002`, `0004` (profil grantlari) | Yo‘q (additive) |

**Ketma-ketlik to‘g‘ri:** `0001` → `0002` → `0003` → `0004` → `0005`. `0004` `0003` dagi `is_active_user()` ga tayanadi; `0005` `0004` dagi grantlarni kengaytiradi. Tartib buzilsa, funksiya yoki ustun topilmaydi.

**Muammolar:**

- `0001_init.sql` to‘liq idempotent emas: `create policy` oldidan `drop policy if exists` yo‘q. Supabase migratsiyalarni bir marta bajaradi, lekin qo‘lda qayta ishga tushirilsa xato beradi.
- `0003` dagi `update public.rsvps ...` mavjud ma’lumotni o‘zgartiradi. Bu migratsiya allaqachon qo‘llangan bo‘lsa, uni qayta ishga tushirmaslik kerak. Yangi constraintlarni qo‘shish uchun alohida `0006` migratsiyasi tavsiya etiladi.
- `0003` bir nechta statementdan iborat; SQL Editor statementlarni alohida bajarishi mumkin. Migratsiyani bitta transaksiyada (`begin; ... commit;`) yoki Supabase CLI orqali qo‘llash kerak.
- `0004` trigger funksiyalaridan `EXECUTE` huquqini oladi (`handle_new_user`, `touch_updated_at`, `protect_template_delete`, `guard_guest_token`, `guard_public_rate_limit`). PostgreSQL trigger funksiyalarini chaqirishda odatda runtime `EXECUTE` tekshirmaydi, lekin qo‘llangandan keyin signup, update va delete triggerlarini albatta sinash kerak.
- `0005` `delete_own_account()` `auth.users` ni o‘chiradi; Supabase Auth sxemasidagi bog‘liq jadvallar (`auth.identities`, `auth.sessions`) bilan ishlashini stagingda sinash kerak.

---

## 9. Backup strategiyasi

Bu bo‘lim tavsiya sifatida yozildi; hech qanday backup buyrug‘i bajarilmadi.

### Maqsadlar

- **RPO (yo‘qotish mumkin bo‘lgan ma’lumot):** kunlik backup bilan 24 soat; muhim migratsiyadan oldin 0 (qo‘lda backup).
- **RTO (tiklash vaqti):** 1–2 soat (stagingda sinovdan o‘tgan restore).
- **Saqlash:** 7 kunlik kunlik, 4 haftalik haftalik, 12 oylik oylik nusxa. Muhim migratsiyadan oldingi nusxa alohida saqlanadi.

### Nimalarni backup qilish kerak

1. **PostgreSQL bazasi:** `public` sxemasi + `auth` sxemasi (foydalanuvchilar, identifikatsiyalar) + `storage` metadata. Supabase Dashboard backup yoki `pg_dump` orqali.
2. **Storage fayllari:** `invitation-media` bucketidagi barcha obyektlar. Supabase backup storage fayllarini o‘z ichiga olmaydi — ularni alohida nusxalash kerak (S3-mos CLI, `rclone` yoki dashboard orqali).
3. **Sxema va huquqlar:** `pg_dump --schema-only` — RLS siyosatlari, funksiyalar, grantlar, triggerlar.
4. **Muhim jadvallar CSV/JSON:** `profiles`, `invitations`, `guests`, `rsvps`, `invitation_views`, `templates`, `categories` — migratsiyadan oldin tez tekshirish va tiklash uchun.

### Qachon backup qilish

- Har bir migratsiyadan oldin (ayniqsa `0003` kabi ma’lumotni o‘zgartiradigan migratsiyadan oldin).
- Har bir katta o‘zgarishdan oldin: FK `ON DELETE` o‘zgarishi, jadval/ustun o‘chirish, constraint qo‘shish, RLS siyosatini o‘zgartirish.
- Akkauntni o‘chirish funksiyasini ishga tushirishdan oldin (foydalanuvchi ma’lumotlarini eksport qilish).
- Haftalik avtomatik backupdan tashqari, har oyda kamida bir marta restore sinovi.

### Backup buyruqlari (namuna, bajarilmagan)

```bash
# To'liq baza dump (custom format)
pg_dump "$DATABASE_URL" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --file="backup-$(date +%Y%m%d-%H%M).dump"

# Faqat sxema (RLS, funksiya, grantlarni tekshirish uchun)
pg_dump "$DATABASE_URL" --schema-only --file="schema-$(date +%Y%m%d).sql"

# Storage fayllarini alohida nusxalash
# Supabase Dashboard → Storage → invitation-media → Download
# yoki S3-mos CLI / rclone bilan bucketni sinxronlash
```

### Restore jarayoni

1. Backup faylini staging Supabase loyihasiga tiklash.
2. Jadvallar soni va asosiy row countlarni solishtirish.
3. RLS smoke-testlari: anon foydalanuvchi draft taklifnomani ko‘rmasligi; boshqa foydalanuvchi mehmonlarni ko‘rmasligi; `guest_by_token` faqat to‘g‘ri token bilan ishlashi.
4. Storage URL lar ishlashini tekshirish.
5. Restore muvaffaqiyatli bo‘lsa, natijani hujjatlashtirish (sana, backup hajmi, tiklash vaqti, mas’ul shaxs).

### Saqlash qoidalari

- Backup fayllar shifrlangan bo‘lsin; ochiq GitHub yoki public bucketga qo‘yilmasin.
- `service_role` kaliti backup skriptlarida ishlatilsa, u frontendga hech qachon chiqmasin.
- Backup muvaffaqiyatini avtomatik tekshirish (fayl hajmi, exit code, ogohlantirish).
- Akkaunt o‘chirishdan oldin foydalanuvchi ma’lumotlarini JSON/CSV eksport qilish va saqlash muddatini siyosatda belgilash.

---

## 10. Query performance tahlili

Quyidagi tahlil kodga asoslangan; haqiqiy `EXPLAIN ANALYZE` natijalari yo‘q.

| So‘rov / RPC | Filtr / tartib | Ishlatiladigan index | Muammo / tavsiya |
| --- | --- | --- | --- |
| `fetchPublicInvitation(slug)` | `slug = ?`, `status = 'published'` | `invitations_slug_key` | Yaxshi. `select('*')` katta JSON qaytaradi; public sahifa uchun kerakli ustunlarni tanlash mumkin. |
| `listOwnInvitations()` | RLS `owner_id = auth.uid()`, `order updated_at desc` | `invitations_owner_idx` | Tartib uchun index yo‘q; `(owner_id, updated_at desc)` qo‘shish kerak. Limit yo‘q — ko‘p loyihada sekinlashadi. |
| `pushInvitation()` | `upsert onConflict slug` | unique slug | Yaxshi. Katta `content/design/music` JSON yoziladi; payload hajmini cheklash kerak. |
| `pushGuests()` | `upsert onConflict token` | unique token | Yaxshi, lekin token boshqa taklifnomaga tegishli bo‘lsa ko‘chirish xavfi bor (4-bo‘lim). |
| `fetchGuestByToken(slug, token)` | `invitations.slug`, `status`, `guests.token` | unique slug + unique token | Yaxshi. `guest_by_token` SECURITY DEFINER; RLS chetlab o‘tiladi, lekin shartlar to‘g‘ri. |
| `insertRsvp()` | insert + unique guest_id | `rsvps_guest_unique` | Yaxshi. Umumiy havolada dublikatlar mumkin. |
| `insertView()` | insert | — | Har tashrifda yozuv; yuqori trafikda jadval tez o‘sadi. Retention siyosati kerak. |
| `fetchOwnRecords(id)` | `invitation_id = ?`, `order created_at/viewed_at desc`, `limit 500` | `guests_invitation_idx`, `rsvps_invitation_idx`, `views_invitation_idx` | Tartib uchun kompozit index yo‘q. `guests` va `rsvps` 500 tadan keyin jimgina kesiladi; UI buni bilmaydi. |
| `removeRemoteInvitation(id)` | `delete where id = ?` | PK | Cascade bilan barcha bola jadvallar o‘chadi; `guests_invitation_idx`, `rsvps_invitation_idx`, `views_invitation_idx` yordam beradi. |
| `removeRemoteGuest(id, token)` | `delete where invitation_id = ? and token = ?` | unique token | Yaxshi. |
| `admin_overview(days)` | ko‘p `count(*)`, `count(distinct coalesce(...))`, sana filtri | PK, ba’zi indexlar | `invitation_views.viewed_at`, `rsvps.created_at`, `invitations.created_at/published_at` indexlari yo‘q. Katta bazada sekin. `count(distinct coalesce(...))` qimmat; kunlik agregat jadval yoki materialized view tavsiya etiladi. |
| `admin_daily_activity(days)` | `date_trunc` bo‘yicha guruhlash, to‘liq jadval skanerlari | Yo‘q | `profiles`, `invitations`, `invitation_views`, `rsvps` to‘liq skanerlanadi. Sana indexlari va kunlik agregat kerak. |
| `admin_users(search, limit)` | `ilike '%search%'`, `left join invitations`, lateral `max(viewed_at)`, `sum(count views)` | PK, `invitations_owner_idx` | `ilike '%...%'` index ishlatmaydi; `pg_trgm` yoki full-text kerak. Har bir foydalanuvchi uchun korrelyativ subquery — N+1 ga o‘xshash yuk. `invitation_views(invitation_id, viewed_at desc)` yordam beradi. |
| `admin_invitations(search, limit)` | `ilike '%search%'`, 4 ta korrelyativ subquery | PK, `invitations_updated_at` yo‘q | `order by updated_at desc` uchun index yo‘q. Har bir taklifnoma uchun views/rsvps sanash — sekin. Agregat subquery yoki lateral bilan qayta yozish kerak. |
| `invitation_analytics(id, days)` | `invitation_id`, `viewed_at >=`, `created_at >=`, `order viewed_at desc limit 20` | `views_invitation_idx`, `rsvps_invitation_idx` | Kompozit indexlar yo‘q; `recent_views` tartibi uchun `(invitation_id, viewed_at desc)` kerak. |
| `admin_rsvp_feed(limit)` | `order by created_at desc limit` | Yo‘q | `rsvps(created_at desc)` indexi kerak. |
| `listTemplateRow()` | `select * order by sort_order/created_at` | PK | Kichik jadval; `templates(archived, sort_order)` foydali. |
| `probeHealth()` | `select id count exact head` | RLS | `count: 'exact'` har safar jadvalni sanaydi; katta bazada sekin. `head: true` bo‘lsa ham `count exact` qimmat. |

**Umumiy tavsiya:** Avval eng ko‘p ishlatiladigan yo‘llar uchun kompozit indexlar qo‘shing, keyin `EXPLAIN (ANALYZE, BUFFERS)` bilan o‘lchang. Index qo‘shish yozishni sekinlashtiradi; keraksiz indexlarni olib tashlang.

---

## 11. RLS bilan indexlar mosligi

| RLS siyosati | Ishlatadigan shart | Index | Moslik |
| --- | --- | --- | --- |
| `profiles: read own or admin` | `id = auth.uid() OR is_admin()` | PK `profiles.id` | Yaxshi. |
| `profiles: update own safe fields` | `id = auth.uid()` | PK | Yaxshi. |
| `categories: public read` | `true` | — | Kichik jadval. |
| `categories: admin write/update/delete` | `is_admin()` | PK `profiles.id` | Yaxshi. |
| `templates: public read active` | `archived = false OR is_admin()` | `archived` indexi yo‘q | Kichik jadval; katta bo‘lsa partial index kerak. |
| `templates: admin write/update/delete` | `is_admin()` | PK | Yaxshi. |
| `invitations: owner or admin read` | `owner_id = auth.uid() OR is_admin()` | `invitations_owner_idx` | Yaxshi. |
| `invitations: public read published` | `status = 'published'` | `invitations_published_idx` (slug partial) | `slug` bo‘yicha qidiruvda unique slug index ishlatiladi. `status` bo‘yicha keng skanerlashda partial index foydali bo‘lishi mumkin. |
| `invitations: owner insert/update` | `owner_id = auth.uid() AND is_active_user()` | `invitations_owner_idx`, PK `profiles.id` | Yaxshi. |
| `invitations: owner or admin delete` | `owner_id = auth.uid() OR is_admin()` | `invitations_owner_idx` | Yaxshi. |
| `guests: owner or admin read` | `is_admin() OR EXISTS (invitations WHERE id = guests.invitation_id AND owner_id = auth.uid())` | PK `invitations.id`, `guests_invitation_idx` | Yaxshi. |
| `guests: owner write/update/delete` | `is_active_user() AND EXISTS (...)` | PK `profiles.id`, PK `invitations.id` | Yaxshi. |
| `rsvps: public insert on published` | `EXISTS (invitations WHERE id = ... AND status = 'published')` + guest tekshiruvi | PK `invitations.id`, PK `guests.id` | Yaxshi. |
| `rsvps: owner or admin read` | `is_admin() OR EXISTS (invitations ...)` | PK `invitations.id`, `rsvps_invitation_idx` | Yaxshi. |
| `rsvps: owner delete` | `EXISTS (invitations ...)` | PK `invitations.id`, `rsvps_invitation_idx` | Yaxshi. |
| `views: public insert on published` | `EXISTS (invitations WHERE id = ... AND status = 'published')` | PK `invitations.id` | Yaxshi. |
| `views: owner or admin read` | `is_admin() OR EXISTS (invitations ...)` | PK `invitations.id`, `views_invitation_idx` | Yaxshi. |
| `storage.objects` owner read/upload/update/delete | `bucket_id`, `storage.foldername(name)[1] = auth.uid()` | Supabase storage indexlari | Supabase tomonidan boshqariladi; alohida tekshirish kerak. |

**Xulosa:** RLS siyosatlari asosan PK va mavjud FK indexlariga tayanadi. Asosiy nomuvofiqliklar:

- `templates.archived` bo‘yicha index yo‘q.
- `invitations` public read `status = 'published'` uchun `status` indexi yo‘q; hozircha `slug` unique index ishlaydi, lekin boshqa so‘rovlar uchun `status` indexi kerak bo‘lishi mumkin.
- `is_admin()` va `is_active_user()` har bir qatorda yoki so‘rovda chaqiriladi; ular `stable` va PK lookup, lekin katta natijalarda `EXPLAIN` bilan tekshirish kerak.
- RLS `profiles: read own or admin` `to authenticated` bilan cheklanmagan; anon uchun `auth.uid()` NULL bo‘lgani uchun qator qaytmaydi, lekin niyatni aniq qilish uchun `to authenticated` qo‘shish tavsiya etiladi.

---

## 12. Eski va yangi migratsiyalar mosligi

| Tekshiruv | Natija |
| --- | --- |
| `0002` `0001` bilan | Mos. `is_admin()` va jadvallar `0001` da bor. |
| `0003` `0001`/`0002` bilan | Mos. `rsvps`, `invitations`, `guests`, `invitation_views.viewer_key` mavjud. |
| `0004` `0001`–`0003` bilan | Mos, lekin `0003` dagi `is_active_user()` shart. `0004` `0002` dagi admin funksiyalariga `revoke` qiladi; `0002` qo‘llanmagan bo‘lsa xato bo‘ladi. |
| `0005` `0001`–`0004` bilan | Mos. `0004` dagi profil grantlarini kengaytiradi. |
| `0001` ni qayta ishga tushirish | Xato: `create policy` lar `drop policy if exists` siz. |
| `0003` ni qayta ishga tushirish | Ishlaydi, lekin `rsvps` ma’lumotlarini yana o‘zgartiradi; kerak emas. |
| `0004` ni qayta ishga tushirish | Asosan idempotent; `drop policy if exists` va `create or replace` ishlatilgan. |
| `0005` ni qayta ishga tushirish | Idempotent (`add column if not exists`, `create or replace`). |
| `0003` ni `0004` dan keyin qo‘llash | Tartib buziladi: `0004` `is_active_user()` ga tayanadi; `0003` kechiksa `0004` xato beradi. |
| `0005` ni `0004` siz qo‘llash | `grant update` ishlaydi, lekin `guard_profile_privileges` triggeri yo‘q; foydalanuvchi `role` ni o‘zgartirishi mumkin bo‘lgan eski holat qaytadi. Tartib qat’iy. |

**Tavsiya:** Migratsiyalar tarixini Supabase migration history bilan tekshirish; `0001`–`0005` qo‘llanganligini tasdiqlash; yangi o‘zgarishlar uchun `0006_...` yarating, eski migratsiyalarni tahrirlamang.

---

## 13. Ustuvor topilmalar

| ID | Daraja | Topilma | Tavsiya |
| --- | --- | --- | --- |
| DB-01 | Yuqori | `0003` mavjud RSVP ma’lumotlarini o‘zgartiradi (qisqartirish, `Mehmon` almashtirish, seats o‘zgarishi) | Backup va dry-run; alohida xavfsiz migratsiya rejasi (`docs/SUPABASE-SAFE-MIGRATION-PLAN.md`) |
| DB-02 | Yuqori | `auth.users` → `profiles` → `invitations` → `guests`/`rsvps`/`views` cascade; `delete_own_account` hammasini o‘chiradi | Backup/eksport, soft-delete yoki saqlash muddati, tasdiqlash |
| DB-03 | Yuqori | Suspend qilingan foydalanuvchi `invitations`, `guests`, `rsvps` delete qilishi va profilini update qilishi mumkin | Delete siyosatlariga `is_active_user()` qo‘shish; profil update siyosatini ko‘rib chiqish |
| DB-04 | Yuqori | `invitation_views.guest_id` taklifnomaga mosligi tekshirilmaydi; `rsvps` uchun faqat RLS insertda; `guests.invitation_id` o‘zgartirilsa nomuvofiqlik | Trigger yoki constraint; `guests.invitation_id` update ni cheklash; views insert siyosatini tuzatish |
| DB-05 | Yuqori | `invitation-media` bucket public; draft suratlar URL orqali ochiq | Agar draft maxfiyligi kerak bo‘lsa, private bucket + signed URL; hozirgi xulqni hujjatlashtirish |
| DB-06 | O‘rta | FK indexlari yo‘q: `invitations.template_id`, `templates.category_id`, `invitation_views.guest_id` | `CREATE INDEX CONCURRENTLY` bilan qo‘shish |
| DB-07 | O‘rta | Issiq so‘rovlar uchun kompozit indexlar yo‘q | 3-bo‘limdagi indexlarni qo‘shish |
| DB-08 | O‘rta | Matn uzunligi va JSON shakli constraintlari yo‘q | Avval mavjud ma’lumotni tekshirish, keyin `NOT VALID` + `VALIDATE` |
| DB-09 | O‘rta | `published_at` `status='published'` bilan bog‘lanmagan | Backfill + check constraint |
| DB-10 | O‘rta | Umumiy havolada RSVP dublikatlari | Idempotency key yoki `(invitation_id, lower(name))` unique (ehtiyotkorlik bilan) |
| DB-11 | O‘rta | `pushGuests` token upsert mehmonni boshqa taklifnomaga ko‘chirishi mumkin | `onConflict` ni `(invitation_id, token)` qilish yoki `invitation_id` ni update qilmaslik |
| DB-12 | O‘rta | Eski 16 hex tokenlar (64 bit) va `guest_by_token` rate limitsiz | Eski tokenlarni yangilash rejasi yoki RPC rate limit |
| DB-13 | O‘rta | `admin_users`/`admin_invitations` korrelyativ subquery va `ilike '%...%'` | Agregat/lateral qayta yozish; `pg_trgm` yoki qidiruv optimizatsiyasi |
| DB-14 | O‘rta | `admin_overview`/`admin_daily_activity` to‘liq skanerlar | Sana indexlari; kunlik agregat jadval/materialized view |
| DB-15 | O‘rta | `invitation_views` uchun retention siyosati yo‘q | Eski tashriflarni arxivlash/o‘chirish siyosati |
| DB-16 | Past | `0001` idempotent emas | Qayta ishga tushirish kerak bo‘lsa `drop policy if exists` qo‘shish; odatda migratsiyani tahrirlamaslik |
| DB-17 | Past | `admin_update_template` kategoriyani `NULL` qila olmaydi; `admin_upsert_category` `latin` ni yangilamaydi | Funksiyalarni tuzatish (yangi migratsiya) |
| DB-18 | Past | `views_invitation_idx` ortiqcha; `invitations_published_idx` qayta ko‘rilishi kerak | `EXPLAIN` dan keyin qaror |
| DB-19 | Past | `listOwnInvitations` limitsiz; `fetchOwnRecords` 500 tada jimgina kesiladi | Pagination va UI ogohlantirishi |
| DB-20 | Past | `profiles` select siyosati `to authenticated` bilan cheklanmagan | Aniqlik uchun `to authenticated` qo‘shish |
| DB-21 | Past | `handle_new_user` triggeri muvaffaqiyatsiz bo‘lsa, auth foydalanuvchisida profil bo‘lmaydi | Stagingda sinash; kerak bo‘lsa profil yaratishning zaxira yo‘li |
| DB-22 | Past | `admin_users` qidiruvida `%` va `_` escape qilinmagan | `replace` bilan escape qilish |

---

## 14. Tekshirilmagan / cheklovlar

- Jonli Supabase bazasi, uning haqiqiy migratsiya tarixi va RLS holati tekshirilmadi (ulanish/ kalitlar ishlatilmadi).
- `EXPLAIN (ANALYZE, BUFFERS)` natijalari yo‘q; performance tavsiyalari kod tahliliga asoslangan.
- Haqiqiy ma’lumot hajmi, dublikatlar, NULL lar va constraint buzilishlari sanalmadi.
- Backup va restore jarayoni amalda sinanmadi.
- Storage bucket siyosatlari Supabase tomonidan boshqariladigan `storage.objects` indexlari bilan to‘liq tekshirilmadi.
- `delete_own_account()` ning `auth.users` va `storage.objects` bilan haqiqiy ishlashi stagingda sinanmadi.

**Keyingi qadam:** `docs/SUPABASE-SAFE-MIGRATION-PLAN.md` dagi backup va dry-run qadamlarini stagingda bajaring; keyin index va RLS tuzatishlarini alohida `0006` migratsiyasi sifatida qo‘llang.

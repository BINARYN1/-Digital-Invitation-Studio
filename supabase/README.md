# Supabase: ko'p foydalanuvchili backend

Ilova hozir **lokal-first**: hisoblar yo'q, ma'lumot brauzerda saqlanadi. Bu papka hosted
versiya uchun tayyor sxema va xavfsizlik qoidalarini beradi.

> Muhim: bu migratsiya **avtomatik ulanmagan**. Ilova kodini Supabase'ga o'tkazmasdan turib
> deploy qilsangiz, hech narsa o'zgarmaydi — bu ataylab shunday, chunki soxta backend
> yaratmaslik talabi bor.

## 1. Loyihani yaratish

1. https://supabase.com da yangi loyiha yarating.
2. `Project Settings → API` dan `Project URL` va `anon public` kalitini oling.

## 2. Sxemani qo'llash

```bash
supabase link --project-ref <ref>
supabase db push
```

Yoki `migrations/0001_init.sql` ni SQL Editor'ga qo'ying.

Migratsiya quyidagilarni yaratadi:

- `profiles`, `categories`, `templates`, `invitations`, `guests`, `rsvps`,
  `invitation_views`
- `is_admin()`, `touch_updated_at()`, `handle_new_user()` (signup'da profil avtomati)
- RLS siyosatlari: ega faqat o'z loyihasini ko'radi; nashr etilgan taklifnoma hammaga;
  mehmonlar ro'yxati **hech qachon** ommaviy o'qilmaydi
- `guest_by_token(slug, token)` — xavfsiz definer RPC, faqat kerakli mehmon qatorini qaytaradi
- `invitation-media` storage bucket, ega yo'li bo'yicha yozish qoidasi

## 2b. Admin dashboard (0002)

`migrations/0002_admin_analytics.sql` admin panel uchun zarur qismlarni qo'shadi:

- `profiles.status` (`active | suspended`) va `invitation_views.viewer_key`
  (unikal tashrif; IP saqlanmaydi).
- `templates.featured`, `templates.sort_order` va o'chirish himoyasi:
  loyihasi bor shablonni `delete` qilib bo'lmaydi (`template_in_use`).
- RPC funksiyalari, hammasi `security definer` va `is_admin()` tekshiruvi bilan:
  `admin_overview(days)`, `admin_daily_activity(days)`, `admin_users(search, limit)`,
  `admin_invitations(search, limit)`, `admin_rsvp_feed(limit)`,
  `invitation_analytics(id, days)` (ega yoki admin), `admin_update_template`,
  `admin_archive_template`, `admin_migrate_template`, `admin_upsert_category`.
- `admin_users` emailni qaytaradi (admin uchun), lekin parol, token yoki IP yo'q.

Qo'llash:

```bash
supabase db push
```

Tekshirish (anon kalit bilan): `admin_overview` `42501` qaytarishi kerak — ya'ni
funksiya bor, lekin ruxsat yo'q. Ilova aynan shu javobni «admin ruxsati yo'q»
deb ko'rsatadi.

## 3. Admin

Birinchi admin qo'lda belgilanadi:

```sql
update public.profiles set role = 'admin' where id = 'YOUR_USER_ID';
```

Admin panel endi rol bilan ishlaydi: `/admin` `profiles.role` ni o'qiydi va har bir
admin amali bazadagi RPC orqali bajariladi. Frontend tekshiruvi faqat ekran tanlaydi;
haqiqiy chegara — RLS va funksiyalar ichidagi `is_admin()`.

Lokal «Mahalliy» bo'limi eski qurilma darajasidagi vositalarni saqlaydi va u server
ma'lumoti emas.

## 4. Ilovani ulash (qoladigan ish)

1. `npm i @supabase/supabase-js`.
2. `.env` ga:

```env
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

3. `src/lib/storage.ts` dagi `loadState` / `saveState` ni Supabase adapteriga almashtiring
   (yoki yangi `SupabaseRepository` yozing) va `src/state/StudioContext.tsx` ni API chaqiruvlariga
   o'tkazing. Domen modeli (`src/lib/types.ts`) o'zgartirilmasdan ishlatiladi.
4. Suratlarni base64 o'rniga `invitation-media` bucket'iga yuklang
   (`storage.from('invitation-media').upload(`${user.id}/${invitationId}.jpg`, file)`).
5. Mehmon havolasi: `/i/:slug/g/:token` → `guest_by_token` RPC.
6. RSVP va tashrif yozuvlari uchun `insert` siyosatlari allaqachon tayyor.
7. Admin panelini `profiles.role` asosida himoyalang.

## 5. Tekshirish ro'yxati

- Boshqa foydalanuvchi boshqaning loyihasini `select` qila olmaydi.
- Nashr etilmagan taklifnoma anon kalit bilan o'qilmaydi.
- `guests` jadvali anon kalitda bo'sh qaytadi.
- `guest_by_token` noto'g'ri tokenda bo'sh qaytadi.
- Boshqa origin'dan (RLS emas, lekin) yozish uchun auth talab qilinadi.

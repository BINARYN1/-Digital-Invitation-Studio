# Supabase xavfsiz migratsiya rejasi

**Sana:** 2026-12-17  
**Maqsad:** Ma’lumot yo‘qolishiga olib keladigan migratsiyalarni (ayniqsa `0003_security_hardening.sql` dagi RSVP normalizatsiyasi va kelajakdagi constraint/FK/RLS o‘zgarishlarini) xavfsiz bajarish.  
**Holat:** Bu reja hujjat. Hech qanday SQL bajarilmadi va migratsiya fayllari o‘zgartirilmadi.

---

## 1. Qat’iy qoidalar

1. **Avval backup, keyin migratsiya.** Backup tiklash sinovidan o‘tmaguncha migratsiya boshlanmaydi.
2. **Dry-run majburiy.** Avval faqat `SELECT` so‘rovlari bilan qaysi qatorlar o‘zgarishini sanang va ro‘yxatini oling.
3. **Bitta transaksiya.** Ma’lumotni o‘zgartiruvchi barcha statementlar `begin; ... commit;` ichida bo‘lsin. Xato bo‘lsa `rollback`.
4. **Eski migratsiyani tahrirlamang.** `0001`–`0005` allaqachon qo‘llangan bo‘lsa, yangi o‘zgarishlar uchun `0006_...` yarating.
5. **Constraintlarni avval `NOT VALID` bilan qo‘shing.** Mavjud ma’lumotni tozalashdan oldin jadvalni uzoq bloklamang; keyin `VALIDATE CONSTRAINT`.
6. **Katta jadvalda indexni `CONCURRENTLY` qiling.** `CREATE INDEX CONCURRENTLY` transaksiya ichida ishlamaydi; alohida bajariladi.
7. **Maintenance oynasi.** Yozuvlar to‘xtatiladi yoki kamaytiriladi; foydalanuvchilarga oldindan xabar beriladi.
8. **Stagingda sinov.** Avval staging nusxasida to‘liq mashq; keyin production.
9. **Qaytarish rejasi tayyor.** Har bir qadamdan keyin qanday qaytarish aniq yozilgan bo‘lsin.
10. **Faqat tasdiqdan keyin.** Destructive amal (o‘chirish, cascade o‘zgartirish, ustun tashlash) alohida yozma tasdiq bilan bajariladi.

---

## 2. `0003` migratsiyasi uchun xavf tahlili

`0003_security_hardening.sql` quyidagi ma’lumot o‘zgarishlarini bajaradi:

```sql
update public.rsvps
set name = left(btrim(name), 80),
    message = left(btrim(message), 1000),
    seats = case
      when answer = 'no' then 0
      else least(greatest(seats, 1), 12)
    end;

update public.rsvps
set name = 'Mehmon'
where char_length(btrim(name)) < 2;
```

**Nima yo‘qolishi mumkin:**

- 80 belgidan uzun ismlar kesiladi.
- 1000 belgidan uzun xabarlar kesiladi.
- Ism va xabarning bosh/oxiridagi bo‘shliqlar olib tashlanadi.
- `yes`/`maybe` javobida `seats = 0` bo‘lsa `1` ga o‘zgaradi; `no` javobida `seats > 0` bo‘lsa `0` ga o‘zgaradi.
- 2 belgidan qisqa ismlar `Mehmon` ga almashtiriladi.

Bu o‘zgarishlar constraintlarni qo‘shish uchun qilingan, lekin qaytarilmaydi. Shuning uchun backup va dry-run shart.

---

## 3. Migratsiyadan oldingi tayyorgarlik

### 3.1. Backup

1. Supabase Dashboard orqali kunlik backup mavjudligini tekshiring; PITR yoqilgan bo‘lsa, tiklash nuqtasini yozib oling.
2. Qo‘lda to‘liq dump oling:

```bash
pg_dump "$DATABASE_URL" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --file="pre-migration-$(date +%Y%m%d-%H%M).dump"
```

3. Sxema va huquqlarni alohida saqlang:

```bash
pg_dump "$DATABASE_URL" --schema-only \
  --file="pre-migration-schema-$(date +%Y%m%d).sql"
```

4. `invitation-media` bucketidagi fayllarni alohida nusxalang (Supabase backup storage fayllarini qamramaydi).
5. Backup faylini shifrlangan joyda saqlang; stagingga restore qilib tekshiring.

### 3.2. Joriy holatni yozib olish

Quyidagi so‘rovlarni **faqat o‘qish** uchun bajaring va natijalarni saqlang:

```sql
-- Row countlar
select 'profiles' as table_name, count(*) from public.profiles
union all select 'categories', count(*) from public.categories
union all select 'templates', count(*) from public.templates
union all select 'invitations', count(*) from public.invitations
union all select 'guests', count(*) from public.guests
union all select 'rsvps', count(*) from public.rsvps
union all select 'invitation_views', count(*) from public.invitation_views;

-- 0003 o'zgartiradigan RSVP qatorlari
select id, name, char_length(name) as name_len,
       message, char_length(message) as message_len,
       answer, seats
from public.rsvps
where name <> btrim(name)
   or char_length(name) > 80
   or char_length(btrim(name)) < 2
   or message <> btrim(message)
   or char_length(message) > 1000
   or (answer = 'no' and seats <> 0)
   or (answer in ('yes', 'maybe') and seats not between 1 and 12);

-- Takroriy guest_id (bo'lmasligi kerak)
select guest_id, count(*)
from public.rsvps
where guest_id is not null
group by guest_id
having count(*) > 1;

-- Mehmon va taklifnoma mosligi buzilgan RSVP lar
select r.id, r.invitation_id, r.guest_id, g.invitation_id as guest_invitation_id
from public.rsvps r
join public.guests g on g.id = r.guest_id
where r.guest_id is not null
  and g.invitation_id <> r.invitation_id;

-- Mehmon va taklifnoma mosligi buzilgan tashriflar
select v.id, v.invitation_id, v.guest_id, g.invitation_id as guest_invitation_id
from public.invitation_views v
join public.guests g on g.id = v.guest_id
where v.guest_id is not null
  and g.invitation_id <> v.invitation_id;

-- published lekin published_at NULL
select id, slug, status, published_at
from public.invitations
where status = 'published' and published_at is null;

-- Uzun matnlar (kelajakdagi constraintlar uchun)
select 'profiles.full_name' as field, max(char_length(full_name)) as max_len from public.profiles
union all select 'profiles.phone', max(char_length(phone)) from public.profiles
union all select 'profiles.avatar_url', max(char_length(avatar_url)) from public.profiles
union all select 'invitations.title', max(char_length(title)) from public.invitations
union all select 'invitations.slug', max(char_length(slug)) from public.invitations
union all select 'guests.name', max(char_length(name)) from public.guests
union all select 'guests.group_name', max(char_length(group_name)) from public.guests;
```

### 3.3. Staging sinovi

1. Production backupini staging loyihasiga tiklang.
2. `0003` ni stagingda bajarib ko‘ring (agar hali qo‘llanmagan bo‘lsa).
3. Constraintlar qo‘shilgandan keyin ilovaning RSVP, mehmonlar, analytics sahifalarini sinang.
4. Xatolarni qayd eting; productionga o‘tishdan oldin tuzating.

---

## 4. `0003` ni xavfsiz qo‘llash tartibi

> Agar `0003` allaqachon productionda qo‘llangan bo‘lsa, uni qayta ishga tushirmang. Keyingi bo‘limdagi `0006` rejasiga o‘ting.

### 4.1. Yozuvlarni to‘xtatish

- Maintenance oynasini e’lon qiling.
- Ilova yozuvlarini vaqtincha to‘xtating yoki faqat o‘qish rejimiga o‘tkazing.
- Supabase SQL Editor o‘rniga CLI yoki `psql` bilan bitta transaksiyada bajaring.

### 4.2. Zaxira jadvalini yaratish

```sql
begin;

lock table public.rsvps in share row exclusive mode;

create table if not exists public.rsvps_backup_20261217 as
select * from public.rsvps;

select count(*) as backup_rows from public.rsvps_backup_20261217;
```

`rsvps_backup_20261217` — vaqtinchalik xavfsizlik nusxasi. Tekshiruvdan keyin uni o‘chirish yoki arxivlash alohida qaror bilan amalga oshiriladi; avtomatik o‘chirilmaydi.

### 4.3. O‘zgarishlarni bajarish

`0003` dagi `update` va constraint statementlarini shu transaksiya ichida bajaring. Har bir qadamdan keyin tekshiring:

```sql
-- 1) Normalizatsiya
update public.rsvps
set name = left(btrim(name), 80),
    message = left(btrim(message), 1000),
    seats = case
      when answer = 'no' then 0
      else least(greatest(seats, 1), 12)
    end;

update public.rsvps
set name = 'Mehmon'
where char_length(btrim(name)) < 2;

-- 2) Natijani tekshirish
select count(*) as remaining_bad
from public.rsvps
where char_length(btrim(name)) not between 2 and 80
   or char_length(message) > 1000
   or not (
     (answer = 'no' and seats = 0)
     or (answer in ('yes', 'maybe') and seats between 1 and 12)
   );

-- 3) Constraintlarni qo'shish
alter table public.rsvps
  drop constraint if exists rsvps_name_length,
  add constraint rsvps_name_length check (char_length(btrim(name)) between 2 and 80);

alter table public.rsvps
  drop constraint if exists rsvps_message_length,
  add constraint rsvps_message_length check (char_length(message) <= 1000);

alter table public.rsvps
  drop constraint if exists rsvps_seats_sane,
  add constraint rsvps_seats_sane check (
    (answer = 'no' and seats = 0) or (answer in ('yes', 'maybe') and seats between 1 and 12)
  );
```

### 4.4. Tekshirish va commit

```sql
-- Constraintlar mavjudligini tekshirish
select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.rsvps'::regclass
  and conname in ('rsvps_name_length', 'rsvps_message_length', 'rsvps_seats_sane');

-- Backup bilan solishtirish
select
  (select count(*) from public.rsvps) as current_rows,
  (select count(*) from public.rsvps_backup_20261217) as backup_rows;

commit;
```

Agar biror tekshiruv muvaffaqiyatsiz bo‘lsa:

```sql
rollback;
```

`rollback` barcha o‘zgarishlarni, jumladan backup jadvalini yaratishni ham qaytaradi. Shuning uchun backup jadvalini alohida transaksiyada yaratish yoki tashqi dumpdan tiklash rejasini oldindan tayyorlash kerak.

### 4.5. Qaytarish (rollback) rejasi

1. **Transaksiya ichida xato:** `rollback;` — hech narsa o‘zgarmaydi.
2. **Commitdan keyin muammo:** backup jadvalidan tiklash:

```sql
begin;
delete from public.rsvps;
insert into public.rsvps
select * from public.rsvps_backup_20261217;
commit;
```

3. **Backup jadvali yo‘qolgan bo‘lsa:** `pg_dump` faylidan staging/productionga tiklash; foydalanuvchi trafigini to‘xtatish.
4. **Constraintni olib tashlash:** `alter table public.rsvps drop constraint if exists ...;` — lekin ma’lumotni qaytarmaydi; faqat keyingi yozuvlarni ochadi.

---

## 5. Kelajakdagi destructive migratsiyalar uchun umumiy reja

Har qanday destructive o‘zgarish (ustun/jadval o‘chirish, FK cascade ni o‘zgartirish, constraint qo‘shish, RLS toraytirish) uchun:

### 5.1. O‘zgarishni tasniflash

| Tur | Misol | Xavf | Yondashuv |
| --- | --- | --- | --- |
| Additive | Yangi ustun, yangi index, yangi RLS policy | Past | `IF NOT EXISTS`, `CONCURRENTLY` |
| Ma’lumot normalizatsiyasi | `0003` RSVP update | Yuqori | Backup + dry-run + transaksiya |
| Constraint qo‘shish | `CHECK`, `UNIQUE`, `FK` | O‘rta | `NOT VALID` + tozalash + `VALIDATE` |
| Ustun/jadval o‘chirish | `drop column`, `drop table` | Yuqori | Avval arxiv jadval/backup; keyin o‘chirish |
| FK cascade o‘zgartirish | `CASCADE` → `RESTRICT` yoki aksincha | Yuqori | Backup; stagingda sinov; maintenance |
| RLS toraytirish | Policy o‘zgartirish | O‘rta | Eski/yangi policy bilan test; rollback rejasi |
| Account deletion | `delete_own_account` | Yuqori | Eksport, soft-delete, tasdiq |

### 5.2. Constraint qo‘shishning xavfsiz namunasi

```sql
-- 1) Avval NOT VALID bilan qo'shish (yangi yozuvlarni tekshiradi, eski qatorlarni bloklamaydi)
alter table public.invitations
  add constraint invitations_slug_format
  check (slug ~ '^[a-z0-9-]+$') not valid;

-- 2) Mavjud buzilgan qatorlarni topish
select id, slug from public.invitations
where slug !~ '^[a-z0-9-]+$';

-- 3) Ma'lumotni tuzatish (backupdan keyin, alohida tasdiq bilan)
-- update ...

-- 4) Constraintni tekshirish
alter table public.invitations validate constraint invitations_slug_format;
```

### 5.3. Index qo‘shish

```sql
create index concurrently if not exists invitations_owner_updated_idx
  on public.invitations (owner_id, updated_at desc);

create index concurrently if not exists invitations_template_idx
  on public.invitations (template_id);

create index concurrently if not exists guests_invitation_created_idx
  on public.guests (invitation_id, created_at);

create index concurrently if not exists rsvps_invitation_created_idx
  on public.rsvps (invitation_id, created_at desc);

create index concurrently if not exists views_invitation_viewed_idx
  on public.invitation_views (invitation_id, viewed_at desc);

create index concurrently if not exists views_guest_idx
  on public.invitation_views (guest_id);

create index concurrently if not exists templates_category_idx
  on public.templates (category_id);
```

`CONCURRENTLY` xato bersa, `pg_index.indisvalid` ni tekshiring va yaroqsiz indexni olib tashlab qayta yarating.

### 5.4. FK cascade o‘zgartirish

1. Backup oling.
2. Stagingda yangi FK ni sinang.
3. Productionda maintenance oynasida:
   - eski FK ni `drop constraint`;
   - yangi FK ni qo‘shish (avval `NOT VALID`, keyin `VALIDATE`);
   - ilovani sinash.
4. Qaytarish: eski FK ni qayta qo‘shish (backupdan ma’lumot tiklash kerak bo‘lishi mumkin).

### 5.5. RLS o‘zgartirish

1. Eski va yangi policy ni stagingda yonma-yon sinang.
2. Anon, authenticated owner, authenticated boshqa foydalanuvchi va admin rollari bilan test qiling.
3. Productionda transaksiya ichida `drop policy` + `create policy`.
4. Xato bo‘lsa `rollback`; foydalanuvchilarga qisqa xizmat uzilishi haqida xabar bering.

---

## 6. Akkauntni o‘chirish uchun xavfsiz reja

Hozirgi `delete_own_account()` qaytarilmas tarzda barcha ma’lumotni o‘chiradi. Tavsiya etilgan yumshoqroq yondashuv:

1. **Eksport:** foydalanuvchiga barcha loyihalari, mehmonlari, RSVP lari va media havolalarini JSON/CSV qilib yuklab olish imkonini bering.
2. **Soft-delete:** `profiles.status` ga `deleted` qo‘shish yoki `deleted_at timestamptz` ustuni qo‘shish. Foydalanuvchi kirishi bloklanadi, lekin ma’lumot 30 kun saqlanadi.
3. **Purge job:** 30 kundan keyin alohida rejalashtirilgan vazifa (service role) `auth.users` va storage fayllarini o‘chiradi. Bu job backupdan keyin ishlaydi.
4. **Tasdiqlash:** parol + yozib tasdiqlash (`O‘CHIRISH`) + nechta loyiha/mehmon/RSVP o‘chishini ko‘rsatish.
5. **Backup:** purge oldidan foydalanuvchi ma’lumotlarini arxiv nusxasiga saqlash (siyosatga muvofiq).
6. **Sinov:** stagingda `delete_own_account()` ni sinash; `auth.users` cascade zanjiri va storage fayllari o‘chishini tekshirish.

---

## 7. Qo‘llashdan keyingi tekshiruv ro‘yxati

- [ ] Backup fayli yaratildi va stagingda restore qilindi.
- [ ] Dry-run natijalari saqlandi (o‘zgaradigan qatorlar ro‘yxati).
- [ ] Migratsiya bitta transaksiyada bajarildi.
- [ ] Constraintlar mavjud va `VALID` holatda.
- [ ] Row countlar backup bilan solishtirildi.
- [ ] Anon foydalanuvchi draft taklifnomani ko‘rmaydi.
- [ ] Boshqa foydalanuvchi mehmon/RSVP/view larni ko‘rmaydi.
- [ ] `guest_by_token` to‘g‘ri token bilan ishlaydi, noto‘g‘ri token bilan bo‘sh qaytaradi.
- [ ] Suspend qilingan foydalanuvchi yozuv qo‘sha olmaydi (va yangi siyosat bilan o‘chira olmaydi).
- [ ] RSVP, mehmonlar, analytics sahifalari ishlaydi.
- [ ] `EXPLAIN (ANALYZE, BUFFERS)` yangi indexlar ishlatilayotganini ko‘rsatadi.
- [ ] Backup jadvali/arxiv saqlanadi; o‘chirish alohida qaror bilan.
- [ ] Natijalar sana, mas’ul shaxs va izoh bilan hujjatlashtirildi.

---

## 8. Tavsiya etilgan keyingi migratsiya tartibi

1. **`0006_performance_indexes.sql`** — faqat indexlar, `CONCURRENTLY`, ma’lumot o‘zgarmaydi.
2. **`0007_rls_hardening.sql`** — suspend qilingan foydalanuvchi delete/update cheklovi; `invitation_views` guest mosligi; `profiles` select `to authenticated`.
3. **`0008_data_integrity.sql`** — `published_at` check, matn uzunliklari, JSON shakli; avval dry-run va tozalash, keyin `NOT VALID` + `VALIDATE`.
4. **`0009_guest_rsvp_integrity.sql`** — `guests.invitation_id` update cheklovi yoki trigger; `rsvps`/`views` guest-invitation mosligi; `pushGuests` upsert tuzatishi.
5. **`0010_account_soft_delete.sql`** — `deleted_at`, purge job, backup/eksport siyosati.

Har bir migratsiya alohida backup, staging sinovi va tasdiq bilan qo‘llanadi. Bu reja hech qanday SQL ni avtomatik bajarmaydi.

import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { useLanguage, type Language } from '../lib/i18n';

type LegalKind = 'privacy' | 'terms';

interface LegalSection {
  heading: string;
  paragraphs: string[];
}

interface LegalContent {
  seoTitle: string;
  eyebrow: string;
  title: string;
  lede: string;
  updated: string;
  sections: LegalSection[];
  note: string;
  back: string;
  other: { to: string; label: string };
}

const CONTENT: Record<LegalKind, Record<Language, LegalContent>> = {
  privacy: {
    uz: {
      seoTitle: 'Maxfiylik siyosati — Taklifnoma Studio',
      eyebrow: 'Huquqiy ma’lumot',
      title: 'Maxfiylik siyosati',
      lede: 'Qisqacha: Taklifnoma Studio sizning ismingiz, mehmonlaringiz va taklifnoma matnini sotmaydi va reklama uchun ishlatmaydi.',
      updated: 'Oxirgi yangilanish: 2026-yil dekabr',
      sections: [
        {
          heading: '1. Brauzerda saqlanadigan ma’lumotlar',
          paragraphs: [
            'Loyihalar, sozlamalar va sevimlilar shu qurilmaning brauzer xotirasida (localStorage) saqlanadi. Surat va videolar IndexedDB yoki yuklangan bulut xotirasida turadi. Hisobga kirmasangiz, bu ma’lumotlar serverga yuborilmaydi.',
            'Brauzer ma’lumotlarini sozlamalar bo‘limidan yoki brauzer tozalash vositalari orqali o‘chirishingiz mumkin.',
          ],
        },
        {
          heading: '2. Hisob va bulut',
          paragraphs: [
            'Hisob yaratish ixtiyoriy. Hisob ochsangiz, email va parol Supabase autentifikatsiyasi orqali saqlanadi. Taklifnomalar va RSVP javoblari faqat egasiga ko‘rinadi — buni ma’lumotlar bazasi darajasidagi ruxsat qoidalari (RLS) ta’minlaydi.',
            'Maxfiy server kalitlari brauzerga tushmaydi.',
          ],
        },
        {
          heading: '3. Mehmon sahifasi',
          paragraphs: [
            'Mehmon taklifnomani ochganda tashrif tasodifiy sessiya raqami va qurilma turi (telefon, planshet, kompyuter) bilan yoziladi. IP manzil saqlanmaydi.',
            'RSVP orqali yuborilgan ism, javob va izoh faqat taklifnoma egasiga ko‘rinadi.',
          ],
        },
        {
          heading: '4. Mahsulot analitikasi',
          paragraphs: [
            'Sayt ichida o‘tish nuqtalarini tushunish uchun cheklangan hodisalar yoziladi: sahifa tashrifi, shablon ko‘rish va tanlash, muharrir va nashr qadamlari, ulashish, RSVP va xatolar.',
            'Analitika yozuvlarida ism, email, telefon, xabar matni, mehmon havolasi yoki taklifnoma slug’i saqlanmaydi. Brauzer “Do Not Track” yoki Global Privacy Control yoqilgan bo‘lsa, analitika umuman ishlamaydi.',
            'Tashqi analitika serveriga yuborish faqat operator VITE_ANALYTICS_URL sozlaganda yoqiladi.',
          ],
        },
        {
          heading: '5. Uchinchi tomonlar',
          paragraphs: [
            'Shriftlar Google Fonts xizmatidan yuklanadi. Sayt hostingi provayderi texnik jurnallarni yuritishi mumkin. To‘lov tizimi hozircha ulanmagan.',
          ],
        },
        {
          heading: '6. Sizning huquqlaringiz',
          paragraphs: [
            'Loyihalarni o‘chirish, hisobdan chiqish va brauzer xotirasini tozalash har doim mumkin. Savollar uchun: hello@taklifnoma.studio.',
          ],
        },
      ],
      note: 'Bu sahifa oddiy tilda yozilgan ma’lumot uchun. Tijoriy ishga tushirishdan oldin yuridik maslahat olishingizni tavsiya qilamiz.',
      back: 'Bosh sahifaga',
      other: { to: '/shartlar', label: 'Foydalanish shartlari' },
    },
    ru: {
      seoTitle: 'Политика конфиденциальности — Taklifnoma Studio',
      eyebrow: 'Правовая информация',
      title: 'Политика конфиденциальности',
      lede: 'Кратко: Taklifnoma Studio не продаёт и не использует для рекламы ваши имена, данные гостей и текст приглашения.',
      updated: 'Последнее обновление: декабрь 2026',
      sections: [
        {
          heading: '1. Данные в браузере',
          paragraphs: [
            'Проекты, настройки и избранное хранятся в памяти этого браузера (localStorage). Фото и видео — в IndexedDB или в облачном хранилище. Без входа в аккаунт эти данные не отправляются на сервер.',
            'Данные браузера можно удалить в настройках или средствами браузера.',
          ],
        },
        {
          heading: '2. Аккаунт и облако',
          paragraphs: [
            'Аккаунт необязателен. При регистрации email и пароль хранятся через Supabase Auth. Приглашения и ответы RSVP видит только владелец — это обеспечивают правила доступа на уровне строк (RLS).',
            'Секретные серверные ключи не попадают в браузер.',
          ],
        },
        {
          heading: '3. Страница гостя',
          paragraphs: [
            'При открытии приглашения визит записывается со случайным идентификатором сессии и типом устройства (телефон, планшет, компьютер). IP-адрес не сохраняется.',
            'Имя, ответ и комментарий из RSVP видит только владелец приглашения.',
          ],
        },
        {
          heading: '4. Продуктовая аналитика',
          paragraphs: [
            'Для понимания пути посетителя записывается ограниченный набор событий: посещение страницы, просмотр и выбор шаблона, шаги редактора и публикации, отправка ссылки, RSVP и ошибки.',
            'В записях аналитики нет имён, email, телефонов, текста сообщений, гостевых ссылок и slug приглашений. При включённом Do Not Track или Global Privacy Control аналитика не работает.',
            'Отправка на внешний сервер включается только если оператор задал VITE_ANALYTICS_URL.',
          ],
        },
        {
          heading: '5. Третьи стороны',
          paragraphs: [
            'Шрифты загружаются с Google Fonts. Хостинг может вести технические журналы. Платёжная система пока не подключена.',
          ],
        },
        {
          heading: '6. Ваши права',
          paragraphs: [
            'Вы всегда можете удалить проекты, выйти из аккаунта и очистить память браузера. Вопросы: hello@taklifnoma.studio.',
          ],
        },
      ],
      note: 'Эта страница написана простым языком. Перед коммерческим запуском рекомендуется юридическая консультация.',
      back: 'На главную',
      other: { to: '/shartlar', label: 'Условия использования' },
    },
    en: {
      seoTitle: 'Privacy policy — Taklifnoma Studio',
      eyebrow: 'Legal information',
      title: 'Privacy policy',
      lede: 'In short: Taklifnoma Studio does not sell or use your names, guest data or invitation text for advertising.',
      updated: 'Last updated: December 2026',
      sections: [
        {
          heading: '1. Data stored in your browser',
          paragraphs: [
            'Projects, settings and favourites are stored in this browser (localStorage). Photos and videos live in IndexedDB or in cloud storage you upload to. Without an account, this data is not sent to a server.',
            'You can delete browser data from Settings or with your browser tools.',
          ],
        },
        {
          heading: '2. Account and cloud',
          paragraphs: [
            'An account is optional. When you sign up, email and password are handled by Supabase Auth. Invitations and RSVP answers are visible only to the owner through row-level security (RLS).',
            'Secret server keys never reach the browser.',
          ],
        },
        {
          heading: '3. Guest page',
          paragraphs: [
            'When a guest opens an invitation, the visit is recorded with a random session id and device class (phone, tablet, desktop). No IP address is stored.',
            'The name, answer and note sent through RSVP are visible only to the invitation owner.',
          ],
        },
        {
          heading: '4. Product analytics',
          paragraphs: [
            'To understand the visitor journey we record a limited set of events: page visit, template view and selection, editor and publish steps, sharing, RSVP and errors.',
            'Analytics records contain no names, emails, phones, message text, guest links or invitation slugs. If Do Not Track or Global Privacy Control is on, analytics is disabled.',
            'Sending to an external analytics server is enabled only when the operator sets VITE_ANALYTICS_URL.',
          ],
        },
        {
          heading: '5. Third parties',
          paragraphs: [
            'Fonts are loaded from Google Fonts. The hosting provider may keep technical logs. No payment provider is connected yet.',
          ],
        },
        {
          heading: '6. Your rights',
          paragraphs: [
            'You can always delete projects, sign out and clear browser storage. Questions: hello@taklifnoma.studio.',
          ],
        },
      ],
      note: 'This page is written in plain language. Get legal advice before a commercial launch.',
      back: 'Back to home',
      other: { to: '/shartlar', label: 'Terms of use' },
    },
  },
  terms: {
    uz: {
      seoTitle: 'Foydalanish shartlari — Taklifnoma Studio',
      eyebrow: 'Huquqiy ma’lumot',
      title: 'Foydalanish shartlari',
      lede: 'Digital Invitation Studio xizmatidan foydalanishning oddiy va tushunarli qoidalari.',
      updated: 'Oxirgi yangilanish: 2026-yil dekabr',
      sections: [
        {
          heading: '1. Xizmat nima',
          paragraphs: [
            'Taklifnoma Studio raqamli taklifnomalar yaratish, tahrirlash, nashr etish, havola orqali ulashish va RSVP javoblarini yig‘ish imkonini beradi.',
          ],
        },
        {
          heading: '2. Kontent sizga tegishli',
          paragraphs: [
            'Siz kiritgan matn, yuklagan surat, video va musiqa uchun javobgar siz. Faqat huquqingiz bor materiallarni yuklang. Boshqalarning mualliflik huquqini buzuvchi kontentni nashr etmang.',
          ],
        },
        {
          heading: '3. Qabul qilinmaydigan foydalanish',
          paragraphs: [
            'Noqonuniy, chalg‘ituvchi, tahqirlovchi yoki boshqalarga zarar yetkazuvchi taklifnomalar nashr etish, shuningdek xizmatni spam yoki buzish maqsadida ishlatish taqiqlanadi.',
          ],
        },
        {
          heading: '4. Nashr va havolalar',
          paragraphs: [
            'Nashr etilgan sahifa oxirgi nashr nusxasini ko‘rsatadi; keyingi tahrirlar qayta nashr qilinmaguncha mehmonlarga ko‘rinmaydi. Hisobsiz nashr faqat shu brauzerda ochiladi. Egasi havolani istalgan vaqtda yopishi mumkin.',
          ],
        },
        {
          heading: '5. Mavjudlik va kafolatlar',
          paragraphs: [
            'Xizmat “bor holida” taqdim etiladi. Loyihalar brauzer xotirasida saqlanadi, shuning uchun brauzer ma’lumotlarini tozalashdan oldin muhim loyihalarni eksport qilib oling. Xizmat uzluksiz ishlashiga kafolat berilmaydi.',
          ],
        },
        {
          heading: '6. Aloqa',
          paragraphs: ['Savollar va takliflar uchun: hello@taklifnoma.studio.'],
        },
      ],
      note: 'Bu sahifa oddiy tilda yozilgan. Tijoriy ishga tushirishdan oldin yuridik maslahat olishingizni tavsiya qilamiz.',
      back: 'Bosh sahifaga',
      other: { to: '/maxfiylik', label: 'Maxfiylik siyosati' },
    },
    ru: {
      seoTitle: 'Условия использования — Taklifnoma Studio',
      eyebrow: 'Правовая информация',
      title: 'Условия использования',
      lede: 'Простые и понятные правила использования сервиса Digital Invitation Studio.',
      updated: 'Последнее обновление: декабрь 2026',
      sections: [
        {
          heading: '1. Что делает сервис',
          paragraphs: [
            'Taklifnoma Studio позволяет создавать, редактировать и публиковать цифровые приглашения, делиться ссылкой и собирать ответы RSVP.',
          ],
        },
        {
          heading: '2. Контент принадлежит вам',
          paragraphs: [
            'Вы отвечаете за введённый текст, загруженные фото, видео и музыку. Загружайте только материалы, на которые у вас есть права. Не публикуйте чужой контент, нарушающий авторские права.',
          ],
        },
        {
          heading: '3. Недопустимое использование',
          paragraphs: [
            'Запрещено публиковать незаконные, вводящие в заблуждение, оскорбительные или вредные приглашения, а также использовать сервис для спама и взлома.',
          ],
        },
        {
          heading: '4. Публикация и ссылки',
          paragraphs: [
            'Опубликованная страница показывает последнюю опубликованную версию; новые правки не видны гостям до повторной публикации. Публикация без аккаунта открывается только в этом браузере. Владелец может закрыть ссылку в любой момент.',
          ],
        },
        {
          heading: '5. Доступность и гарантии',
          paragraphs: [
            'Сервис предоставляется «как есть». Проекты хранятся в браузере, поэтому перед очисткой данных браузера экспортируйте важные проекты. Бесперебойная работа не гарантируется.',
          ],
        },
        {
          heading: '6. Контакты',
          paragraphs: ['Вопросы и предложения: hello@taklifnoma.studio.'],
        },
      ],
      note: 'Эта страница написана простым языком. Перед коммерческим запуском рекомендуется юридическая консультация.',
      back: 'На главную',
      other: { to: '/maxfiylik', label: 'Политика конфиденциальности' },
    },
    en: {
      seoTitle: 'Terms of use — Taklifnoma Studio',
      eyebrow: 'Legal information',
      title: 'Terms of use',
      lede: 'Simple, readable rules for using Digital Invitation Studio.',
      updated: 'Last updated: December 2026',
      sections: [
        {
          heading: '1. What the service does',
          paragraphs: [
            'Taklifnoma Studio lets you create, edit and publish digital invitations, share them by link and collect RSVP answers.',
          ],
        },
        {
          heading: '2. Your content stays yours',
          paragraphs: [
            'You are responsible for the text you enter and the photos, videos and music you upload. Upload only material you have rights to. Do not publish content that infringes copyright.',
          ],
        },
        {
          heading: '3. Unacceptable use',
          paragraphs: [
            'Do not publish illegal, misleading, abusive or harmful invitations, and do not use the service for spam or attacks.',
          ],
        },
        {
          heading: '4. Publishing and links',
          paragraphs: [
            'A published page shows the last published version; later edits stay hidden from guests until you publish again. A publish without an account opens in this browser only. The owner can close a link at any time.',
          ],
        },
        {
          heading: '5. Availability and warranties',
          paragraphs: [
            'The service is provided “as is”. Projects are stored in the browser, so export important projects before clearing browser data. Continuous availability is not guaranteed.',
          ],
        },
        {
          heading: '6. Contact',
          paragraphs: ['Questions and suggestions: hello@taklifnoma.studio.'],
        },
      ],
      note: 'This page is written in plain language. Get legal advice before a commercial launch.',
      back: 'Back to home',
      other: { to: '/maxfiylik', label: 'Privacy policy' },
    },
  },
};

function LegalPage({ kind }: { kind: LegalKind }) {
  const { language } = useLanguage();
  const copy = CONTENT[kind][language] ?? CONTENT[kind].uz;
  return (
    <>
      <Seo title={copy.seoTitle} description={copy.lede} />
      <header className="page page-head">
        <span className="eyebrow">{copy.eyebrow}</span>
        <h1 className="display display--lg">{copy.title}</h1>
        <p className="lede">{copy.lede}</p>
        <p className="small legal__updated">{copy.updated}</p>
      </header>
      <div className="page legal">
        {copy.sections.map((section) => (
          <section key={section.heading} className="legal__section">
            <h2 className="legal__heading">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="legal__text">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <p className="legal__note">{copy.note}</p>
        <div className="legal__actions">
          <Link to="/" className="btn btn--secondary btn--sm">
            <Icon name="arrow-left" size={14} />
            {copy.back}
          </Link>
          <Link to={copy.other.to} className="btn btn--ghost btn--sm">
            {copy.other.label}
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
      </div>
    </>
  );
}

export function PrivacyPage() {
  return <LegalPage kind="privacy" />;
}

export function TermsPage() {
  return <LegalPage kind="terms" />;
}

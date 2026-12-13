import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { storageUsage, clearState } from '../lib/storage';
import { aiConfig, isAiConfigured } from '../lib/ai';

export function SettingsPage() {
  const { profile, updateProfile, settings, updateSettings, state } = useStudio();
  const [confirmReset, setConfirmReset] = useState(false);
  const usage = storageUsage();

  return (
    <>
      <Seo title="Sozlamalar — Taklifnoma Studio" />

      <header className="page page-head">
        <span className="eyebrow">Ish maydoni</span>
        <h1 className="display display--lg">Sozlamalar</h1>
        <p className="lede">
          Profil, saqlash va platforma imkoniyatlari. Barcha ma&apos;lumotlar shu brauzerda
          saqlanadi.
        </p>
      </header>

      <div className="page settings-grid">
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Profil</h2>
          </div>
          <div className="panel__body">
            <div className="field">
              <label className="field__label" htmlFor="profile-name">
                Ism
              </label>
              <input
                id="profile-name"
                className="input"
                value={profile.name}
                onChange={(event) => updateProfile({ name: event.target.value })}
                placeholder="Ism va familiya"
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="profile-email">
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                className="input"
                value={profile.email}
                onChange={(event) => updateProfile({ email: event.target.value })}
                placeholder="siz@example.com"
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="profile-phone">
                Telefon
              </label>
              <input
                id="profile-phone"
                className="input"
                value={profile.phone}
                onChange={(event) => updateProfile({ phone: event.target.value })}
                placeholder="+998 90 000 00 00"
              />
            </div>
            <p className="field__hint">
              Profil faqat shu qurilmada saqlanadi va taklifnomalarga avtomatik qo&apos;shilmaydi.
              Ko&apos;p foydalanuvchili hisoblar uchun Supabase autentifikatsiyasi kerak.
            </p>
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Afzalliklar</h2>
          </div>
          <div className="panel__body">
            <label className="checkbox">
              <input
                type="checkbox"
                checked={settings.musicDefaultOn}
                onChange={(event) => updateSettings({ musicDefaultOn: event.target.checked })}
              />
              Yangi taklifnomalarda musiqa yoqilgan bo&apos;lsin
            </label>
            <div className="field">
              <label className="field__label" htmlFor="motion-setting">
                Harakat
              </label>
              <div className="select-wrap">
                <select
                  id="motion-setting"
                  className="select"
                  value={settings.motion}
                  onChange={(event) =>
                    updateSettings({ motion: event.target.value as typeof settings.motion })
                  }
                >
                  <option value="system">Tizim sozlamasiga amal qilish</option>
                  <option value="reduced">Harakatni kamaytirish</option>
                  <option value="full">To&apos;liq animatsiya</option>
                </select>
              </div>
              <span className="field__hint">
                Harakat kamaytirilgan rejimda 3D sahna o&apos;rniga statik ochilish ko&apos;rsatiladi.
              </span>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="quality-setting">
                3D sifat rejimi
              </label>
              <div className="select-wrap">
                <select
                  id="quality-setting"
                  className="select"
                  value={settings.quality ?? 'auto'}
                  onChange={(event) =>
                    updateSettings({ quality: event.target.value as typeof settings.quality })
                  }
                >
                  <option value="auto">Auto — qurilma o‘zi tanlaydi</option>
                  <option value="high">High — to‘liq sifat, soyalar, 2x piksel</option>
                  <option value="balanced">Balanced — o‘rtacha, mobil uchun</option>
                  <option value="battery">Battery Saver — eng yengil, 1x piksel</option>
                </select>
              </div>
              <span className="field__hint">
                Rejim 3D sahnaning piksellar soni, soyalari, tekstura o‘lchami va
                bo‘linishlarini o‘zgartiradi. WebGL bo‘lmasa, har qanday rejimda ham 2D
                ochilish ko‘rsatiladi.
              </span>
            </div>

            <hr className="rule" />

            <div className="storage">
              <div>
                <span className="field__label">Xotira</span>
                <p className="small">
                  {usage.readable} · {state.invitations.length} loyiha
                </p>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setConfirmReset(true)}
              >
                <Icon name="trash" size={14} />
                Ish maydonini tozalash
              </button>
            </div>
            <p className="field__hint">
              Brauzer xotirasi odatda 5 MB atrofida. Suratlar avtomatik kichraytiriladi, lekin
              ko&apos;p loyiha yaratilsa limitga yaqinlashishi mumkin.
            </p>
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">AI yordamchi</h2>
            <span className={`tag ${isAiConfigured() ? 'tag--green' : ''}`}>
              <span className={`status-dot${isAiConfigured() ? ' status-dot--live' : ''}`} />
              {isAiConfigured() ? 'Ulangan' : 'Sozlanmagan'}
            </span>
          </div>
          <div className="panel__body">
            <dl className="settings-facts">
              <div>
                <dt>Endpoint</dt>
                <dd>{isAiConfigured() ? aiConfig().endpoint : '—'}</dd>
              </div>
              <div>
                <dt>Model</dt>
                <dd>{aiConfig().model}</dd>
              </div>
            </dl>
            <p className="field__hint">
              AI so&apos;rovlari brauzerdan emas, siz ko&apos;rsatgan server proksisidan
              o&apos;tadi. API kaliti hech qachon shu ilovaga yozilmaydi. Sozlash uchun{' '}
              <code>.env</code> faylida <code>VITE_AI_ENDPOINT</code> va{' '}
              <code>VITE_AI_MODEL</code> ni belgilang.
            </p>
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Hujjatlar va boshqaruv</h2>
          </div>
          <div className="panel__body">
            <ul className="link-list">
              <li>
                <Link to="/admin">
                  <Icon name="lock" size={14} />
                  Admin paneli
                </Link>
              </li>
              <li>
                <Link to="/shablonlar">
                  <Icon name="grid" size={14} />
                  Shablonlar kutubxonasi
                </Link>
              </li>
            </ul>
            <p className="field__hint">
              Loyiha papkasidagi <code>README.md</code> o&apos;rnatish, AI proksisi va hosting
              qadamlarini; <code>supabase/README.md</code> esa server autentifikatsiyasi va RLS
              siyosatlarini tushuntiradi.
            </p>
          </div>
        </section>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Ish maydonini tozalash"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn--secondary" onClick={() => setConfirmReset(false)}>
              Bekor qilish
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                clearState();
                window.location.href = '/';
              }}
            >
              Hammasini o&apos;chirish
            </button>
          </>
        }
      >
        <p className="lede">
          Barcha loyihalar, mehmonlar va RSVP javoblari butunlay o&apos;chiriladi. Avval zaxira
          nusxa kerak bo&apos;lsa, «Loyihalarim» bo&apos;limidan ma&apos;lumotlarni ko&apos;chirib
          oling.
        </p>
      </Modal>
    </>
  );
}

import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';

export function NotFoundPage() {
  return (
    <div className="page page-head notfound">
      <Seo title="Sahifa topilmadi — Taklifnoma Studio" />
      <span className="eyebrow">404</span>
      <h1 className="display display--lg">Bu sahifa mavjud emas</h1>
      <p className="lede">
        Havola o&apos;zgargan yoki sahifa ko&apos;chirilgan bo&apos;lishi mumkin. Shablonlar
        kutubxonasidan davom eting.
      </p>
      <div className="hero__actions">
        <Link to="/" className="btn">
          Bosh sahifa
        </Link>
        <Link to="/shablonlar" className="btn btn--secondary">
          Shablonlar
        </Link>
      </div>
    </div>
  );
}

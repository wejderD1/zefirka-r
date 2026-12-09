import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import SeoHead from "../../components/seo-head/seo-head";
import "./Page404.scss";

const Page404 = () => {
  const { t } = useLanguage();

  return (
    <section className="not-found">
      <SeoHead
        title={t.seo.notFound.title}
        description={t.seo.notFound.description}
        noIndex
      />
      <div className="container not-found__inner">
        <span className="eyebrow">{t.notFound.eyebrow}</span>
        <h1 className="serif-title not-found__title">{t.notFound.title}</h1>
        <p className="not-found__text">{t.notFound.text}</p>
        <div className="not-found__actions">
          <Link to="/" className="btn-luxury">
            {t.notFound.homeBtn}
          </Link>
          <Link to="/produkty" className="btn-luxury btn-luxury--outline">
            {t.notFound.productsBtn}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Page404;

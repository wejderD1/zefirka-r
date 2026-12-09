import { Link } from "react-router-dom";
import SocialLinks from "../social-links/social-links";
import { useLanguage } from "../../context/LanguageContext";
import { usePwa } from "../../context/PwaContext";
import { IS_DEMO_MODE } from "../../config/api";
import logoImg from "../../assets/images/logo_v_2.webp";
import "./footer.scss";

const Footer = () => {
  const year = new Date().getFullYear();
  const { t } = useLanguage();
  const { isStandalone, openInstallGuide } = usePwa();

  return (
    <footer className="site-footer" id="footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand-col">
            <Link to="/" className="site-footer__brand">
              <span className="site-footer__logo-wrap">
                <img src={logoImg} alt="Zefirka logo" />
              </span>
              <div>
                <div className="site-footer__name">Zefirka</div>
                <div className="site-footer__tagline">{t.brandTagline}</div>
              </div>
            </Link>
            <p className="site-footer__about">{t.footer.about}</p>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">{t.footer.navHeading}</h3>
            <ul className="site-footer__list">
              <li>
                <Link to="/">{t.nav.home}</Link>
              </li>
              <li>
                <Link to="/produkty">{t.footer.collectionLink}</Link>
              </li>
              <li>
                <Link to="/kontakt">{t.nav.contactFull}</Link>
              </li>
              {IS_DEMO_MODE && (
                <li>
                  <Link to="/admin">Panel Admin (Demo)</Link>
                </li>
              )}
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">{t.footer.contactHeading}</h3>
            <ul className="site-footer__list">
              <li>
                <a href="tel:+48517563983">+48 517 563 983</a>
              </li>
              <li>
                <a href="mailto:zefirka.wiolet@gmail.com">
                  zefirka.wiolet@gmail.com
                </a>
              </li>
              <li>{t.footer.location}</li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">{t.footer.socialHeading}</h3>
            <SocialLinks variant="light" />
            {!isStandalone && (
              <button
                type="button"
                className="site-footer__install-btn"
                onClick={openInstallGuide}
              >
                {t.footer.installBtn}
              </button>
            )}
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>
            &copy; {year} {t.footer.copyright}
          </p>
          <p className="site-footer__credits">{t.footer.credits}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

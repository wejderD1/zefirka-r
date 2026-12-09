import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { usePwa } from "../../context/PwaContext";
import logoImg from "../../assets/images/logo_v_2.webp";
import "./header-app.scss";

const HeaderApp = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { lang, setLang, languages, t } = useLanguage();
  const { isStandalone, triggerInstall } = usePwa();

  const isHome = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`site-header ${
          scrolled || !isHome ? "site-header--solid" : "site-header--transparent"
        }`}
        aria-label="Główna nawigacja"
      >
        <div className="container site-header__inner">
          <Link to="/" className="site-header__brand" aria-label="Zefirka">
            <span className="site-header__logo-frame">
              <img
                src={logoImg}
                alt="Logo Zefirka"
                className="site-header__logo-img"
              />
            </span>
            <span className="site-header__brand-text">
              <span className="site-header__brand-name">Zefirka</span>
              <span className="site-header__brand-sub">{t.brandSub}</span>
            </span>
          </Link>

          <nav className="site-header__nav" aria-label="Menu">
            <NavLink
              exact
              to="/"
              className="site-header__link"
              activeClassName="site-header__link--active"
            >
              {t.nav.home}
            </NavLink>
            <NavLink
              to="/produkty"
              className="site-header__link"
              activeClassName="site-header__link--active"
            >
              {t.nav.products}
            </NavLink>
            <NavLink
              to="/kontakt"
              className="site-header__link"
              activeClassName="site-header__link--active"
            >
              {t.nav.contact}
            </NavLink>
          </nav>

          <div className="site-header__actions">
            <div
              className="lang-switcher"
              role="group"
              aria-label="Language switcher"
            >
              {languages.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={`lang-switcher__btn ${
                    lang === item.code ? "is-active" : ""
                  }`}
                  onClick={() => setLang(item.code)}
                  title={item.name}
                  aria-pressed={lang === item.code}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <Link to="/kontakt" className="site-header__cta">
              {t.nav.cta}
            </Link>

            <button
              type="button"
              className={`site-header__burger ${menuOpen ? "is-open" : ""}`}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? t.nav.menuClose : t.nav.menuOpen}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-drawer ${menuOpen ? "mobile-drawer--open" : ""}`}>
        <div
          className="mobile-drawer__backdrop"
          onClick={() => setMenuOpen(false)}
        />
        <div className="mobile-drawer__panel">
          <div className="mobile-drawer__brand">
            <img src={logoImg} alt="Logo Zefirka" />
            <span>Zefirka</span>
          </div>

          <div className="mobile-drawer__lang">
            {languages.map((item) => (
              <button
                key={item.code}
                type="button"
                className={lang === item.code ? "is-active" : ""}
                onClick={() => setLang(item.code)}
              >
                {item.label} · {item.name}
              </button>
            ))}
          </div>

          <nav className="mobile-drawer__links">
            <NavLink exact to="/" activeClassName="is-active">
              {t.nav.home}
            </NavLink>
            <NavLink to="/produkty" activeClassName="is-active">
              {t.nav.productsFull}
            </NavLink>
            <NavLink to="/kontakt" activeClassName="is-active">
              {t.nav.contactFull}
            </NavLink>
          </nav>

          {!isStandalone && (
            <button
              type="button"
              className="btn-luxury btn-luxury--gold mobile-drawer__install"
              onClick={() => {
                setMenuOpen(false);
                triggerInstall();
              }}
            >
              {t.nav.installApp}
            </button>
          )}

          <div className="mobile-drawer__footer">
            <p>{t.footer.location}</p>
            <a href="tel:+48517563983">+48 517 563 983</a>
            <a href="mailto:zefirka.wiolet@gmail.com">
              zefirka.wiolet@gmail.com
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default HeaderApp;

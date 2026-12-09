import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useHistory } from "react-router-dom";

import { useHttp } from "../../services/http.hooks";
import { fetchedAd } from "../../actions/advertisingAction";
import { fetchedProducts } from "../../actions/productAction";
import { categoriesChanged } from "../../actions";
import { API_URL, CATEGORIES_CONFIG, getAdImageUrl } from "../../config/api";
import { useLanguage } from "../../context/LanguageContext";
import SeoHead from "../../components/seo-head/seo-head";

import heroCake from "../../assets/images/editorial/hero-zefirka.jpg";
import catMousseImg from "../../assets/images/editorial/category-mousse.jpg";
import catMochiImg from "../../assets/images/editorial/category-mochi.jpg";
import catTortyImg from "../../assets/images/products_img/IMG_0350.jpg";
import catSweetsImg from "../../assets/images/20220308_193827.jpg";
import craftPhoto from "../../assets/images/omnie_1.jpg";
import cakeFigsPhoto from "../../assets/images/20220914_141213.jpg";
import cakeVelvetDetail from "../../assets/images/IMG_0344.jpg";

import "./home-view.scss";

const CATEGORY_PHOTOS = {
  torty: catTortyImg,
  "desery-musowe": catMousseImg,
  mochi: catMochiImg,
  "male-slodkosci": catSweetsImg,
};

const LongArrow = () => (
  <span className="editorial-link__arrow" aria-hidden="true">
    <svg width="34" height="12" viewBox="0 0 34 12" fill="none">
      <path
        d="M0 6H32M32 6L27 1M32 6L27 11"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  </span>
);

const HomeView = () => {
  const dispatch = useDispatch();
  const history = useHistory();
  const { request } = useHttp();
  const { t, translateCategory, translateSubcategory } = useLanguage();

  const { itemsList: adsList } = useSelector(
    (state) => state.universalReducer.ads
  );
  const { itemsList: productsList } = useSelector(
    (state) => state.universalReducer.products
  );

  const [activeAdIdx, setActiveAdIdx] = useState(0);

  useEffect(() => {
    request(`${API_URL}/advertising`)
      .then((data) => dispatch(fetchedAd(data)))
      .catch((error) => console.error("Błąd ładowania ogłoszeń:", error));

    request(`${API_URL}/products`)
      .then((data) => dispatch(fetchedProducts(data)))
      .catch((error) => console.error("Błąd ładowania produktów:", error));

    request(`${API_URL}/user-count`, "POST").catch(() => {});
  }, [dispatch, request]);

  useEffect(() => {
    if (adsList.length <= 1) return;
    const timer = setInterval(() => {
      setActiveAdIdx((prev) => (prev + 1) % adsList.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [adsList.length]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    productsList.forEach((item) => {
      const slug = item.categorySlug || "";
      counts[slug] = (counts[slug] || 0) + 1;
    });
    return counts;
  }, [productsList]);

  const homeJsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "Bakery",
      name: "Zefirka — Domowe Słodycze od Valentyny",
      description: t.seo.home.description,
      telephone: "+48-517-563-983",
      email: "zefirka.wiolet@gmail.com",
      servesCuisine: "Homemade Artisan Desserts, Cakes, Mochi, Mousse Entremets",
      address: {
        "@type": "PostalAddress",
        postalCode: "97-500",
        addressLocality: "Radomsko",
        addressCountry: "PL",
      },
    }),
    [t.seo.home.description]
  );

  const handleOpenCategory = (categoryName) => {
    dispatch(categoriesChanged(categoryName));
    history.push(`/produkty?kategoria=${encodeURIComponent(categoryName)}`);
  };

  const currentAd = adsList[activeAdIdx] || adsList[0] || null;
  const currentAdImage = currentAd ? getAdImageUrl(currentAd.aImg) : null;

  return (
    <div className="home-editorial">
      <SeoHead
        title={t.seo.home.title}
        description={t.seo.home.description}
        keywords={t.seo.home.keywords}
        jsonLd={homeJsonLd}
      />

      {/* 01 HERO */}
      <section className="hero">
        <div
          className="hero__media"
          style={{ backgroundImage: `url(${heroCake})` }}
          role="img"
          aria-label="Zefirka — domowy tort handmade"
        />
        <div className="hero__scrim" />

        <div className="container hero__content">
          <div className="hero__lockup">
            <span className="eyebrow">{t.home.heroEyebrow}</span>
            <h1 className="serif-title hero__title">Zefirka</h1>
            <p className="hero__italic-tagline">{t.brandTagline}</p>
            <p className="hero__lead">{t.home.heroLead}</p>
            <div className="hero__actions">
              <Link to="/produkty" className="btn-luxury">
                {t.home.heroCtaPrimary}
              </Link>
              <Link to="/kontakt" className="editorial-link">
                {t.home.heroCtaSecondary} <LongArrow />
              </Link>
            </div>
          </div>
        </div>

        <div className="hero__ribbon">
          <div className="container hero__ribbon-grid">
            <div className="hero__pillar">
              <span className="hero__pillar-num">10+</span>
              <span className="hero__pillar-label">{t.home.pillar1}</span>
            </div>
            <div className="hero__pillar">
              <span className="hero__pillar-num">100%</span>
              <span className="hero__pillar-label">{t.home.pillar2}</span>
            </div>
            <div className="hero__pillar">
              <span className="hero__pillar-num">{productsList.length || 95}</span>
              <span className="hero__pillar-label">{t.home.pillar3}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 02 KOLEKCJA SMAKÓW (4 uporządkowane kategorie) */}
      <section className="collection-section">
        <div className="container">
          <div className="collection-section__header">
            <div>
              <span className="eyebrow">
                <span className="eyebrow__num">02</span> {t.home.colEyebrow}
              </span>
              <h2 className="serif-title collection-section__title">
                {t.home.colTitle}
              </h2>
            </div>
            <div className="collection-section__aside">
              <p>{t.home.colAside}</p>
              <Link to="/produkty" className="editorial-link">
                {t.home.colLink} <LongArrow />
              </Link>
            </div>
          </div>

          <div className="category-showcase">
            {CATEGORIES_CONFIG.map((cat, idx) => (
              <article
                key={cat.id}
                className="category-tile"
                onClick={() => handleOpenCategory(cat.name)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenCategory(cat.name);
                  }
                }}
              >
                <div className="category-tile__media">
                  <img
                    src={CATEGORY_PHOTOS[cat.id]}
                    alt={translateCategory(cat.name)}
                    loading="lazy"
                  />
                  <span className="category-tile__index">0{idx + 1}</span>
                </div>
                <div className="category-tile__body">
                  <div className="category-tile__top">
                    <h3 className="serif-title category-tile__name">
                      {translateCategory(cat.name)}
                    </h3>
                    <span className="category-tile__count">
                      {categoryCounts[cat.id] || 0} {t.home.itemsShort}
                    </span>
                  </div>
                  <p className="category-tile__desc">
                    {t.categories.taglines[cat.id] || cat.tagline}
                  </p>
                  <div className="category-tile__subs">
                    {cat.subcategories.map((sub) => (
                      <span key={sub}>{translateSubcategory(sub)}</span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 03 SEZONOWE OGŁOSZENIA */}
      {currentAd && (
        <section className="spotlight-section">
          <div className="container">
            <div className="spotlight-card">
              <div className="spotlight-card__text">
                <span className="eyebrow">
                  <span className="eyebrow__num">03</span> {t.home.spotEyebrow}
                </span>
                <h2 className="serif-title spotlight-card__title">
                  {currentAd.aTitle}
                </h2>
                <p className="spotlight-card__desc">{currentAd.aDesc}</p>
                {currentAd.aNote && (
                  <p className="spotlight-card__note">{currentAd.aNote}</p>
                )}

                <div className="spotlight-card__footer">
                  <Link to="/kontakt" className="editorial-link">
                    {t.home.spotCta} <LongArrow />
                  </Link>

                  {adsList.length > 1 && (
                    <div className="spotlight-card__controls">
                      <button
                        type="button"
                        aria-label={t.home.prevAd}
                        onClick={() =>
                          setActiveAdIdx(
                            (prev) => (prev - 1 + adsList.length) % adsList.length
                          )
                        }
                      >
                        ←
                      </button>
                      <span>
                        {activeAdIdx + 1} / {adsList.length}
                      </span>
                      <button
                        type="button"
                        aria-label={t.home.nextAd}
                        onClick={() =>
                          setActiveAdIdx((prev) => (prev + 1) % adsList.length)
                        }
                      >
                        →
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {currentAdImage && (
                <div className="spotlight-card__media">
                  <img
                    src={currentAdImage}
                    alt={currentAd.aTitle}
                    loading="lazy"
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 04 O MNIE I MOJEJ PASJI */}
      <section className="atelier-section">
        <div className="atelier-section__grid">
          <div className="atelier-section__story">
            <span className="eyebrow">
              <span className="eyebrow__num">04</span> {t.home.aboutEyebrow}
            </span>
            <h2 className="serif-title atelier-section__title">
              {t.home.aboutTitle}
            </h2>
            <p className="atelier-section__text">
              {t.home.aboutP1Start}
              <strong>Valentyna</strong>
              {t.home.aboutP1End}
            </p>
            <p className="atelier-section__text">{t.home.aboutP2}</p>

            <div className="atelier-section__quote">
              <p>{t.home.aboutQuote}</p>
              <span>{t.home.aboutQuoteAuthor}</span>
            </div>
          </div>

          <div className="atelier-section__media">
            <img
              src={craftPhoto}
              alt="Domowy warstwowy tort krojony ręcznie"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* 05 ZAMÓWIENIA INDYWIDUALNE */}
      <section className="bespoke-section">
        <div className="container bespoke-section__grid">
          <div className="bespoke-section__diptych">
            <figure className="bespoke-section__img-main">
              <img
                src={cakeFigsPhoto}
                alt="Domowy tort czekoladowy z figami i borówkami"
                loading="lazy"
              />
            </figure>
            <figure className="bespoke-section__img-accent">
              <img
                src={cakeVelvetDetail}
                alt="Ręczna dekoracja ze złotem jadalnym i truskawkami"
                loading="lazy"
              />
            </figure>
          </div>

          <div className="bespoke-section__content">
            <span className="eyebrow">
              <span className="eyebrow__num">05</span> {t.home.bespokeEyebrow}
            </span>
            <h2 className="serif-title bespoke-section__title">
              {t.home.bespokeTitle}
            </h2>
            <p className="bespoke-section__text">{t.home.bespokeText}</p>
            <ul className="bespoke-section__list">
              {t.home.bespokeList.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="bespoke-section__actions">
              <Link to="/kontakt" className="btn-luxury">
                {t.home.bespokeCtaPrimary}
              </Link>
              <Link to="/produkty" className="editorial-link">
                {t.home.bespokeCtaSecondary} <LongArrow />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeView;

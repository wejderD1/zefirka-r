import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { useHttp } from "../../services/http.hooks";
import { fetchedProducts } from "../../actions/productAction";
import {
  API_URL,
  getProductImageUrl,
  isPlaceholderImage,
} from "../../config/api";
import { useLanguage } from "../../context/LanguageContext";
import SeoHead from "../../components/seo-head/seo-head";
import ProductCard from "../../components/product-card/product-card";
import logoImg from "../../assets/images/logo_v_2.webp";

import "./product-details.scss";

function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { request } = useHttp();
  const {
    t,
    translateCategory,
    translateSubcategory,
    formatLocalizedPrice,
  } = useLanguage();

  const { itemsList } = useSelector((state) => state.universalReducer.products);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveImgIdx(0);
    setLoading(true);

    request(`${API_URL}/products`)
      .then((data) => {
        dispatch(fetchedProducts(data));
        const found = data.find((p) => p.id === id) || null;
        setProduct(found);
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, [id, dispatch, request]);

  const realImages = useMemo(() => {
    if (!product) return [];
    const imgs = Array.isArray(product.pImg)
      ? product.pImg
      : product.pImg
      ? [product.pImg]
      : [];
    return imgs
      .filter((img) => !isPlaceholderImage(img))
      .map((img) => getProductImageUrl(img))
      .filter(Boolean);
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return itemsList
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.subcategory === product.subcategory ||
            p.category === product.category)
      )
      .slice(0, 4);
  }, [itemsList, product]);

  const productJsonLd = useMemo(() => {
    if (!product) return null;
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.pTitle,
      category: `${product.category} / ${product.subcategory}`,
      description:
        product.pDescription && product.pDescription !== "brak opisu"
          ? product.pDescription
          : t.details.fallbackDesc,
      image: realImages.length > 0 ? realImages : undefined,
      brand: { "@type": "Brand", name: "Zefirka" },
    };
  }, [product, realImages, t.details.fallbackDesc]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight" && realImages.length > 1) {
        setActiveImgIdx((i) => (i + 1) % realImages.length);
      }
      if (e.key === "ArrowLeft" && realImages.length > 1) {
        setActiveImgIdx((i) => (i - 1 + realImages.length) % realImages.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, realImages.length]);

  if (loading && !product) {
    return (
      <div className="detail-page">
        <div className="container detail-page__loading">
          {t.details.loading}
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="detail-page">
        <SeoHead
          title={t.seo.notFound.title}
          description={t.seo.notFound.description}
          noIndex
        />
        <div className="container detail-page__notfound">
          <h1 className="serif-title">{t.details.notFound}</h1>
          <Link to="/produkty" className="btn-luxury">
            {t.details.backToGallery}
          </Link>
        </div>
      </div>
    );
  }

  const hasDesc =
    product.pDescription &&
    product.pDescription.trim().toLowerCase() !== "brak opisu";

  return (
    <div className="detail-page">
      <SeoHead
        title={`${product.pTitle} — ${translateCategory(product.category)} | Zefirka`}
        description={hasDesc ? product.pDescription : t.details.fallbackDesc}
        keywords={`${product.pTitle}, ${product.category}, ${product.subcategory}, Zefirka Radomsko, domowe słodycze handmade`}
        image={realImages[0]}
        type="product"
        jsonLd={productJsonLd}
      />

      <div className="container">
        <nav className="detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/produkty">{t.nav.products}</Link>
          <span>/</span>
          <Link
            to={`/produkty?kategoria=${encodeURIComponent(product.category)}`}
          >
            {translateCategory(product.category)}
          </Link>
          <span>/</span>
          <span>{product.pTitle}</span>
        </nav>

        <div className="detail-grid">
          <div className="detail-gallery">
            {realImages.length > 0 ? (
              <>
                <div
                  className="detail-gallery__main"
                  onClick={() => setLightboxOpen(true)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setLightboxOpen(true);
                  }}
                >
                  <img
                    src={realImages[activeImgIdx] || realImages[0]}
                    alt={product.pTitle}
                  />
                  <span className="detail-gallery__zoom">
                    {t.details.zoomHint}
                  </span>
                </div>

                {realImages.length > 1 && (
                  <div className="detail-gallery__thumbs">
                    {realImages.map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        className={idx === activeImgIdx ? "is-active" : ""}
                        onClick={() => setActiveImgIdx(idx)}
                      >
                        <img
                          src={src}
                          alt={`${product.pTitle} — ${idx + 1}`}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="detail-gallery__placeholder">
                <img src={logoImg} alt="Zefirka" />
                <span>{translateCategory(product.category)}</span>
                <h2 className="serif-title">{product.pTitle}</h2>
                <p>{t.details.photoSoon}</p>
              </div>
            )}
          </div>

          <div className="detail-info">
            <span className="eyebrow">
              {translateCategory(product.category)} ·{" "}
              {translateSubcategory(product.subcategory)}
            </span>
            <h1 className="serif-title detail-info__title">{product.pTitle}</h1>
            <div className="detail-info__price">
              {formatLocalizedPrice(product.pPrice)}
            </div>

            <p className="detail-info__desc">
              {hasDesc ? product.pDescription : t.details.fallbackDesc}
            </p>

            <div className="detail-callout">
              <h3 className="serif-title">{t.details.calloutTitle}</h3>
              <p>{t.details.calloutText}</p>
              <div className="detail-callout__actions">
                <Link to="/kontakt" className="btn-luxury">
                  {t.details.calloutCta}
                </Link>
                <a
                  href="tel:+48517563983"
                  className="btn-luxury btn-luxury--outline"
                >
                  +48 517 563 983
                </a>
              </div>
            </div>

            <Link to="/produkty" className="editorial-link detail-info__back">
              {t.details.backLink}
            </Link>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="detail-related">
            <span className="eyebrow">{t.details.relatedEyebrow}</span>
            <h2 className="serif-title detail-related__title">
              {t.details.relatedTitle}
            </h2>
            <div className="products-grid">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {lightboxOpen && realImages.length > 0 && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="lightbox-overlay__close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close"
          >
            ×
          </button>
          {realImages.length > 1 && (
            <button
              type="button"
              className="lightbox-overlay__nav lightbox-overlay__nav--prev"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImgIdx(
                  (i) => (i - 1 + realImages.length) % realImages.length
                );
              }}
              aria-label="Previous"
            >
              ‹
            </button>
          )}
          <img
            src={realImages[activeImgIdx]}
            alt={product.pTitle}
            onClick={(e) => e.stopPropagation()}
          />
          {realImages.length > 1 && (
            <button
              type="button"
              className="lightbox-overlay__nav lightbox-overlay__nav--next"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImgIdx((i) => (i + 1) % realImages.length);
              }}
              aria-label="Next"
            >
              ›
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductDetails;

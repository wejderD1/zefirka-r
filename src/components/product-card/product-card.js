import { Link } from "react-router-dom";
import { getProductImageUrl, isPlaceholderImage } from "../../config/api";
import { useLanguage } from "../../context/LanguageContext";
import logoImg from "../../assets/images/logo_v_2.webp";
import "./product-card.scss";

function ProductCard({ product, onQuickView }) {
  const {
    t,
    translateCategory,
    translateSubcategory,
    formatLocalizedPrice,
  } = useLanguage();

  const { id, pTitle, pDescription, pPrice, pImg, category, subcategory } =
    product;

  const images = Array.isArray(pImg) ? pImg : pImg ? [pImg] : [];
  const realImages = images.filter((img) => !isPlaceholderImage(img));
  const coverUrl =
    realImages.length > 0 ? getProductImageUrl(realImages[0]) : null;
  const hasRealPhoto = Boolean(coverUrl);
  const formattedPrice = formatLocalizedPrice(pPrice);
  const hasDesc =
    pDescription &&
    pDescription.trim().toLowerCase() !== "brak opisu" &&
    pDescription.trim().length > 0;

  return (
    <article
      className={`p-card ${
        hasRealPhoto ? "p-card--photo" : "p-card--tasting"
      }`}
    >
      <div className="p-card__media">
        {hasRealPhoto ? (
          <>
            <Link to={`/details/${id}`} className="p-card__media-link">
              <img src={coverUrl} alt={pTitle} loading="lazy" />
            </Link>
            {realImages.length > 1 && (
              <span className="p-card__photo-count">
                {realImages.length} {t.products.photosWord}
              </span>
            )}
            <button
              type="button"
              className="p-card__quick-btn"
              onClick={() => onQuickView && onQuickView(product)}
            >
              {t.products.quickView}
            </button>
          </>
        ) : (
          <Link to={`/details/${id}`} className="p-card__tasting-cover">
            <img
              src={logoImg}
              alt=""
              aria-hidden="true"
              className="p-card__watermark"
            />
            <span className="p-card__tasting-cat">
              {translateCategory(category)}
            </span>
            <h3 className="serif-title p-card__tasting-title">{pTitle}</h3>
            <span className="p-card__tasting-sub">
              {translateSubcategory(subcategory)}
            </span>
          </Link>
        )}
      </div>

      <div className="p-card__body">
        <div className="p-card__meta">
          <span className="p-card__badge">
            {translateSubcategory(subcategory) || translateCategory(category)}
          </span>
          <span className="p-card__price">{formattedPrice}</span>
        </div>

        <Link to={`/details/${id}`} className="p-card__title-link">
          <h3 className="serif-title p-card__title">{pTitle}</h3>
        </Link>

        <p className="p-card__desc">
          {hasDesc
            ? pDescription.length > 86
              ? `${pDescription.slice(0, 86)}…`
              : pDescription
            : t.products.fallbackCardDesc}
        </p>

        <div className="p-card__footer">
          <Link to={`/details/${id}`} className="p-card__more">
            {t.products.seeDetails} <span>→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;

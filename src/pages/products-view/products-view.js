import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useHistory, useLocation } from "react-router-dom";

import { fetchedProducts } from "../../actions/productAction";
import { categoriesChanged, subcategoryChanged } from "../../actions";
import { useHttp } from "../../services/http.hooks";
import {
  API_URL,
  CATEGORIES_CONFIG,
  getProductImageUrl,
  isPlaceholderImage,
} from "../../config/api";
import { useLanguage } from "../../context/LanguageContext";
import SeoHead from "../../components/seo-head/seo-head";
import ProductCard from "../../components/product-card/product-card";

import "./products-view.scss";

const PAGE_SIZE = 16;

const ProductsView = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const history = useHistory();
  const { request } = useHttp();
  const {
    t,
    translateCategory,
    translateSubcategory,
    formatLocalizedPrice,
  } = useLanguage();

  const { activeCategory, activeSubcategory } = useSelector(
    (state) => state.categoryReducer
  );
  const { itemsList: products } = useSelector(
    (state) => state.universalReducer.products
  );

  const [loading, setLoading] = useState(products.length === 0);
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyWithPhotos, setOnlyWithPhotos] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewImgIdx, setQuickViewImgIdx] = useState(0);

  // Sync category from query parameter (?kategoria=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const catParam = params.get("kategoria");
    if (catParam) {
      const valid = CATEGORIES_CONFIG.find(
        (c) =>
          c.name.toLowerCase() === catParam.toLowerCase() ||
          c.id === catParam.toLowerCase()
      );
      if (valid) {
        dispatch(categoriesChanged(valid.name));
      }
    }
  }, [location.search, dispatch]);

  // Fetch products
  useEffect(() => {
    request(`${API_URL}/products`)
      .then((data) => {
        dispatch(fetchedProducts(data));
      })
      .catch((error) => console.error("Błąd pobierania produktów:", error))
      .finally(() => setLoading(false));
  }, [dispatch, request]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, activeSubcategory, searchQuery, onlyWithPhotos, sortBy]);

  // Keyboard navigation in quick-view lightbox
  useEffect(() => {
    if (!quickViewProduct) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setQuickViewProduct(null);
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [quickViewProduct]);

  const activeCategoryObj = useMemo(
    () => CATEGORIES_CONFIG.find((c) => c.name === activeCategory) || null,
    [activeCategory]
  );

  const categoryCounts = useMemo(() => {
    const map = { Wszystkie: products.length };
    CATEGORIES_CONFIG.forEach((c) => {
      map[c.name] = products.filter((p) => p.category === c.name).length;
    });
    return map;
  }, [products]);

  const subcategoryCounts = useMemo(() => {
    if (!activeCategoryObj) return {};
    const inCat = products.filter((p) => p.category === activeCategoryObj.name);
    const map = { Wszystkie: inCat.length };
    activeCategoryObj.subcategories.forEach((sub) => {
      map[sub] = inCat.filter((p) => p.subcategory === sub).length;
    });
    return map;
  }, [products, activeCategoryObj]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let list = products.filter((item) => {
      if (activeCategory !== "Wszystkie" && item.category !== activeCategory) {
        return false;
      }
      if (
        activeCategoryObj &&
        activeCategoryObj.subcategories.length > 1 &&
        activeSubcategory !== "Wszystkie" &&
        item.subcategory !== activeSubcategory
      ) {
        return false;
      }
      if (onlyWithPhotos) {
        const imgs = Array.isArray(item.pImg) ? item.pImg : [item.pImg];
        if (!imgs.some((img) => !isPlaceholderImage(img))) return false;
      }
      if (q) {
        const hay = `${item.pTitle} ${item.pDescription} ${item.category} ${item.subcategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const hasRealImg = (p) => {
      const imgs = Array.isArray(p.pImg) ? p.pImg : [p.pImg];
      return imgs.some((img) => !isPlaceholderImage(img));
    };

    if (sortBy === "alpha") {
      list = [...list].sort((a, b) =>
        (a.pTitle || "").localeCompare(b.pTitle || "", "pl")
      );
    } else {
      list = [...list].sort((a, b) => {
        const photoDiff = Number(hasRealImg(b)) - Number(hasRealImg(a));
        if (photoDiff !== 0) return photoDiff;
        return 0;
      });
    }

    return list;
  }, [
    products,
    activeCategory,
    activeCategoryObj,
    activeSubcategory,
    searchQuery,
    onlyWithPhotos,
    sortBy,
  ]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const handleSelectCategory = (catName) => {
    dispatch(categoriesChanged(catName));
    if (catName === "Wszystkie") {
      history.replace("/produkty");
    } else {
      history.replace(`/produkty?kategoria=${encodeURIComponent(catName)}`);
    }
  };

  const openQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickViewImgIdx(0);
  };

  const quickViewImages = useMemo(() => {
    if (!quickViewProduct) return [];
    const imgs = Array.isArray(quickViewProduct.pImg)
      ? quickViewProduct.pImg
      : [quickViewProduct.pImg];
    return imgs
      .filter((img) => !isPlaceholderImage(img))
      .map((img) => getProductImageUrl(img))
      .filter(Boolean);
  }, [quickViewProduct]);

  const seoTitle = activeCategoryObj
    ? `${translateCategory(activeCategoryObj.name)} — ${t.seo.products.title}`
    : t.seo.products.title;
  const seoDesc = activeCategoryObj
    ? t.categories.descriptions[activeCategoryObj.id] || t.seo.products.description
    : t.seo.products.description;

  return (
    <div className="products-editorial">
      <SeoHead
        title={seoTitle}
        description={seoDesc}
        keywords={t.seo.products.keywords}
      />

      {/* Header Banner */}
      <section className="products-hero">
        <div className="container">
          <div className="products-hero__top">
            <div>
              <span className="eyebrow">{t.products.eyebrow}</span>
              <h1 className="serif-title products-hero__title">
                {t.products.title}
              </h1>
            </div>
            <p className="products-hero__desc">
              {activeCategoryObj
                ? t.categories.descriptions[activeCategoryObj.id] ||
                  activeCategoryObj.description
                : t.products.defaultDesc}
            </p>
          </div>

          {/* 4 Main Category Showcase Pills + All */}
          <div className="cat-bar" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "Wszystkie"}
              className={`cat-bar__btn ${
                activeCategory === "Wszystkie" ? "is-active" : ""
              }`}
              onClick={() => handleSelectCategory("Wszystkie")}
            >
              <span>{t.categories.all}</span>
              <span className="cat-bar__count">
                {categoryCounts.Wszystkie || 0}
              </span>
            </button>

            {CATEGORIES_CONFIG.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.name}
                className={`cat-bar__btn ${
                  activeCategory === cat.name ? "is-active" : ""
                }`}
                onClick={() => handleSelectCategory(cat.name)}
              >
                <span>{translateCategory(cat.name)}</span>
                <span className="cat-bar__count">
                  {categoryCounts[cat.name] || 0}
                </span>
              </button>
            ))}
          </div>

          {/* Subcategory filter row */}
          {activeCategoryObj && activeCategoryObj.subcategories.length > 1 && (
            <div className="subcat-bar">
              <button
                type="button"
                className={`subcat-bar__pill ${
                  activeSubcategory === "Wszystkie" ? "is-active" : ""
                }`}
                onClick={() => dispatch(subcategoryChanged("Wszystkie"))}
              >
                {t.categories.all} ({subcategoryCounts.Wszystkie || 0})
              </button>
              {activeCategoryObj.subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  className={`subcat-bar__pill ${
                    activeSubcategory === sub ? "is-active" : ""
                  }`}
                  onClick={() => dispatch(subcategoryChanged(sub))}
                >
                  {translateSubcategory(sub)} ({subcategoryCounts[sub] || 0})
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Toolbar: Search, Photo Toggle, Sort */}
      <section className="products-catalog">
        <div className="container">
          <div className="catalog-toolbar">
            <div className="catalog-toolbar__search">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20L16.2 16.2" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.products.searchPlaceholder}
                aria-label={t.products.searchPlaceholder}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="catalog-toolbar__clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear"
                >
                  ×
                </button>
              )}
            </div>

            <div className="catalog-toolbar__right">
              <label className="catalog-toolbar__toggle">
                <input
                  type="checkbox"
                  checked={onlyWithPhotos}
                  onChange={(e) => setOnlyWithPhotos(e.target.checked)}
                />
                <span>{t.products.onlyWithPhotos}</span>
              </label>

              <select
                className="catalog-toolbar__select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">{t.products.sortFeatured}</option>
                <option value="alpha">{t.products.sortAlpha}</option>
              </select>
            </div>
          </div>

          <div className="catalog-meta">
            <span>
              {t.products.foundPrefix} <strong>{filteredProducts.length}</strong>{" "}
              {filteredProducts.length === 1
                ? t.products.oneItem
                : t.products.manyItems}
              {activeCategory !== "Wszystkie"
                ? ` ${t.products.inCategory} ${translateCategory(activeCategory)}`
                : ""}
              {activeSubcategory !== "Wszystkie"
                ? ` · ${translateSubcategory(activeSubcategory)}`
                : ""}
            </span>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="products-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="p-skeleton" />
              ))}
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="catalog-empty">
              <h2 className="serif-title">{t.products.emptyTitle}</h2>
              <p>{t.products.emptyText}</p>
              <button
                type="button"
                className="btn-luxury btn-luxury--outline"
                onClick={() => {
                  setSearchQuery("");
                  setOnlyWithPhotos(false);
                  handleSelectCategory("Wszystkie");
                }}
              >
                {t.products.showAll}
              </button>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={openQuickView}
                  />
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="catalog-load-more">
                  <p>
                    {t.products.shownPrefix} {visibleProducts.length}{" "}
                    {t.products.of} {filteredProducts.length}{" "}
                    {t.products.proposals}
                  </p>
                  <button
                    type="button"
                    className="btn-luxury btn-luxury--outline"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    {t.products.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Quick-View Lightbox Modal */}
      {quickViewProduct && (
        <div
          className="quickview-modal"
          role="dialog"
          aria-modal="true"
          aria-label={quickViewProduct.pTitle}
        >
          <div
            className="quickview-modal__backdrop"
            onClick={() => setQuickViewProduct(null)}
          />
          <div className="quickview-modal__card">
            <button
              type="button"
              className="quickview-modal__close"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close"
            >
              ×
            </button>

            <div className="quickview-modal__gallery">
              {quickViewImages.length > 0 && (
                <>
                  <img
                    src={quickViewImages[quickViewImgIdx] || quickViewImages[0]}
                    alt={quickViewProduct.pTitle}
                    className="quickview-modal__main-img"
                  />
                  {quickViewImages.length > 1 && (
                    <div className="quickview-modal__thumbs">
                      {quickViewImages.map((src, idx) => (
                        <button
                          key={src}
                          type="button"
                          className={idx === quickViewImgIdx ? "is-active" : ""}
                          onClick={() => setQuickViewImgIdx(idx)}
                        >
                          <img src={src} alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="quickview-modal__info">
              <span className="eyebrow">
                {translateCategory(quickViewProduct.category)} ·{" "}
                {translateSubcategory(quickViewProduct.subcategory)}
              </span>
              <h2 className="serif-title quickview-modal__title">
                {quickViewProduct.pTitle}
              </h2>
              <p className="quickview-modal__price">
                {formatLocalizedPrice(quickViewProduct.pPrice)}
              </p>
              <p className="quickview-modal__desc">
                {quickViewProduct.pDescription &&
                quickViewProduct.pDescription !== "brak opisu"
                  ? quickViewProduct.pDescription
                  : t.products.modalFallbackDesc}
              </p>
              <div className="quickview-modal__actions">
                <Link
                  to={`/details/${quickViewProduct.id}`}
                  className="btn-luxury"
                  onClick={() => setQuickViewProduct(null)}
                >
                  {t.products.modalFullCard}
                </Link>
                <Link
                  to="/kontakt"
                  className="btn-luxury btn-luxury--outline"
                  onClick={() => setQuickViewProduct(null)}
                >
                  {t.products.modalAskOrder}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsView;

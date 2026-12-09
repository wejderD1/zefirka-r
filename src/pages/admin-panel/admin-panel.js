import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import {
  API_URL,
  CATEGORIES_CONFIG,
  DEMO_CREDENTIALS,
  IS_DEMO_MODE,
  formatPrice,
  getAdImageUrl,
  getProductImageUrl,
  isPlaceholderImage,
} from "../../config/api";
import { resetDemoStore } from "../../services/demoApi";
import {
  changeAdminCredentials,
  checkAdminSession,
  clearAuthToken,
  loginAdmin,
} from "../../services/auth";
import { useHttp } from "../../services/http.hooks";
import {
  addProduct,
  deleteProduct,
  fetchedProducts,
  updateProduct,
} from "../../actions/productAction";
import { addAd, deleteAd, fetchedAd } from "../../actions/advertisingAction";
import SeoHead from "../../components/seo-head/seo-head";
import logoImg from "../../assets/images/logo_v_2.webp";

import "./admin-panel.scss";

const EMPTY_PRODUCT_FORM = {
  id: null,
  category: CATEGORIES_CONFIG[0].name,
  subcategory: CATEGORIES_CONFIG[0].subcategories[0],
  pTitle: "",
  pDescription: "",
  pPrice: "",
  pImg: [],
};

const EMPTY_AD_FORM = {
  id: null,
  aTitle: "",
  aDesc: "",
  aNote: "",
  aImg: "",
};

const AdminPanel = () => {
  const dispatch = useDispatch();
  const { request } = useHttp();

  const { itemsList: products } = useSelector(
    (state) => state.universalReducer.products
  );
  const { itemsList: ads } = useSelector((state) => state.universalReducer.ads);

  // Auth state
  const [authChecking, setAuthChecking] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard tabs & stats
  const [activeTab, setActiveTab] = useState("products");
  const [visits, setVisits] = useState(null);

  // Product form & list state
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploadingProductImg, setUploadingProductImg] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [filterCategory, setFilterCategory] = useState("Wszystkie");
  const [searchTerm, setSearchTerm] = useState("");
  const productFileInputRef = useRef(null);

  // Ad form state
  const [adForm, setAdForm] = useState(EMPTY_AD_FORM);
  const [uploadingAdImg, setUploadingAdImg] = useState(false);
  const [savingAd, setSavingAd] = useState(false);
  const adFileInputRef = useRef(null);

  // Security form state
  const [secForm, setSecForm] = useState({
    currentPassword: "",
    newUsername: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingSecurity, setSavingSecurity] = useState(false);

  // Check active session on mount
  useEffect(() => {
    checkAdminSession()
      .then((user) => {
        if (user) {
          setAdminUser(user);
          setSecForm((prev) => ({ ...prev, newUsername: user.username }));
        }
      })
      .finally(() => setAuthChecking(false));
  }, []);

  // Load products, ads, and stats once authenticated
  useEffect(() => {
    if (!adminUser) return;

    request(`${API_URL}/products`)
      .then((data) => dispatch(fetchedProducts(data)))
      .catch((err) => toast.error(err.message));

    request(`${API_URL}/advertising`)
      .then((data) => dispatch(fetchedAd(data)))
      .catch((err) => toast.error(err.message));

    request(`${API_URL}/user-count`)
      .then((count) => setVisits(count))
      .catch(() => {});
  }, [adminUser, dispatch, request]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await loginAdmin(loginUsername, loginPassword, rememberMe);
      setAdminUser(res.user);
      setSecForm((prev) => ({ ...prev, newUsername: res.user.username }));
      setLoginPassword("");
      toast.success("Zalogowano do panelu administratora.");
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    setAdminUser(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setAdForm(EMPTY_AD_FORM);
    toast.info("Wylogowano z panelu administratora.");
  };

  const handleUnauthorized = (err) => {
    if (err.status === 401) {
      setAdminUser(null);
      toast.error("Sesja wygasła. Zaloguj się ponownie.");
      return true;
    }
    return false;
  };

  // --- PRODUCT HANDLERS ---
  const selectedCategoryConfig = useMemo(
    () =>
      CATEGORIES_CONFIG.find((c) => c.name === productForm.category) ||
      CATEGORIES_CONFIG[0],
    [productForm.category]
  );

  const handleCategoryChange = (newCategory) => {
    const cfg =
      CATEGORIES_CONFIG.find((c) => c.name === newCategory) ||
      CATEGORIES_CONFIG[0];
    setProductForm((prev) => ({
      ...prev,
      category: cfg.name,
      subcategory: cfg.subcategories[0],
    }));
  };

  const handleProductImagesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    setUploadingProductImg(true);
    try {
      const res = await request(
        `${API_URL}/api/upload/products`,
        "POST",
        formData,
        {},
        { withAuth: true }
      );
      const uploadedNames = (res.files || []).map((f) => f.filename);
      setProductForm((prev) => ({
        ...prev,
        pImg: [
          ...prev.pImg.filter((img) => !isPlaceholderImage(img)),
          ...uploadedNames,
        ],
      }));
      toast.success(
        uploadedNames.length === 1
          ? "Zdjęcie zostało wgrane."
          : `Wgrano ${uploadedNames.length} zdjęcia.`
      );
    } catch (err) {
      if (!handleUnauthorized(err)) {
        toast.error(err.message || "Błąd podczas wgrywania zdjęć.");
      }
    } finally {
      setUploadingProductImg(false);
      if (productFileInputRef.current) {
        productFileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveProductImage = (filename) => {
    setProductForm((prev) => ({
      ...prev,
      pImg: prev.pImg.filter((img) => img !== filename),
    }));
  };

  const handleMakeCoverImage = (filename) => {
    setProductForm((prev) => ({
      ...prev,
      pImg: [filename, ...prev.pImg.filter((img) => img !== filename)],
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.pTitle.trim()) {
      toast.error("Podaj nazwę produktu.");
      return;
    }

    const payload = {
      category: productForm.category,
      subcategory: productForm.subcategory,
      pTitle: productForm.pTitle.trim(),
      pDescription: productForm.pDescription.trim() || "brak opisu",
      pPrice: productForm.pPrice.trim() || "wycena indywidualna",
      pImg:
        productForm.pImg.length > 0
          ? productForm.pImg
          : ["no-image-available.webp"],
    };

    setSavingProduct(true);
    try {
      if (productForm.id) {
        const updated = await request(
          `${API_URL}/api/products/${productForm.id}`,
          "PATCH",
          JSON.stringify(payload),
          { "Content-Type": "application/json" },
          { withAuth: true }
        );
        dispatch(updateProduct(updated));
        toast.success(`Zaktualizowano produkt „${updated.pTitle}”.`);
      } else {
        const created = await request(
          `${API_URL}/api/products`,
          "POST",
          JSON.stringify(payload),
          { "Content-Type": "application/json" },
          { withAuth: true }
        );
        dispatch(addProduct(created));
        toast.success(`Dodano nowy produkt „${created.pTitle}”.`);
      }
      setProductForm({
        ...EMPTY_PRODUCT_FORM,
        category: productForm.category,
        subcategory: productForm.subcategory,
      });
    } catch (err) {
      if (!handleUnauthorized(err)) {
        toast.error(err.message || "Nie udało się zapisać produktu.");
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const handleEditProduct = (product) => {
    const realImgs = (Array.isArray(product.pImg) ? product.pImg : [product.pImg]).filter(
      (img) => !isPlaceholderImage(img)
    );
    setProductForm({
      id: product.id,
      category: product.category || CATEGORIES_CONFIG[0].name,
      subcategory: product.subcategory || CATEGORIES_CONFIG[0].subcategories[0],
      pTitle: product.pTitle || "",
      pDescription:
        product.pDescription === "brak opisu" ? "" : product.pDescription || "",
      pPrice:
        product.pPrice === "wycena indywidualna" || product.pPrice === "brak ceny"
          ? ""
          : product.pPrice || "",
      pImg: realImgs,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Czy na pewno usunąć produkt „${product.pTitle}”?`)) {
      return;
    }
    try {
      await request(
        `${API_URL}/api/products/${product.id}`,
        "DELETE",
        null,
        {},
        { withAuth: true }
      );
      dispatch(deleteProduct(product.id));
      if (productForm.id === product.id) {
        setProductForm(EMPTY_PRODUCT_FORM);
      }
      toast.success(`Usunięto „${product.pTitle}”.`);
    } catch (err) {
      if (!handleUnauthorized(err)) {
        toast.error(err.message || "Nie udało się usunąć produktu.");
      }
    }
  };

  // --- ADVERTISING HANDLERS ---
  const handleAdImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    setUploadingAdImg(true);
    try {
      const res = await request(
        `${API_URL}/api/upload/ads`,
        "POST",
        formData,
        {},
        { withAuth: true }
      );
      setAdForm((prev) => ({ ...prev, aImg: res.filename }));
      toast.success("Zdjęcie ogłoszenia zostało wgrane.");
    } catch (err) {
      if (!handleUnauthorized(err)) {
        toast.error(err.message || "Błąd wgrywania zdjęcia.");
      }
    } finally {
      setUploadingAdImg(false);
      if (adFileInputRef.current) {
        adFileInputRef.current.value = "";
      }
    }
  };

  const handleSaveAd = async (e) => {
    e.preventDefault();
    if (!adForm.aTitle.trim() || !adForm.aDesc.trim()) {
      toast.error("Tytuł i opis ogłoszenia są wymagane.");
      return;
    }

    setSavingAd(true);
    try {
      if (adForm.id) {
        const updated = await request(
          `${API_URL}/api/advertising/${adForm.id}`,
          "PATCH",
          JSON.stringify(adForm),
          { "Content-Type": "application/json" },
          { withAuth: true }
        );
        const refreshed = ads.map((a) => (a.id === updated.id ? updated : a));
        dispatch(fetchedAd(refreshed));
        toast.success("Ogłoszenie zostało zaktualizowane.");
      } else {
        const created = await request(
          `${API_URL}/api/advertising`,
          "POST",
          JSON.stringify(adForm),
          { "Content-Type": "application/json" },
          { withAuth: true }
        );
        dispatch(addAd(created));
        toast.success("Dodano nowe ogłoszenie na stronę główną.");
      }
      setAdForm(EMPTY_AD_FORM);
    } catch (err) {
      if (!handleUnauthorized(err)) {
        toast.error(err.message || "Nie udało się zapisać ogłoszenia.");
      }
    } finally {
      setSavingAd(false);
    }
  };

  const handleDeleteAd = async (ad) => {
    if (!window.confirm(`Usunąć ogłoszenie „${ad.aTitle}”?`)) return;
    try {
      await request(
        `${API_URL}/api/advertising/${ad.id}`,
        "DELETE",
        null,
        {},
        { withAuth: true }
      );
      dispatch(deleteAd(ad.id));
      if (adForm.id === ad.id) setAdForm(EMPTY_AD_FORM);
      toast.success("Ogłoszenie zostało usunięte.");
    } catch (err) {
      if (!handleUnauthorized(err)) {
        toast.error(err.message || "Nie udało się usunąć ogłoszenia.");
      }
    }
  };

  // --- SECURITY HANDLER ---
  const handleChangeCredentials = async (e) => {
    e.preventDefault();
    if (secForm.newPassword && secForm.newPassword !== secForm.confirmPassword) {
      toast.error("Nowe hasło i jego potwierdzenie nie są identyczne.");
      return;
    }

    setSavingSecurity(true);
    try {
      const res = await changeAdminCredentials({
        currentPassword: secForm.currentPassword,
        newUsername: secForm.newUsername,
        newPassword: secForm.newPassword || undefined,
      });
      setAdminUser(res.user);
      setSecForm({
        currentPassword: "",
        newUsername: res.user.username,
        newPassword: "",
        confirmPassword: "",
      });
      toast.success("Dane logowania administratora zostały zaktualizowane.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingSecurity(false);
    }
  };

  // Filtered products list in Admin
  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCategory !== "Wszystkie" && p.category !== filterCategory) {
        return false;
      }
      if (q) {
        const hay = `${p.pTitle} ${p.subcategory} ${p.pDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, filterCategory, searchTerm]);

  const productsWithPhotoCount = useMemo(
    () =>
      products.filter((p) => {
        const imgs = Array.isArray(p.pImg) ? p.pImg : [p.pImg];
        return imgs.some((img) => !isPlaceholderImage(img));
      }).length,
    [products]
  );

  // Loading state while verifying session
  if (authChecking) {
    return (
      <div className="admin-auth">
        <div className="admin-auth__card">
          <p>Weryfikacja sesji administratora...</p>
        </div>
      </div>
    );
  }

  // Protected login gate
  if (!adminUser) {
    return (
      <div className="admin-auth">
        <SeoHead
          title="Panel Administratora | Zefirka"
          description="Strefa logowania właściciela Zefirka."
          noIndex
        />
        <div className="admin-auth__card">
          <div className="admin-auth__brand">
            <img src={logoImg} alt="Zefirka logo" />
            <span className="eyebrow">Strefa właściciela</span>
            <h1 className="serif-title">Panel Zefirka</h1>
            <p>
              Zaloguj się, aby zarządzać katalogiem produktów, zdjęciami i
              ogłoszeniami.
            </p>
          </div>

          <form className="admin-auth__form" onSubmit={handleLogin}>
            {IS_DEMO_MODE && (
              <div className="admin-demo-box">
                <div className="admin-demo-box__title">
                  Tryb Demo dla rekruterów (GitHub Pages)
                </div>
                <p>
                  Login: <strong>{DEMO_CREDENTIALS.username}</strong> · Hasło:{" "}
                  <strong>{DEMO_CREDENTIALS.password}</strong>
                </p>
                <button
                  type="button"
                  className="admin-chip-btn"
                  onClick={() => {
                    setLoginUsername(DEMO_CREDENTIALS.username);
                    setLoginPassword(DEMO_CREDENTIALS.password);
                  }}
                >
                  Wypełnij dane demo
                </button>
              </div>
            )}

            {loginError && (
              <div className="admin-alert admin-alert--error" role="alert">
                {loginError}
              </div>
            )}

            <label className="admin-field">
              <span>Login</span>
              <input
                type="text"
                autoComplete="username"
                placeholder="Wpisz login administratora"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
              />
            </label>

            <label className="admin-field">
              <span>Hasło</span>
              <div className="admin-field__password">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Wpisz hasło"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? "Ukryj" : "Pokaż"}
                </button>
              </div>
            </label>

            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Zapamiętaj mnie na tym urządzeniu</span>
            </label>

            <button
              type="submit"
              className="btn-luxury admin-auth__submit"
              disabled={loginLoading}
            >
              {loginLoading ? "Logowanie..." : "Zaloguj się"}
            </button>
          </form>

          <Link to="/" className="admin-auth__back">
            ← Wróć na stronę główną
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <SeoHead
        title="Panel Administratora | Zefirka"
        description="Panel zarządzania Zefirka."
        noIndex
      />
      <div className="container">
        {/* Top bar */}
        <header className="admin-topbar">
          <div>
            <span className="eyebrow">Panel zarządzania · Zefirka</span>
            <h1 className="serif-title admin-topbar__title">
              Witaj, {adminUser.username}
            </h1>
          </div>

          <div className="admin-topbar__actions">
            {IS_DEMO_MODE && (
              <button
                type="button"
                className="btn-luxury btn-luxury--outline"
                onClick={() => {
                  const fresh = resetDemoStore();
                  dispatch(fetchedProducts(fresh.products));
                  dispatch(fetchedAd(fresh.ads));
                  setProductForm(EMPTY_PRODUCT_FORM);
                  setAdForm(EMPTY_AD_FORM);
                  toast.info("Przywrócono domyślne dane demo.");
                }}
              >
                Resetuj demo
              </button>
            )}
            <Link to="/produkty" className="btn-luxury btn-luxury--outline">
              Podgląd galerii
            </Link>
            <button
              type="button"
              className="btn-luxury btn-luxury--danger"
              onClick={handleLogout}
            >
              Wyloguj się
            </button>
          </div>
        </header>

        {/* Quick stats */}
        <div className="admin-stats">
          <div className="admin-stat">
            <span>Wszystkie produkty</span>
            <strong>{products.length}</strong>
          </div>
          <div className="admin-stat">
            <span>Produkty ze zdjęciami</span>
            <strong>{productsWithPhotoCount}</strong>
          </div>
          <div className="admin-stat">
            <span>Aktywne ogłoszenia</span>
            <strong>{ads.length}</strong>
          </div>
          <div className="admin-stat">
            <span>Odwiedziny strony</span>
            <strong>{visits ?? "—"}</strong>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="admin-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "products"}
            className={activeTab === "products" ? "is-active" : ""}
            onClick={() => setActiveTab("products")}
          >
            Produkty ({products.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ads"}
            className={activeTab === "ads" ? "is-active" : ""}
            onClick={() => setActiveTab("ads")}
          >
            Ogłoszenia na głównej ({ads.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "security"}
            className={activeTab === "security" ? "is-active" : ""}
            onClick={() => setActiveTab("security")}
          >
            Bezpieczeństwo i hasło
          </button>
        </div>

        {/* TAB 1: PRODUCTS */}
        {activeTab === "products" && (
          <div className="admin-workspace">
            {/* Left: Product Form */}
            <form className="admin-card" onSubmit={handleSaveProduct}>
              <div className="admin-card__head">
                <h2 className="serif-title">
                  {productForm.id ? "Edytuj produkt" : "Dodaj nowy produkt"}
                </h2>
                {productForm.id && (
                  <button
                    type="button"
                    className="admin-link-btn"
                    onClick={() => setProductForm(EMPTY_PRODUCT_FORM)}
                  >
                    + Nowy produkt
                  </button>
                )}
              </div>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Kategoria główna *</span>
                  <select
                    value={productForm.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                  >
                    {CATEGORIES_CONFIG.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="admin-field">
                  <span>Podkategoria *</span>
                  <select
                    value={productForm.subcategory}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        subcategory: e.target.value,
                      }))
                    }
                  >
                    {selectedCategoryConfig.subcategories.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="admin-field">
                <span>Nazwa produktu *</span>
                <input
                  type="text"
                  placeholder="np. Tort Pistacja z maliną"
                  value={productForm.pTitle}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      pTitle: e.target.value,
                    }))
                  }
                  required
                />
              </label>

              <label className="admin-field">
                <span>Cena (opcjonalnie)</span>
                <input
                  type="text"
                  placeholder="np. 140 lub 150 zł / kg (puste = wycena indywidualna)"
                  value={productForm.pPrice}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      pPrice: e.target.value,
                    }))
                  }
                />
              </label>

              <label className="admin-field">
                <span>Opis smaku i składu</span>
                <textarea
                  rows="4"
                  placeholder="Opisz biszkopt, krem, chrupkę lub polewę..."
                  value={productForm.pDescription}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      pDescription: e.target.value,
                    }))
                  }
                />
              </label>

              {/* Multi-image uploader */}
              <div className="admin-field">
                <span>Zdjęcia produktu (pierwsze zdjęcie to okładka)</span>
                <div className="upload-dropzone">
                  <input
                    ref={productFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    id="product-img-upload"
                    onChange={handleProductImagesUpload}
                  />
                  <label htmlFor="product-img-upload">
                    <strong>
                      {uploadingProductImg
                        ? "Wgrywanie zdjęć..."
                        : "Kliknij, aby wybrać zdjęcia z urządzenia"}
                    </strong>
                    <span>
                      JPG, PNG, WEBP (do 8 MB na plik, możesz wybrać kilka naraz)
                    </span>
                  </label>
                </div>

                {productForm.pImg.length > 0 && (
                  <div className="upload-preview-grid">
                    {productForm.pImg.map((filename, idx) => {
                      const src = getProductImageUrl(filename);
                      return (
                        <div key={filename} className="upload-thumb">
                          {src && <img src={src} alt="" />}
                          {idx === 0 && (
                            <span className="upload-thumb__badge">Okładka</span>
                          )}
                          <div className="upload-thumb__actions">
                            {idx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleMakeCoverImage(filename)}
                                title="Ustaw jako główne"
                              >
                                ★
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveProductImage(filename)}
                              title="Usuń zdjęcie"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="admin-form-actions">
                <button
                  type="submit"
                  className="btn-luxury"
                  disabled={savingProduct || uploadingProductImg}
                >
                  {savingProduct
                    ? "Zapisywanie..."
                    : productForm.id
                    ? "Zapisz zmiany"
                    : "Dodaj produkt"}
                </button>
                <button
                  type="button"
                  className="btn-luxury btn-luxury--outline"
                  onClick={() => setProductForm(EMPTY_PRODUCT_FORM)}
                >
                  Wyczyść formularz
                </button>
              </div>
            </form>

            {/* Right: Product List */}
            <div className="admin-card">
              <div className="admin-card__head">
                <h2 className="serif-title">
                  Lista produktów ({filteredProducts.length})
                </h2>
              </div>

              <div className="admin-list-filters">
                <input
                  type="search"
                  placeholder="Szukaj po nazwie lub smaku..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="Wszystkie">Wszystkie kategorie</option>
                  {CATEGORIES_CONFIG.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-items-list">
                {filteredProducts.length === 0 ? (
                  <p className="admin-empty-text">
                    Brak produktów spełniających kryteria.
                  </p>
                ) : (
                  filteredProducts.map((item) => {
                    const imgs = Array.isArray(item.pImg)
                      ? item.pImg
                      : [item.pImg];
                    const realImgs = imgs.filter(
                      (img) => !isPlaceholderImage(img)
                    );
                    const thumbUrl =
                      realImgs.length > 0
                        ? getProductImageUrl(realImgs[0])
                        : null;

                    return (
                      <div
                        key={item.id}
                        className={`admin-item-row ${
                          productForm.id === item.id ? "is-selected" : ""
                        }`}
                      >
                        <div className="admin-item-row__thumb">
                          {thumbUrl ? (
                            <img src={thumbUrl} alt={item.pTitle} />
                          ) : (
                            <span>Brak fot.</span>
                          )}
                        </div>

                        <div className="admin-item-row__info">
                          <strong>{item.pTitle}</strong>
                          <small>
                            {item.category} · {item.subcategory} ·{" "}
                            {formatPrice(item.pPrice)}
                            {realImgs.length > 0
                              ? ` · ${realImgs.length} zdj.`
                              : ""}
                          </small>
                        </div>

                        <div className="admin-item-row__btns">
                          <button
                            type="button"
                            className="admin-chip-btn"
                            onClick={() => handleEditProduct(item)}
                          >
                            Edytuj
                          </button>
                          <button
                            type="button"
                            className="admin-chip-btn admin-chip-btn--danger"
                            onClick={() => handleDeleteProduct(item)}
                          >
                            Usuń
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ANNOUNCEMENTS */}
        {activeTab === "ads" && (
          <div className="admin-workspace">
            <form className="admin-card" onSubmit={handleSaveAd}>
              <div className="admin-card__head">
                <h2 className="serif-title">
                  {adForm.id ? "Edytuj ogłoszenie" : "Nowe ogłoszenie sezonowe"}
                </h2>
                {adForm.id && (
                  <button
                    type="button"
                    className="admin-link-btn"
                    onClick={() => setAdForm(EMPTY_AD_FORM)}
                  >
                    + Nowe ogłoszenie
                  </button>
                )}
              </div>

              <label className="admin-field">
                <span>Nagłówek ogłoszenia *</span>
                <input
                  type="text"
                  placeholder="np. Świąteczne zestawy mochi już w sprzedaży"
                  value={adForm.aTitle}
                  onChange={(e) =>
                    setAdForm((prev) => ({ ...prev, aTitle: e.target.value }))
                  }
                  required
                />
              </label>

              <label className="admin-field">
                <span>Treść ogłoszenia *</span>
                <textarea
                  rows="4"
                  placeholder="Opisz ofertę sezonową lub promocję..."
                  value={adForm.aDesc}
                  onChange={(e) =>
                    setAdForm((prev) => ({ ...prev, aDesc: e.target.value }))
                  }
                  required
                />
              </label>

              <label className="admin-field">
                <span>Wyróżniona notatka / hasło</span>
                <input
                  type="text"
                  placeholder="np. Zamówienia przyjmujemy do piątku!"
                  value={adForm.aNote}
                  onChange={(e) =>
                    setAdForm((prev) => ({ ...prev, aNote: e.target.value }))
                  }
                />
              </label>

              <div className="admin-field">
                <span>Zdjęcie ogłoszenia</span>
                <div className="upload-dropzone">
                  <input
                    ref={adFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    id="ad-img-upload"
                    onChange={handleAdImageUpload}
                  />
                  <label htmlFor="ad-img-upload">
                    <strong>
                      {uploadingAdImg
                        ? "Wgrywanie zdjęcia..."
                        : "Wybierz zdjęcie do ogłoszenia"}
                    </strong>
                    <span>JPG, PNG, WEBP (do 8 MB)</span>
                  </label>
                </div>

                {adForm.aImg && (
                  <div className="upload-preview-grid">
                    <div className="upload-thumb">
                      <img src={getAdImageUrl(adForm.aImg)} alt="" />
                      <div className="upload-thumb__actions">
                        <button
                          type="button"
                          onClick={() =>
                            setAdForm((prev) => ({ ...prev, aImg: "" }))
                          }
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="admin-form-actions">
                <button
                  type="submit"
                  className="btn-luxury"
                  disabled={savingAd || uploadingAdImg}
                >
                  {savingAd
                    ? "Zapisywanie..."
                    : adForm.id
                    ? "Zapisz ogłoszenie"
                    : "Opublikuj ogłoszenie"}
                </button>
                <button
                  type="button"
                  className="btn-luxury btn-luxury--outline"
                  onClick={() => setAdForm(EMPTY_AD_FORM)}
                >
                  Wyczyść
                </button>
              </div>
            </form>

            <div className="admin-card">
              <div className="admin-card__head">
                <h2 className="serif-title">Aktywne ogłoszenia ({ads.length})</h2>
              </div>

              <div className="admin-items-list">
                {ads.length === 0 ? (
                  <p className="admin-empty-text">
                    Brak aktywnych ogłoszeń. Gdy dodasz ogłoszenie, pojawi się
                    automatycznie na stronie głównej.
                  </p>
                ) : (
                  ads.map((ad) => {
                    const imgUrl = getAdImageUrl(ad.aImg);
                    return (
                      <div
                        key={ad.id}
                        className={`admin-item-row ${
                          adForm.id === ad.id ? "is-selected" : ""
                        }`}
                      >
                        <div className="admin-item-row__thumb">
                          {imgUrl ? (
                            <img src={imgUrl} alt={ad.aTitle} />
                          ) : (
                            <span>Brak fot.</span>
                          )}
                        </div>
                        <div className="admin-item-row__info">
                          <strong>{ad.aTitle}</strong>
                          <small>{ad.aDesc.slice(0, 75)}…</small>
                        </div>
                        <div className="admin-item-row__btns">
                          <button
                            type="button"
                            className="admin-chip-btn"
                            onClick={() => setAdForm(ad)}
                          >
                            Edytuj
                          </button>
                          <button
                            type="button"
                            className="admin-chip-btn admin-chip-btn--danger"
                            onClick={() => handleDeleteAd(ad)}
                          >
                            Usuń
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SECURITY */}
        {activeTab === "security" && (
          <div className="admin-security-wrap">
            <form className="admin-card" onSubmit={handleChangeCredentials}>
              <div className="admin-card__head">
                <h2 className="serif-title">Zmiana loginu i hasła</h2>
              </div>
              <p className="admin-security-note">
                Hasło jest przechowywane na serwerze w postaci bezpiecznego
                skrótu kryptograficznego (bcrypt). Wszystkie operacje dodawania,
                edycji i usuwania produktów wymagają aktywnej sesji JWT.
              </p>

              <label className="admin-field">
                <span>Obecne hasło *</span>
                <input
                  type="password"
                  value={secForm.currentPassword}
                  onChange={(e) =>
                    setSecForm((p) => ({
                      ...p,
                      currentPassword: e.target.value,
                    }))
                  }
                  required
                />
              </label>

              <label className="admin-field">
                <span>Login administratora *</span>
                <input
                  type="text"
                  value={secForm.newUsername}
                  onChange={(e) =>
                    setSecForm((p) => ({ ...p, newUsername: e.target.value }))
                  }
                  required
                />
              </label>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Nowe hasło (min. 8 znaków)</span>
                  <input
                    type="password"
                    placeholder="Pozostaw puste, jeśli bez zmian"
                    value={secForm.newPassword}
                    onChange={(e) =>
                      setSecForm((p) => ({ ...p, newPassword: e.target.value }))
                    }
                  />
                </label>

                <label className="admin-field">
                  <span>Powtórz nowe hasło</span>
                  <input
                    type="password"
                    placeholder="Powtórz nowe hasło"
                    value={secForm.confirmPassword}
                    onChange={(e) =>
                      setSecForm((p) => ({
                        ...p,
                        confirmPassword: e.target.value,
                      }))
                    }
                  />
                </label>
              </div>

              <div className="admin-form-actions">
                <button
                  type="submit"
                  className="btn-luxury"
                  disabled={savingSecurity}
                >
                  {savingSecurity ? "Zapisywanie..." : "Zaktualizuj dane dostępu"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;

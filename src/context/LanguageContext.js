import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from "../i18n/translations";

const LANG_STORAGE_KEY = "zefirka_lang";

function detectInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && TRANSLATIONS[saved]) return saved;
  } catch {
    // ignore storage errors
  }

  if (typeof navigator !== "undefined") {
    const browserLang = (navigator.language || "").toLowerCase();
    if (browserLang.startsWith("uk") || browserLang.startsWith("ua")) return "uk";
    if (browserLang.startsWith("en")) return "en";
  }
  return "pl";
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(detectInitialLanguage);

  const setLang = useCallback((nextLang) => {
    if (!TRANSLATIONS[nextLang]) return;
    setLangState(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const meta =
      SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
    document.documentElement.lang = meta.htmlLang;
  }, [lang]);

  const t = useMemo(() => TRANSLATIONS[lang] || TRANSLATIONS.pl, [lang]);

  const translateCategory = useCallback(
    (categoryName) => {
      if (!categoryName) return "";
      if (categoryName === "Wszystkie") return t.categories.all;
      return t.categories.names[categoryName] || categoryName;
    },
    [t]
  );

  const translateSubcategory = useCallback(
    (subName) => {
      if (!subName) return "";
      if (subName === "Wszystkie") return t.categories.all;
      return t.categories.subcategories[subName] || subName;
    },
    [t]
  );

  const formatLocalizedPrice = useCallback(
    (price) => {
      if (!price) return t.products.customQuote;
      const str = String(price).trim();
      if (
        !str ||
        str.toLowerCase() === "brak ceny" ||
        str.toLowerCase() === "wycena indywidualna"
      ) {
        return t.products.customQuote;
      }
      if (/^\d+([.,]\d+)?$/.test(str)) {
        return `${str} zł`;
      }
      return str;
    },
    [t]
  );

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      languages: SUPPORTED_LANGUAGES,
      translateCategory,
      translateSubcategory,
      formatLocalizedPrice,
    }),
    [lang, setLang, t, translateCategory, translateSubcategory, formatLocalizedPrice]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}

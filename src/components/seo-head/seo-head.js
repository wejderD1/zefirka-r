import { useEffect } from "react";
import { useLanguage } from "../../context/LanguageContext";

function upsertMeta(attrName, attrValue, content) {
  if (content === undefined || content === null) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", String(content));
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function SeoHead({
  title,
  description,
  keywords,
  image,
  type = "website",
  noIndex = false,
  jsonLd = null,
}) {
  const { lang, languages } = useLanguage();

  useEffect(() => {
    const langMeta = languages.find((l) => l.code === lang) || languages[0];
    const currentUrl =
      typeof window !== "undefined" ? window.location.href : "";
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const publicBase = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
    const resolvedImage = image || `${origin}${publicBase}/icons/icon-512.png`;

    if (title) document.title = title;
    document.documentElement.lang = langMeta.htmlLang;

    upsertMeta("name", "description", description || "");
    if (keywords) {
      upsertMeta("name", "keywords", keywords);
    }
    upsertMeta(
      "name",
      "robots",
      noIndex ? "noindex, nofollow" : "index, follow"
    );

    // Open Graph
    upsertMeta("property", "og:title", title || "Zefirka");
    upsertMeta("property", "og:description", description || "");
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", currentUrl);
    upsertMeta("property", "og:image", resolvedImage);
    upsertMeta("property", "og:locale", langMeta.ogLocale);
    upsertMeta("property", "og:site_name", "Zefirka");

    // Twitter Cards
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", title || "Zefirka");
    upsertMeta("name", "twitter:description", description || "");
    upsertMeta("name", "twitter:image", resolvedImage);

    // Canonical URL
    if (currentUrl) {
      upsertLink("canonical", currentUrl.split("#")[0]);
    }

    // Structured data JSON-LD
    const scriptId = "zefirka-json-ld";
    const existingScript = document.getElementById(scriptId);
    if (jsonLd) {
      const script = existingScript || document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, keywords, image, type, noIndex, jsonLd, lang, languages]);

  return null;
}

export default SeoHead;

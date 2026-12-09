# Zefirka — Homemade Artisan Confectionery Web App & PWA

> **[English](#-english)** · **[Polski](#-polski)**

---

## 🇬🇧 English

**Zefirka** (*"Desery z miłością od Valentyny"*) is a full-stack web application and installable Progressive Web App (PWA) built for a boutique homemade confectionery in Radomsko, Poland. It combines a refined quiet-luxury editorial storefront with a modern filterable dessert gallery, trilingual localization (**PL / UA / EN**), dynamic per-page SEO, and a JWT-protected Admin Panel for managing products, multi-image galleries, and seasonal announcements.

### Live Recruiter Preview (GitHub Pages Demo Mode)

- **Live Website:** [https://wejderd1.github.io/zefirka-r/](https://wejderd1.github.io/zefirka-r/)
- **Interactive Admin Panel:** [https://wejderd1.github.io/zefirka-r/#/admin](https://wejderd1.github.io/zefirka-r/#/admin)
- **Recruiter Demo Credentials:**
  - **Login:** `demo`
  - **Password:** `Recruiter2026!`

> **About Demo Mode:** GitHub Pages hosts static files only, so the live preview automatically activates a client-side `localStorage` sandbox with a **curated 14-item sample catalog** (trimmed from the full 95-product production catalog). Recruiters can freely test logging in, creating/editing/deleting products, uploading images from their device, managing home page announcements, and resetting the demo state at any time. Running the repository locally uses the full Express.js backend with real JWT/bcrypt authentication and Multer file uploads.

### Key Features

- **Editorial Quiet-Luxury UI:** Warm ivory, champagne gold, and deep espresso palette (`Cormorant Garamond` + `Plus Jakarta Sans`), responsive layout, mobile drawer navigation, and preserved brand identity (`V` monogram logo).
- **Modern Product Gallery & Organized Taxonomy:** Reorganized into **4 main categories** (*Cakes, Mousse Desserts, Mochi, Petite Sweets*) and **12 subcategories**, featuring live search, photo-only filter, sorting, Quick-View Lightbox modal, fullscreen zoom on product detail pages, and branded tasting cards for items awaiting photography.
- **Secured Admin Panel (`/admin`):**
  - Server-side authentication using **bcrypt** password hashing, signed **JWT** tokens, and login brute-force rate limiting.
  - All write endpoints (`POST`, `PATCH`, `DELETE`, file uploads) protected by Express middleware (`401 Unauthorized` without valid Bearer token).
  - Multi-image upload (`multer` v2) with cover selection, live preview, product CRUD, seasonal announcements CRUD, and in-app credential/password rotation.
- **Multilingual Support (`PL` / `UA` / `EN`):** Instant language switching in header & mobile drawer with `localStorage` persistence and browser language detection.
- **Dynamic Per-Page SEO:** Route- and language-aware `<title>`, meta descriptions, keywords, canonical URLs, Open Graph & Twitter Cards, `robots.txt`, `sitemap.xml`, and `schema.org` JSON-LD (`Bakery` & `Product`).
- **Installable Mobile App (PWA — Android & iPhone):** Custom app icons, Web App Manifest, Service Worker, native Android `beforeinstallprompt` install button, and dedicated 2-step iOS Safari *Add to Home Screen* guide.

### Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Redux + Redux Thunk, React Router v5, SCSS (CSS Custom Properties), FontAwesome, React Toastify |
| **Backend** | Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `multer` v2, Nodemailer, atomic JSON file storage |
| **PWA & SEO** | Web App Manifest, custom Service Worker, `schema.org` JSON-LD, Open Graph, dynamic `<SeoHead />` |
| **CI/CD** | GitHub Actions automated deployment to GitHub Pages (`.github/workflows/deploy-pages.yml`) |

### Local Installation & Setup (Full-Stack Mode)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/wejderD1/zefirka-r.git
   cd zefirka-r
   ```
2. **Install frontend & backend dependencies:**
   ```bash
   npm install --legacy-peer-deps
   cd server
   npm install
   ```
3. **Configure server environment variables:**
   Copy `server/.env.example` to `server/.env` and set your own `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `JWT_SECRET`.
4. **Run both backend (`:5000`) and frontend (`:3000`):**
   ```bash
   # inside ./server
   npm start
   ```

---

## 🇵🇱 Polski

**Zefirka** (*„Desery z miłością od Valentyny”*) to aplikacja webowa (full-stack) oraz instalowalna aplikacja mobilna **PWA** stworzona dla domowej marki słodyczy handmade w Radomsku. Łączy elegancki design w stylu *quiet luxury* z nowoczesną galerią produktów, obsługą trzech języków (**PL / UA / EN**), dynamicznym SEO dla każdej podstrony oraz zabezpieczonym panelem administratora do zarządzania ofertą, zdjęciami i ogłoszeniami.

### Podgląd na żywo dla rekruterów (GitHub Pages — Tryb Demo)

- **Strona podglądowa:** [https://wejderd1.github.io/zefirka-r/](https://wejderd1.github.io/zefirka-r/)
- **Interaktywny panel administratora:** [https://wejderd1.github.io/zefirka-r/#/admin](https://wejderd1.github.io/zefirka-r/#/admin)
- **Dane logowania (Demo):**
  - **Login:** `demo`
  - **Hasło:** `Recruiter2026!`

> **Jak działa tryb Demo?** GitHub Pages obsługuje wyłącznie statyczny frontend, dlatego na podglądzie automatycznie uruchamia się warstwa demonstracyjna oparta o `localStorage` z **wyselekcjonowaną, okrojoną listą 14 produktów** (zamiast pełnego katalogu 95 pozycji). Rekruter może zalogować się do panelu `/admin`, dodać/edytować/usunąć produkty, wgrać własne zdjęcie z dysku, zarządzać ogłoszeniami na stronie głównej i w każdej chwili zresetować dane demo. Po uruchomieniu lokalnym aplikacja korzysta z pełnego serwera Express.js z autoryzacją JWT/bcrypt i zapisem plików na serwerze.

### Główne funkcjonalności

- **Nowoczesny design editorial:** Paleta ciepłego kremu, szampańskiego złota i głębokiego espresso (`Cormorant Garamond` + `Plus Jakarta Sans`), pełna responsywność i zachowana identyfikacja marki (logo z monogramem `V` ze złotą wróżką).
- **Uporządkowana galeria produktów:** Katalog podzielony na **4 kategorie główne** (*Torty, Desery musowe, Mochi, Małe słodkości*) i **12 podkategorii**, wyszukiwarka smaków, filtr „Tylko ze zdjęciami”, sortowanie, szybki podgląd (**Lightbox**) oraz dedykowana karta produktu z powiększaniem zdjęć.
- **Zabezpieczony panel administratora (`/admin`):**
  - Logowanie po stronie serwera z hashowaniem haseł (`bcryptjs`), tokenami **JWT** i ochroną przed atakami brute-force.
  - Wszystkie operacje zapisu, edycji, usuwania i wgrywania zdjęć chronione middleware autoryzacji.
  - Wielokrotny upload zdjęć (`multer` v2) z wyborem okładki, pełny CRUD produktów i ogłoszeń oraz zakładka zmiany loginu i hasła.
- **Wielojęzyczność (`PL` / `UA` / `EN`):** Natychmiastowa zmiana języka przyciskami w nagłówku i menu mobilnym.
- **SEO dla każdej podstrony:** Dynamiczne `<title>`, `meta description`, słowa kluczowe (`keywords`), Open Graph, `robots.txt`, `sitemap.xml` oraz dane strukturalne `schema.org` (JSON-LD).
- **Aplikacja mobilna na telefon (PWA — Android i iPhone):** Ikony aplikacji, `manifest.json`, Service Worker oraz inteligentny baner proponujący instalację na Androidzie (natywny przycisk) i iPhonie (instrukcja dla Safari).

### Uruchomienie lokalne (pełny tryb z serwerem Express)

1. **Sklonuj repozytorium:**
   ```bash
   git clone https://github.com/wejderD1/zefirka-r.git
   cd zefirka-r
   ```
2. **Zainstaluj zależności frontendu i backendu:**
   ```bash
   npm install --legacy-peer-deps
   cd server
   npm install
   ```
3. **Skonfiguruj plik środowiskowy serwera:**
   Skopiuj `server/.env.example` do `server/.env` i ustaw własne dane `ADMIN_USERNAME`, `ADMIN_PASSWORD` oraz `JWT_SECRET`.
4. **Uruchom równocześnie backend (`:5000`) i frontend (`:3000`):**
   ```bash
   # wewnątrz katalogu ./server
   npm start
   ```

import { useLanguage } from "../../context/LanguageContext";
import { usePwa } from "../../context/PwaContext";
import logoImg from "../../assets/images/logo_v_2.webp";
import "./pwa-install-banner.scss";

function PwaInstallBanner() {
  const { t } = useLanguage();
  const {
    isIos,
    isStandalone,
    canNativePrompt,
    bannerOpen,
    manualMode,
    dismissBanner,
    triggerInstall,
  } = usePwa();

  if (isStandalone || !bannerOpen) return null;

  return (
    <aside
      className="pwa-banner"
      role="dialog"
      aria-label={t.pwa.title}
    >
      <div className="pwa-banner__card">
        <button
          type="button"
          className="pwa-banner__close"
          onClick={dismissBanner}
          aria-label="Close"
        >
          ×
        </button>

        <div className="pwa-banner__top">
          <div className="pwa-banner__icon">
            <img src={logoImg} alt="Zefirka" />
          </div>
          <div className="pwa-banner__copy">
            <span className="pwa-banner__badge">{t.pwa.badge}</span>
            <h3 className="serif-title pwa-banner__title">{t.pwa.title}</h3>
            <p className="pwa-banner__sub">
              {isIos ? t.pwa.subtitleIos : t.pwa.subtitleAndroid}
            </p>
          </div>
        </div>

        {isIos ? (
          <div className="pwa-banner__ios-steps">
            <div className="pwa-banner__step">
              <span className="pwa-banner__step-ico" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 16V4M12 4L7.5 8.5M12 4L16.5 8.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5 13V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V13" strokeLinecap="round" />
                </svg>
              </span>
              <span>{t.pwa.iosStep1}</span>
            </div>
            <div className="pwa-banner__step">
              <span className="pwa-banner__step-ico" aria-hidden="true">+</span>
              <span>{t.pwa.iosStep2}</span>
            </div>
            <button
              type="button"
              className="btn-luxury btn-luxury--gold pwa-banner__btn"
              onClick={dismissBanner}
            >
              {t.pwa.done}
            </button>
          </div>
        ) : (
          <div className="pwa-banner__actions">
            {canNativePrompt ? (
              <button
                type="button"
                className="btn-luxury btn-luxury--gold pwa-banner__btn"
                onClick={triggerInstall}
              >
                {t.pwa.installBtn}
              </button>
            ) : (
              <div className="pwa-banner__manual">
                <p>{t.pwa.manualHint}</p>
                {!manualMode && (
                  <button
                    type="button"
                    className="btn-luxury btn-luxury--gold pwa-banner__btn"
                    onClick={dismissBanner}
                  >
                    {t.pwa.done}
                  </button>
                )}
              </div>
            )}
            <button
              type="button"
              className="pwa-banner__later"
              onClick={dismissBanner}
            >
              {t.pwa.later}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

export default PwaInstallBanner;

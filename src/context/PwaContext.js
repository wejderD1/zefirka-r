import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "react-toastify";
import { useLanguage } from "./LanguageContext";

const DISMISS_KEY = "zefirka_pwa_dismissed_at";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function detectEnvironment() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return { isIos: false, isAndroid: false, isMobile: false, isStandalone: false };
  }
  const ua = navigator.userAgent || "";
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isMobile =
    isIos ||
    isAndroid ||
    /Mobi|Mobile|Tablet/i.test(ua) ||
    window.innerWidth <= 900;
  const isStandalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  return { isIos, isAndroid, isMobile, isStandalone };
}

function wasRecentlyDismissed() {
  try {
    const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return ts > 0 && Date.now() - ts < DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

const PwaContext = createContext(null);

export function PwaProvider({ children }) {
  const { t } = useLanguage();
  const [env, setEnv] = useState(detectEnvironment);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [manualMode, setManualMode] = useState(false);

  useEffect(() => {
    const updateEnv = () => setEnv(detectEnvironment());
    window.addEventListener("resize", updateEnv);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!wasRecentlyDismissed()) {
        setBannerOpen(true);
      }
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setBannerOpen(false);
      setEnv((prev) => ({ ...prev, isStandalone: true }));
      toast.success(t.pwa.installedToast);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("resize", updateEnv);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [t.pwa.installedToast]);

  // Automatically suggest installing on mobile devices (Android & iPhone)
  useEffect(() => {
    if (env.isStandalone || !env.isMobile || wasRecentlyDismissed()) return;
    const timer = setTimeout(() => {
      setBannerOpen(true);
    }, 2200);
    return () => clearTimeout(timer);
  }, [env.isStandalone, env.isMobile]);

  const dismissBanner = useCallback(() => {
    setBannerOpen(false);
    setManualMode(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice.catch(() => null);
      if (choice?.outcome === "accepted") {
        setDeferredPrompt(null);
        setBannerOpen(false);
      }
      return;
    }
    setManualMode(true);
    setBannerOpen(true);
  }, [deferredPrompt]);

  const value = useMemo(
    () => ({
      ...env,
      canNativePrompt: Boolean(deferredPrompt),
      bannerOpen,
      manualMode,
      dismissBanner,
      triggerInstall,
      openInstallGuide: () => {
        setManualMode(!deferredPrompt);
        setBannerOpen(true);
      },
    }),
    [env, deferredPrompt, bannerOpen, manualMode, dismissBanner, triggerInstall]
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}

export function usePwa() {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error("usePwa must be used within PwaProvider");
  }
  return ctx;
}

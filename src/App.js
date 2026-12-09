import { useEffect } from "react";
import {
  BrowserRouter,
  HashRouter,
  Route,
  Switch,
  Redirect,
  useLocation,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";

import "./App.scss";
import { IS_DEMO_MODE } from "./config/api";
import { LanguageProvider } from "./context/LanguageContext";
import { PwaProvider } from "./context/PwaContext";
import Footer from "./components/footer/footer";
import HeaderApp from "./components/header-app/header-app";
import PwaInstallBanner from "./components/pwa-install-banner/pwa-install-banner";

import {
  Page404,
  HomeView,
  ContactsView,
  ProductsView,
  AdminPanel,
  ProductDetails,
} from "./pages";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

const Router = IS_DEMO_MODE ? HashRouter : BrowserRouter;

function App() {
  return (
    <LanguageProvider>
      <PwaProvider>
        <Router>
          <ScrollToTop />
          <div className="app">
            <HeaderApp />
            <main className="app__main">
              <Switch>
                <Route exact path="/">
                  <HomeView />
                </Route>
                <Route path="/produkty">
                  <ProductsView />
                </Route>
                <Route path="/galeria">
                  <Redirect to="/produkty" />
                </Route>
                <Route path="/kontakt">
                  <ContactsView />
                </Route>
                <Route path="/admin">
                  <AdminPanel />
                </Route>
                <Route path="/details/:id">
                  <ProductDetails />
                </Route>
                <Route component={Page404} />
              </Switch>
            </main>
            <Footer />
            <PwaInstallBanner />
            <ToastContainer
              position="bottom-right"
              autoClose={3200}
              hideProgressBar
              newestOnTop
              closeOnClick
              pauseOnHover
              theme="light"
            />
          </div>
        </Router>
      </PwaProvider>
    </LanguageProvider>
  );
}

export default App;

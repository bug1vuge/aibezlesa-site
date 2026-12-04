import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { ShopProvider } from "./components/Shop";
import Home from "./home/Home";

// страницы, кроме главной, загружаются по требованию
const CatalogRedirect = lazy(() => import("./pages/Pages").then(m => ({ default: m.CatalogRedirect })));
const GuidePage = lazy(() => import("./pages/Pages").then(m => ({ default: m.GuidePage })));
const OrderPage = lazy(() => import("./pages/Pages").then(m => ({ default: m.OrderPage })));
const NotFound = lazy(() => import("./pages/Pages").then(m => ({ default: m.NotFound })));
const OfferPage = lazy(() => import("./pages/Legal").then(m => ({ default: m.OfferPage })));
const PrivacyPage = lazy(() => import("./pages/Legal").then(m => ({ default: m.PrivacyPage })));
import { SmoothScroll } from "./lib/motion";
import { NavigationProvider } from "./lib/navigation";

/** Смена страницы: заголовок (прокрутку к месту и пересчёт сцен делает NavigationProvider) */
function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === "/") document.title = "ИИ без тёмного леса — гайды по нейросетям";
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <SmoothScroll>
        <NavigationProvider>
        <ShopProvider>
          <a className="skip" href="#main">Перейти к содержанию</a>
          <RouteEffects />
          <Header />
          <Suspense fallback={<main id="main" className="page-loading" data-theme="light" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog/" element={<CatalogRedirect />} />
            <Route path="/guides/:id/" element={<GuidePage />} />
            <Route path="/order/" element={<OrderPage />} />
            <Route path="/offer/" element={<OfferPage />} />
            <Route path="/privacy/" element={<PrivacyPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          <Footer />
        </ShopProvider>
        </NavigationProvider>
      </SmoothScroll>
    </BrowserRouter>
  );
}

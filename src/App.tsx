import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { ShopProvider } from "./components/Shop";
import Home from "./home/Home";

// страницы, кроме главной, загружаются по требованию
const CatalogPage = lazy(() => import("./pages/Pages").then(m => ({ default: m.CatalogPage })));
const GuidePage = lazy(() => import("./pages/Pages").then(m => ({ default: m.GuidePage })));
const OrderPage = lazy(() => import("./pages/Pages").then(m => ({ default: m.OrderPage })));
const NotFound = lazy(() => import("./pages/Pages").then(m => ({ default: m.NotFound })));
const OfferPage = lazy(() => import("./pages/Legal").then(m => ({ default: m.OfferPage })));
const PrivacyPage = lazy(() => import("./pages/Legal").then(m => ({ default: m.PrivacyPage })));
import { ScrollTrigger, SmoothScroll, useScroll } from "./lib/motion";

/** Смена страницы: наверх (кроме ссылок на раздел главной) и пересчёт сцен */
function RouteEffects() {
  const { pathname, hash } = useLocation();
  const { to } = useScroll();
  useEffect(() => {
    if (!hash) to(0, { immediate: true });
    if (pathname === "/") document.title = "ИИ без тёмного леса — гайды по нейросетям";
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <SmoothScroll>
        <ShopProvider>
          <a className="skip" href="#main">Перейти к содержанию</a>
          <RouteEffects />
          <Header />
          <Suspense fallback={<main id="main" className="page-loading" data-theme="light" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog/" element={<CatalogPage />} />
            <Route path="/guides/:id/" element={<GuidePage />} />
            <Route path="/order/" element={<OrderPage />} />
            <Route path="/offer/" element={<OfferPage />} />
            <Route path="/privacy/" element={<PrivacyPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          <Footer />
        </ShopProvider>
      </SmoothScroll>
    </BrowserRouter>
  );
}

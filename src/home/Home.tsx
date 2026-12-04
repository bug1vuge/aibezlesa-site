import { useEffect } from "react";
import { useLocation } from "react-router";
import { useScroll } from "../lib/motion";
import { Hero } from "./Hero";
import { Chaos } from "./Chaos";
import { Bundles, CatalogSection, Faq, Finale, Inside, Steps, Updates } from "./Sections";
import "./home.css";

export default function Home() {
  const { hash } = useLocation();
  const { to } = useScroll();
  // переход по ссылке вида /#faq — после того как сцены рассчитали свою высоту
  useEffect(() => {
    if (!hash) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (el) to(el, { offset: -72 });
    }, 350);
    return () => clearTimeout(t);
  }, [hash, to]);

  return (
    <main id="main">
      <Hero />
      <Chaos />
      <Inside />
      <CatalogSection />
      <Bundles />
      <Updates />
      <Steps />
      <Faq />
      <Finale />
    </main>
  );
}

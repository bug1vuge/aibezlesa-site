import { useEffect } from "react";
import { Hero } from "./Hero";
import { Professions } from "./Professions";
import { Chaos } from "./Chaos";
import { Bundles, CatalogSection, Faq, Finale, Inside, Steps, Updates } from "./Sections";
import "./home.css";

export default function Home() {
  // фон за страницей (виден при «перетяге» у верха) на главной тёмный, как первый экран
  useEffect(() => {
    document.documentElement.classList.add("is-home");
    return () => document.documentElement.classList.remove("is-home");
  }, []);
  return (
    <main id="main">
      <Hero />
      <Chaos />
      <Inside />
      <Professions />
      <CatalogSection />
      <Bundles />
      <Updates />
      <Steps />
      <Faq />
      <Finale />
    </main>
  );
}

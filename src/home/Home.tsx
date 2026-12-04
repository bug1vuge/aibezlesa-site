import { Hero } from "./Hero";
import { Professions } from "./Professions";
import { Chaos } from "./Chaos";
import { Bundles, CatalogSection, Faq, Finale, Inside, Steps, Updates } from "./Sections";
import "./home.css";

export default function Home() {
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

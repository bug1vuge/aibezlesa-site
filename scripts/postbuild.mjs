// GitHub Pages отдаёт только реальные файлы. Копируем index.html в папку каждого адреса сайта,
// чтобы прямые ссылки (и возврат из ЮKassa на /order/) открывались с кодом 200, а не 404.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dist = "dist";
const guides = JSON.parse(readFileSync("src/data/guides.generated.json", "utf8")).map(g => g.id);
const routes = ["catalog", "order", "offer", "privacy", ...guides.map(id => `guides/${id}`)];
for (const r of routes) {
  mkdirSync(join(dist, r), { recursive: true });
  copyFileSync(join(dist, "index.html"), join(dist, r, "index.html"));
}
copyFileSync(join(dist, "index.html"), join(dist, "404.html"));
console.log(`postbuild: ${routes.length} адресов + 404.html`);

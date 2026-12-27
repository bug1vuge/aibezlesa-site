/** Реквизиты продавца — показываются в подвале, оферте и при оплате (требование ЮKassa). */
export const SELLER = {
  name: "Малютин Максим",
  status: "самозанятый (плательщик налога на профессиональный доход)",
  inn: "701760448883",
  email: import.meta.env.VITE_SELLER_EMAIL || "",
};

export const OFFER_DATE = "6 декабря 2026";
export const PRIVACY_DATE = "27 декабря 2026";

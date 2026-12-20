export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatRub(num) {
  const n = Number(num);
  if (!Number.isFinite(n) || n <= 0) return "Бесплатно";
  return `${Math.round(n).toLocaleString("ru-RU")}\u00A0₽`;
}

export function formatFromRub(num) {
  const n = Number(num);
  if (!Number.isFinite(n) || n <= 0) return "Бесплатно";
  return `от ${Math.round(n).toLocaleString("ru-RU")}\u00A0₽`;
}

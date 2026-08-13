export function isArabicLanguage(language) {
  return String(language || "")
    .toLowerCase()
    .startsWith("ar");
}

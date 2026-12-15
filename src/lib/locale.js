const { pathname, search, hash } = window.location;
export const locale = pathname.match(/^\/(en|ar)(?:\/|$)/)?.[1] || "en";
if (!/^\/(en|ar)(?:\/|$)/.test(pathname)) {
  window.history.replaceState(window.history.state, "", "/en" + (pathname === "/" ? "" : pathname) + search + hash);
}
export const direction = locale === "ar" ? "rtl" : "ltr";
document.documentElement.lang = locale;
document.documentElement.dir = direction;

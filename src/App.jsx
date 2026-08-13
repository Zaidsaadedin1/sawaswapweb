import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { createTheme, MantineProvider } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { useTranslation } from "react-i18next";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AdminRoute from "./components/AdminRoute";
import Home from "./pages/Home";
import About from "./pages/About";
import Support from "./pages/Support";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Verified from "./pages/Verified";
import DeleteAccount from "./pages/DeleteAccount";
import HowItWorks from "./pages/HowItWorks";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";
import Items from "./pages/Items";
import ItemDownload from "./pages/ItemDownload";
import InstallApp from "./pages/InstallApp";
import { isArabicLanguage } from "./lib/isArabicLanguage";

const theme = createTheme({
  primaryColor: "green",
  defaultRadius: "xl",
  fontFamily:
    '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  headings: {
    fontFamily:
      '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontWeight: "800",
  },
  colors: {
    green: [
      "#ebfff2",
      "#d0fce0",
      "#a0f5bf",
      "#6bed9d",
      "#3ce37f",
      "#1fd86c",
      "#10c763",
      "#06a24f",
      "#028040",
      "#006633",
    ],
  },
  shadows: {
    md: "0 18px 45px rgba(4, 16, 34, 0.12)",
    xl: "0 36px 90px rgba(4, 16, 34, 0.18)",
  },
});

export default function App() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const [colorScheme, setColorScheme] = useLocalStorage({
    key: "sawaswap-color-scheme",
    defaultValue: "light",
  });

  const isArabic = isArabicLanguage(i18n.resolvedLanguage || i18n.language);
  const isAdminRoute = location.pathname.startsWith("/admin");
  useEffect(() => {
    document.documentElement.dataset.theme = colorScheme;
  }, [colorScheme]);

  return (
    <MantineProvider theme={theme} forceColorScheme={colorScheme}>
      <div
        dir={isArabic ? "rtl" : "ltr"}
        className={isAdminRoute ? "app adminApp" : "app publicApp"}
      >
        {!isAdminRoute ? (
          <Navbar
            colorScheme={colorScheme}
            onToggleColorScheme={() =>
              setColorScheme((current) => (current === "dark" ? "light" : "dark"))
            }
          />
        ) : null}

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/install" element={<InstallApp />} />
          <Route path="/items" element={<Items />} />
          <Route path="/items/:itemId" element={<ItemDownload />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/about" element={<About />} />
          <Route path="/support" element={<Support />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/delete-account" element={<DeleteAccount />} />
          <Route path="/auth/verified" element={<Verified />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<AdminRoute />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>

        {!isAdminRoute ? <Footer /> : null}
        <Analytics />
      </div>
    </MantineProvider>
  );
}

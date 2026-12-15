import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { Box, createTheme, MantineProvider } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import Navbar, { LanguageSwitch } from "./components/Navbar";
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

const theme = createTheme({
  primaryColor: "teal", primaryShade: { light: 8, dark: 5 }, defaultRadius: "md",
  fontFamily: 'system-ui, "Geeza Pro", Tahoma, sans-serif',
  headings: { fontFamily: 'system-ui, "Geeza Pro", Tahoma, sans-serif', fontWeight: "750" },
  components: { Button: { defaultProps: { radius: "md" } }, Paper: { defaultProps: { radius: "lg" } } },
});

export default function App() {
  const location = useLocation();
  const [colorScheme, setColorScheme] = useLocalStorage({
    key: "sawaswap-color-scheme",
    defaultValue: "light",
  });

  const isAdminRoute = location.pathname.startsWith("/admin");
  useEffect(() => {
    document.documentElement.dataset.theme = colorScheme;
  }, [colorScheme]);

  return (
    <MantineProvider theme={theme} forceColorScheme={colorScheme}>
      <Box bg={colorScheme === "dark" ? "dark.8" : "#f8f7f2"} mih="100vh">
        {!isAdminRoute ? (
          <Navbar
            colorScheme={colorScheme}
            onToggleColorScheme={() =>
              setColorScheme((current) => (current === "dark" ? "light" : "dark"))
            }
          />
        ) : null}

        {isAdminRoute && <Box component="nav" ta="end" p="sm"><LanguageSwitch/></Box>}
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
      </Box>
    </MantineProvider>
  );
}

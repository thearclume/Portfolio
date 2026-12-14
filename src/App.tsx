import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { GitHubProvider } from "./context/GitHubContext";
import { AuthProvider } from "./context/AuthContext";
import { ContentProvider } from "./context/ContentContext";
import { StudioOSProvider } from "./context/StudioOSContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { FootprintPage } from "./pages/FootprintPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { InterestsPage } from "./pages/InterestsPage";
import { JourneyPage } from "./pages/JourneyPage";
import { WritingPage } from "./pages/WritingPage";
import { MessagesPage } from "./pages/MessagesPage";
import { ContactPage } from "./pages/ContactPage";
import { AdminPage } from "./pages/AdminPage";

function PortfolioRoutes() {
  const location = useLocation();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/footprint" element={<FootprintPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/interests" element={<InterestsPage />} />
          <Route path="/journey" element={<JourneyPage />} />
          <Route path="/writing" element={<WritingPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}

function AppRouter() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminPage />} />
      <Route path="*" element={<PortfolioRoutes />} />
    </Routes>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <ContentProvider>
            <StudioOSProvider>
              <GitHubProvider>
                <HashRouter>
                  <AppRouter />
                </HashRouter>
              </GitHubProvider>
            </StudioOSProvider>
          </ContentProvider>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

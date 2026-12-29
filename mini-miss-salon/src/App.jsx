import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { HelmetProvider } from 'react-helmet-async';
import AuthProvider from './context/AuthContext';
import SalonDataProvider from './context/SalonDataContext';
import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Book from './pages/Book';
import Partners from './pages/Partners';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />
        <Route path="/book" element={<Book />} />
        <Route path="/partners" element={<Partners />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <SalonDataProvider>
            <Router>
              <RootLayout>
                <AnimatedRoutes />
              </RootLayout>
            </Router>
          </SalonDataProvider>
        </AuthProvider>
      </MotionConfig>
    </HelmetProvider>
  );
}

export default App;

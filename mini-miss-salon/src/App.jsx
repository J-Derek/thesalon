import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { HelmetProvider } from 'react-helmet-async';
import AuthProvider from './context/AuthContext';
import SalonDataProvider from './context/SalonDataContext';
import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';

// Only the homepage ships up front; every other page downloads when it is opened.
const Services = lazy(() => import('./pages/Services'));
const About = lazy(() => import('./pages/About'));
const Book = lazy(() => import('./pages/Book'));
const Partners = lazy(() => import('./pages/Partners'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

const page = (element) => (
  <Suspense fallback={<div className="min-h-screen" role="status" aria-label="Loading page" />}>
    {element}
  </Suspense>
);

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={page(<Services />)} />
        <Route path="/about" element={page(<About />)} />
        <Route path="/book" element={page(<Book />)} />
        <Route path="/partners" element={page(<Partners />)} />
        <Route path="/admin" element={page(<Admin />)} />
        <Route path="*" element={page(<NotFound />)} />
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

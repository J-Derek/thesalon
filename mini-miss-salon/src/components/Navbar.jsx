import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Crown } from 'lucide-react';
import { cn } from '../lib/utils';
import { useSalonData } from '../context/salonDataContext';

const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'Services', path: '/services' },
  { name: 'About', path: '/about' },
  { name: 'Partners', path: '/partners' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { config } = useSalonData();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <>
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'nav-blur border-b border-border/80 py-3 shadow-sm' : 'bg-bg/85 backdrop-blur-sm py-4',
      )}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-6 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <span className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Crown className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-heading text-xl sm:text-2xl font-bold text-text tracking-tight">
            {config.shortName}
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                cn(
                  'relative font-body text-sm font-semibold text-text/80 hover:text-primary transition-colors py-1.5',
                  isActive && 'text-primary',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {link.name}
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/book" className="btn-primary !py-2.5 !px-5 sm:!px-6 !text-sm">
            Book Now
          </Link>

          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={isOpen}
            className="md:hidden w-11 h-11 rounded-full flex items-center justify-center text-text hover:bg-bg-tint hover:text-primary transition-colors cursor-pointer"
            onClick={() => setIsOpen(true)}
          >
            <Menu className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>

      {/* Outside the header: its blur would trap position: fixed children. */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-ink-surface/45 z-40 md:hidden backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="fixed bottom-0 left-0 right-0 z-50 md:hidden rounded-t-[2rem] bg-surface shadow-2xl px-6 pt-4 pb-8 border-t border-border"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="font-heading text-lg font-bold text-text">{config.shortName}</span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-10 h-10 rounded-full bg-bg flex items-center justify-center text-text hover:text-primary cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile navigation links" className="flex flex-col gap-1.5">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'py-3.5 px-4 rounded-2xl text-lg font-heading font-bold transition-colors',
                        isActive ? 'bg-bg-tint text-primary' : 'text-text hover:bg-bg',
                      )
                    }
                  >
                    {link.name}
                  </NavLink>
                ))}
              </nav>

              <button
                type="button"
                className="btn-primary w-full mt-6 py-4 text-base"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/book');
                }}
              >
                <Crown className="w-5 h-5" aria-hidden="true" />
                Book an Appointment
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;

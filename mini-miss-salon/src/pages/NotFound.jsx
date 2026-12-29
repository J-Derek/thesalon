import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Crown, ArrowLeft, Calendar } from 'lucide-react';
import SEO from '../components/SEO';

const NotFound = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="min-h-[80vh] pt-32 pb-20 bg-bg flex items-center justify-center px-5"
  >
    <SEO
      title="Page Not Found"
      description="This page could not be found at Minnie Miss Spa & Salon."
      path="/404"
      noIndex
    />
    <div className="max-w-lg w-full card-editorial p-10 text-center">
      <div className="w-16 h-16 rounded-full bg-primary-soft text-primary flex items-center justify-center mx-auto mb-6">
        <Crown className="w-8 h-8" aria-hidden="true" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-2">Error 404</p>
      <h1 className="text-3xl sm:text-4xl font-heading font-bold text-text mb-4">
        This royal room doesn&apos;t exist yet
      </h1>
      <p className="text-muted text-base leading-relaxed mb-8">
        The link you followed may have moved or been mistyped. Let&apos;s guide you right back to our
        salon menu or booking page.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link to="/" className="btn-primary w-full sm:w-auto">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </Link>
        <Link to="/book" className="btn-outline w-full sm:w-auto">
          <Calendar className="w-4 h-4" aria-hidden="true" />
          Book Appointment
        </Link>
      </div>
    </div>
  </motion.div>
);

export default NotFound;

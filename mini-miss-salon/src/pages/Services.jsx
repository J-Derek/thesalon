import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Scissors, Wind, Leaf, Sparkles, Gem, Crown, ArrowRight, Clock, Users } from 'lucide-react';
import SEO from '../components/SEO';
import { useSalonData } from '../context/salonDataContext';
import { formatKes } from '../config/salonConfig';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Services' },
  { id: 'hair', label: 'Hair Services' },
  { id: 'nails', label: 'Mani-Pedi' },
];

function getServiceIcon(slug) {
  if (slug.includes('blowout')) return Wind;
  if (slug.includes('natural')) return Leaf;
  if (slug.includes('updo')) return Sparkles;
  if (slug.includes('combo')) return Crown;
  if (slug.includes('mani') || slug.includes('pedi')) return Gem;
  return Scissors;
}

const Services = () => {
  const { services } = useSalonData();
  const [category, setCategory] = useState('all');

  const visibleServices =
    category === 'all' ? services : services.filter((s) => s.category === category);

  const hairServices = visibleServices.filter((s) => s.category === 'hair');
  const nailServices = visibleServices.filter((s) => s.category !== 'hair');

  const renderGroup = (title, items) => {
    if (items.length === 0) return null;
    return (
      <section className="mb-14 last:mb-0">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-px flex-1 bg-border" />
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-text px-2">
            {title}
          </h2>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="divide-y divide-border/80">
          {items.map((service) => {
            const Icon = getServiceIcon(service.slug || service.id);
            return (
              <div
                key={service.id}
                className="py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center gap-5 justify-between"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-bg-tint text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-xl font-heading font-bold text-text">
                        {service.name}
                      </h3>
                      {service.badge && (
                        <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary-soft text-primary">
                          {service.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted leading-relaxed mt-1.5 max-w-xl">
                      {service.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-medium text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                        {service.durationMins} mins
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                        {service.ageRange}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0 pl-15 sm:pl-4">
                  <div className="text-left sm:text-right">
                    <span className="block text-[11px] uppercase tracking-wider text-muted font-medium">
                      Starting from
                    </span>
                    <span className="text-lg font-heading font-bold text-text tabular-nums">
                      {formatKes(service.priceKes)}
                    </span>
                  </div>
                  <Link
                    to={`/book?service=${encodeURIComponent(service.slug)}`}
                    className="btn-primary !py-2 !px-5 !text-sm whitespace-nowrap"
                  >
                    Book This
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="pt-28 pb-20 md:pt-36 md:pb-24 bg-bg min-h-screen"
    >
      <SEO
        title="Services & Pricing"
        description="Explore gentle hair styling, braids, blowouts, trims, manicures, and pedicures for girls aged 2–12 at Minnie Miss Spa & Salon in Kilimani, Nairobi. Transparent KES pricing."
        path="/services"
      />

      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-3">
            Our Menu
          </p>
          <h1 className="text-4xl sm:text-5xl font-heading font-bold text-text mb-5">
            Services &amp; Pricing
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed">
            Every treatment uses child-safe products and gentle hands. Final pricing depends on
            hair length and styling detail, confirmed before we begin.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-10" role="tablist" aria-label="Filter services by category">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={`min-h-[42px] px-5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface border border-border text-text hover:bg-bg-tint'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="card-editorial p-6 sm:p-10 md:p-12">
          {renderGroup('Hair Services', hairServices)}
          {renderGroup('Mani-Pedi & Mini Spa', nailServices)}

          <div className="mt-12 pt-8 border-t border-border bg-bg-tint/70 -mx-6 sm:-mx-10 md:-mx-12 -mb-6 sm:-mb-10 md:-mb-12 px-6 sm:px-10 md:px-12 pb-8 rounded-b-3xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <h2 className="text-xl font-heading font-bold text-text">
                Transparent KES pricing · Zero surprise fees
              </h2>
              <p className="text-sm text-muted mt-1">
                Pay comfortably at the salon after her appointment — no account required to book.
              </p>
            </div>
            <Link to="/book" className="btn-primary shrink-0">
              Book Appointment
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Services;

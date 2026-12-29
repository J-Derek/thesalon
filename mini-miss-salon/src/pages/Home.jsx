import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Shield,
  Heart,
  Sparkles,
  Calendar,
  ArrowRight,
  Crown,
  Hand,
  Gift,
  Clock,
  MapPin,
} from 'lucide-react';
import SEO from '../components/SEO';
import GalleryLightbox from '../components/GalleryLightbox';
import { useSalonData } from '../context/salonDataContext';
import { SERVICE_IMAGE_MAP, formatKes, resolveServiceImage } from '../config/salonConfig';
import { DEFAULT_GALLERY_ITEMS } from '../data/gallerySeed';
import { listGallery } from '../services/galleryRepository';
import { runtimeEnv } from '../config/env';

const FIRST_VISIT_STEPS = [
  {
    icon: Gift,
    step: '01',
    title: 'A Warm Welcome',
    desc: 'From the moment she steps inside, she is greeted by name with patience, warmth, and zero waiting.',
  },
  {
    icon: Crown,
    step: '02',
    title: 'Her Little Throne',
    desc: 'Kid-sized pink styling chairs, soft plush buddies, and bright mirrors designed just for girls aged 2–12.',
  },
  {
    icon: Hand,
    step: '03',
    title: 'Gentle Hands Only',
    desc: 'Our stylists move at her pace using tear-free, child-safe oils, low-heat tools, and soft parting.',
  },
  {
    icon: Sparkles,
    step: '04',
    title: 'The Mirror Reveal',
    desc: 'She finishes beaming with pride and a fresh style made to last through school days and celebrations.',
  },
];

const WHY_POINTS = [
  {
    icon: Shield,
    title: 'Safe child-friendly space',
    desc: 'Dedicated kid-sized stations and gentle products chosen specifically for young scalps and nails.',
  },
  {
    icon: Heart,
    title: 'Patient, caring stylists',
    desc: 'Experienced team trained to turn nervous first visits into calm, joyful rituals.',
  },
  {
    icon: Sparkles,
    title: 'Transparent KES pricing',
    desc: 'Clear menu rates starting from KSh 800 — pay comfortably at the salon or reserve online.',
  },
  {
    icon: Calendar,
    title: 'By appointment only',
    desc: 'No crowded queues or rushing. Every booking reserves our full, undivided attention.',
  },
];

const Home = () => {
  const { config, services } = useSalonData();
  const [gallery, setGallery] = useState(DEFAULT_GALLERY_ITEMS);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;
    listGallery().then((items) => {
      if (active && items.length > 0) setGallery(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const featuredServices = services.filter((s) => s.featured).slice(0, 4);
  const displayServices = featuredServices.length > 0 ? featuredServices : services.slice(0, 4);

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    name: config.brandName,
    url: runtimeEnv.siteUrl,
    image: `${runtimeEnv.siteUrl}/og.png`,
    telephone: config.phoneHref,
    email: config.email,
    priceRange: 'KSh 800–2,000',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Argwings Kodhek Road, Near Yaya Centre, Kilimani',
      addressLocality: 'Nairobi',
      addressCountry: 'KE',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '09:00',
        closes: '17:00',
      },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-bg"
    >
      <SEO
        title="Minnie Miss Spa & Salon — Where Little Queens Are Pampered"
        description="Nairobi's warm, child-friendly hair salon and mini spa in Kilimani. Gentle braids, blowouts, manicures, and pedicures for girls aged 2–12. By appointment only."
        path="/"
        jsonLd={localBusinessSchema}
      />

      {/* Hero Section */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-24 bg-bg">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-5">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              {config.neighborhood} · Girls Aged 2–12
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-text leading-[1.08] tracking-[-0.02em] mb-6">
              Where Little <span className="italic text-primary">Queens</span> Are Pampered
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl mb-8">
              Welcome to {config.brandName} — a calm, joyful space designed exclusively for children.
              From gentle beaded braids to rose-petal mini manicures, every appointment moves at her pace.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-8">
              <Link to="/book" className="btn-primary text-center">
                Book an Appointment
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link to="/services" className="btn-outline text-center">
                Explore Menu &amp; Prices
              </Link>
            </div>

            <div className="pt-6 border-t border-border flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted font-medium">
              <span>By appointment only</span>
              <span>Child-safe products</span>
              <span>Pay at salon available</span>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 flex justify-center lg:justify-end">
            <div className="w-full max-w-md lg:max-w-[460px]">
              <div className="aspect-[3/4] rounded-t-[9rem] rounded-b-3xl overflow-hidden border-[6px] border-surface shadow-[0_20px_60px_rgba(30,24,40,0.12)] bg-bg-tint">
                <img
                  src={SERVICE_IMAGE_MAP.hero}
                  alt="Smiling young girl getting gentle beaded braids at Minnie Miss Spa & Salon"
                  fetchPriority="high"
                  width={864}
                  height={1152}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Minnie Miss */}
      <section className="py-16 md:py-24 bg-surface border-y border-border/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-3">
              Why Parents Trust Us
            </p>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-text">
              Designed Around Little Ones
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-3xl bg-bg border border-border/80 flex flex-col"
                >
                  <div className="w-11 h-11 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-heading font-bold text-text mb-2">{item.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Signature Services Preview */}
      <section className="py-16 md:py-24 bg-bg-tint">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-3">
                Signature Menu
              </p>
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-text mb-3">
                Gentle Treatments, Clear Prices
              </h2>
              <p className="text-muted text-base leading-relaxed">
                Tap any treatment to jump straight to booking with her preferred service pre-selected.
              </p>
            </div>
            <Link to="/services" className="btn-outline shrink-0">
              View All Services
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayServices.map((service) => (
              <Link
                key={service.id}
                to={`/book?service=${encodeURIComponent(service.slug)}`}
                className="group card-editorial overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(200,46,107,0.12)]"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-bg">
                  <img
                    src={resolveServiceImage(service)}
                    alt={`${service.name} at Minnie Miss Spa & Salon`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-heading font-bold text-text group-hover:text-primary transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-xs text-muted mt-1 inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {service.durationMins} mins · {service.ageRange}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border/70">
                    <span className="text-sm font-semibold text-primary tabular-nums">
                      From {formatKes(service.priceKes)}
                    </span>
                    <span className="text-xs font-semibold text-text group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                      Book
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* First Visit Guide */}
      <section className="py-16 md:py-24 bg-bg">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-3">
              First Visit?
            </p>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-text mb-3">
              What Her Visit Feels Like
            </h2>
            <p className="text-muted text-base">
              New salons can feel big for little ones. Here is how we make every step gentle and predictable.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FIRST_VISIT_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card-editorial p-6 flex flex-col">
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-bg-tint text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-gold tracking-[0.2em] tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-heading font-bold text-text mb-2">{item.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real Salon Gallery */}
      <section className="py-16 md:py-24 bg-surface border-t border-border/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-3">
              Kilimani Studio
            </p>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-text mb-3">
              Step Inside Minnie Miss
            </h2>
            <p className="text-muted text-sm sm:text-base">
              Real photos from our kids&apos; salon on Argwings Kodhek Road. Tap any photo to inspect closely.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {gallery.slice(0, 12).map((item, index) => (
              <button
                key={item.id || index}
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={`View larger photo: ${item.caption}`}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-bg border border-border/60 text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-primary"
              >
                <img
                  src={item.url}
                  alt={item.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-ink-surface/0 group-hover:bg-ink-surface/40 transition-colors flex items-end p-3">
                  <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity line-clamp-2">
                    {item.caption}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {gallery.length > 12 && (
            <div className="text-center mt-8">
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="btn-outline"
              >
                Browse All {gallery.length} Salon Photos
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-16 md:py-24 bg-primary text-white">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-5 leading-tight">
            Ready to Treat Your Little Queen?
          </h2>
          <p className="text-white/90 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            Reserve a calm, one-on-one slot in under a minute — no account needed, and instant WhatsApp confirmation.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 py-3.5 rounded-full bg-surface text-primary font-body font-semibold text-base shadow-lg hover:bg-bg-tint transition-colors"
            >
              Book an Appointment
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center min-h-[48px] px-7 py-3.5 rounded-full border-2 border-white/70 text-white font-body font-semibold text-base hover:bg-white/10 transition-colors"
            >
              View Menu
            </Link>
          </div>
        </div>
      </section>

      <GalleryLightbox
        items={gallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </motion.div>
  );
};

export default Home;

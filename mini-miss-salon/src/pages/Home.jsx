import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import SEO from '../components/SEO';
import GalleryLightbox from '../components/GalleryLightbox';
import { useSalonData } from '../context/salonDataContext';
import salonHero from '../assets/salon-hero.webp';
import salonHeroWide from '../assets/salon-hero-wide.webp';
import { formatServicePrice, resolveServiceImage } from '../config/salonConfig';
import { DEFAULT_GALLERY_ITEMS } from '../data/gallerySeed';
import { listGallery } from '../services/galleryRepository';
import { runtimeEnv } from '../config/env';

const FIRST_VISIT_STEPS = [
  { title: 'She is expected', desc: 'We work by appointment, so there is no queue and no crowded waiting room.' },
  { title: 'She picks her chair', desc: 'Pink cat-face chairs, bright mirrors and a plush friend to hold.' },
  { title: 'We go at her pace', desc: 'Gentle hands, and breaks whenever she needs one.' },
  { title: 'She sees herself', desc: 'The mirror moment, with a fresh style to show off.' },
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
    priceRange: 'From KSh 800',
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

      {/* Hero */}
      <section className="pt-22 pb-14 md:pt-36 md:pb-24 bg-bg overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold text-text leading-[1.08] tracking-[-0.03em] mb-5">
              Where Little <span className="text-primary">Queens</span> Are Pampered
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl mb-7">
              A hair salon and mini spa made just for girls aged 2–12, in {config.neighborhood}.
              Braids, blowouts and mini mani-pedis, always at her pace.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Link to="/book" className="btn-primary text-center">
                Book an Appointment
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link to="/services" className="btn-outline text-center">
                See Services &amp; Prices
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 relative lg:pl-10">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute bg-polka rounded-3xl inset-y-14 left-0 -right-[50vw]"
            />
            <picture>
              <source media="(min-width: 1024px)" srcSet={salonHero} />
              <img
                src={salonHeroWide}
                alt="Three pink cat-face styling chairs at white mirrors, against pink polka-dot walls"
                fetchPriority="high"
                className="relative w-full max-w-[460px] lg:max-w-[430px] mx-auto aspect-[3/2] lg:aspect-[4/5] object-cover rounded-3xl lg:rounded-t-[9rem] border-[6px] border-surface shadow-[0_20px_60px_rgba(30,24,40,0.16)]"
              />
            </picture>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-14 md:py-24 bg-surface border-y border-border/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-text mb-2">
            Choose her treat
          </h2>
          <p className="text-muted text-base mb-8 md:mb-10">Tap one to start booking.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {displayServices.map((service) => (
              <Link
                key={service.id}
                to={`/book?service=${encodeURIComponent(service.slug)}`}
                className="group card-editorial overflow-hidden flex sm:flex-col transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(200,46,107,0.14)]"
              >
                <div className="w-28 h-28 sm:w-full sm:h-auto sm:aspect-[4/5] shrink-0 overflow-hidden bg-bg">
                  <img
                    src={resolveServiceImage(service)}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center sm:justify-between gap-1.5 sm:gap-3">
                  <h3 className="text-base sm:text-lg font-heading font-bold text-text group-hover:text-primary transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-xs text-muted inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {service.durationMins} mins · {service.ageRange}
                  </p>
                  <p className="text-sm font-semibold text-primary tabular-nums">
                    {formatServicePrice(service)}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-muted">Service pictures are illustrative.</p>
            <Link to="/services" className="btn-ghost">
              All services
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* First visit: a real sequence, so an ordered list */}
      <section className="py-14 md:py-24 bg-bg">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-text mb-8 md:mb-12">
            How her first visit goes
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
            {FIRST_VISIT_STEPS.map((item, index) => (
              <li key={item.title} className="flex lg:flex-col gap-4">
                <span
                  aria-hidden="true"
                  className="w-11 h-11 shrink-0 rounded-full bg-primary text-white font-heading font-bold flex items-center justify-center"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-heading font-bold text-text mb-1">{item.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Real salon photos */}
      <section className="py-14 md:py-24 bg-surface border-t border-border/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-text mb-2">
                Step inside
              </h2>
              <p className="text-muted text-base">Real photos of our salon. Tap to enlarge.</p>
            </div>
            <button type="button" onClick={() => setLightboxIndex(0)} className="btn-outline !text-sm">
              See all {gallery.length} photos
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {gallery.slice(0, 8).map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={`View larger photo: ${item.caption}`}
                className={`group aspect-[4/3] rounded-2xl overflow-hidden bg-bg cursor-pointer ${index > 5 ? 'hidden lg:block' : ''}`}
              >
                <img
                  src={item.url}
                  alt={item.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-16 md:py-24 bg-polka text-white">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-5 leading-tight">
            Ready to treat your little queen?
          </h2>
          <p className="text-white/90 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            Pick a time that suits you. No account needed, and you can pay at the salon.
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

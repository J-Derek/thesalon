import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Scissors, Wind, Leaf, Sparkles, Gem, Crown, ArrowRight, Clock, Users } from 'lucide-react';

/* ──────────────────────────────────────────────
   Data
   ────────────────────────────────────────────── */

const hairServices = [
  { name: "Braids & Plaits", icon: Scissors, chips: ["60 Mins", "Age 3+", "Bestseller"], desc: "Beautiful, neat braids and plaits styled with love. From classic cornrows to creative patterns." },
  { name: "Blowouts & Straightening", icon: Wind, chips: ["45 Mins", "Age 5+"], desc: "Smooth, silky blowouts using gentle techniques and child-safe products." },
  { name: "Haircuts & Trims", icon: Scissors, chips: ["30 Mins", "Age 2+"], desc: "Fresh, neat trims and cuts. Our stylists are experienced and patient with even the most wiggly little ones!" },
  { name: "Natural Hair Styling", icon: Leaf, chips: ["50 Mins", "Age 3+"], desc: "Celebrating and nurturing natural hair with protective styles using gentle, nourishing products." },
  { name: "Updos & Special Occasion", icon: Sparkles, chips: ["75 Mins", "Age 4+", "Book Early"], desc: "Magical updos for parties, graduations, and special events. Make her feel like the star she is." },
];

const maniPediServices = [
  { name: "Mini Manicure", icon: Gem, chips: ["30 Mins", "Age 4+"], desc: "Relaxing hand soak, nail shaping, and a pop of colour in her favourite shade." },
  { name: "Mini Pedicure", icon: Gem, chips: ["30 Mins", "Age 4+"], desc: "Warm foot soak, nail care, and a fun colour finish. She'll be showing off her toes all day!" },
  { name: "Mani-Pedi Combo", icon: Crown, chips: ["60 Mins", "Age 4+", "Best Value"], desc: "The full royal treatment — both manicure and pedicure for the ultimate Minnie Miss experience!" },
];

/* ──────────────────────────────────────────────
   Service Item — Editorial Menu Layout
   ────────────────────────────────────────────── */

const ServiceItem = ({ service, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.4, delay: index * 0.05 }}
    className="flex items-start gap-6 py-8 border-b"
    style={{ borderColor: 'var(--clr-border)' }}
    whileHover={{ x: 6 }}
  >
    {/* Icon — standalone, no box */}
    <div className="pt-1 flex-shrink-0">
      <service.icon size={28} strokeWidth={1.5} color="var(--clr-primary)" />
    </div>

    {/* Content */}
    <div className="flex-1">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <h3 className="text-xl font-bold tracking-tight text-text" style={{ fontFamily: 'Playfair Display, serif' }}>
          {service.name}
        </h3>
        {/* Chips */}
        <div className="flex flex-wrap gap-2">
          {service.chips.map(chip => (
            <span key={chip}
              className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ background: 'var(--clr-bg)', color: 'var(--clr-primary)' }}
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--clr-muted)', fontWeight: 300 }}>
        {service.desc}
      </p>
    </div>
  </motion.div>
);

const CategoryHeading = ({ title }) => (
  <div className="flex items-center gap-4 mb-2 mt-16">
    <div className="h-px flex-1" style={{ background: 'var(--clr-gold)', opacity: 0.4 }} />
    <h2 className="px-4" style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--clr-text)' }}>
      {title}
    </h2>
    <div className="h-px flex-1" style={{ background: 'var(--clr-gold)', opacity: 0.4 }} />
  </div>
);

const Services = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24 bg-bg min-h-screen"
    >
      {/* Hero */}
      <section className="container mx-auto px-6 text-center mb-20">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-block text-[11px] font-bold uppercase tracking-[0.3em] text-gold mb-6"
        >
          Our Menu
        </motion.span>
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl md:text-7xl font-black text-text mb-8 tracking-tight"
        >
          Minnie Menu
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg font-body text-muted max-w-xl mx-auto leading-relaxed"
        >
          Every service is crafted with care, patience, and child-safe products.
          Because she deserves nothing less.
        </motion.p>
      </section>

      {/* Editorial Menu List */}
      <section className="container mx-auto px-6 max-w-5xl bg-white rounded-[3rem] p-8 md:p-16 shadow-sm border border-border/50">
        
        {/* Hair Services */}
        <CategoryHeading title="Hair Services" />
        <div className="space-y-2">
          {hairServices.map((service, index) => (
            <ServiceItem key={service.name} service={service} index={index} />
          ))}
        </div>

        {/* Mani-Pedi Services */}
        <CategoryHeading title="Mani-Pedi" />
        <div className="space-y-2">
          {maniPediServices.map((service, index) => (
            <ServiceItem key={service.name} service={service} index={index} />
          ))}
        </div>

        {/* CTA */}
        <div className="mt-24 text-center">
          <h2 className="text-3xl font-bold text-text mb-8" style={{ fontFamily: 'Playfair Display, serif' }}>
            Ready to book?
          </h2>
          <Link to="/book">
            <motion.button
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 mx-auto font-bold text-lg uppercase tracking-widest text-primary hover:text-primary-dark transition-colors"
            >
              Get in touch <ArrowRight className="w-6 h-6" />
            </motion.button>
          </Link>
        </div>
      </section>
    </motion.div>
  );
};

export default Services;

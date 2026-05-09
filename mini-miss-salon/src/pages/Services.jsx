import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Scissors, Wind, Leaf, Sparkles, Star, Hand, Footprints, Crown, ArrowRight, Clock, Users } from 'lucide-react';

/* ──────────────────────────────────────────────
   Data
   ────────────────────────────────────────────── */

const hairServices = [
  { name: "Braids & Plaits", Icon: Scissors, desc: "Beautiful, neat braids and plaits styled with love. From classic cornrows to creative patterns.", price: "KSh 1,500", duration: "60 min", age: "3+" },
  { name: "Blowouts & Straightening", Icon: Wind, desc: "Smooth, silky blowouts using gentle techniques and child-safe products.", price: "KSh 1,200", duration: "45 min", age: "5+" },
  { name: "Haircuts & Trims", Icon: Scissors, desc: "Fresh, neat trims and cuts. Our stylists are experienced and patient with even the most wiggly little ones!", price: "KSh 1,000", duration: "30 min", age: "2+" },
  { name: "Natural Hair Styling", Icon: Leaf, desc: "Celebrating and nurturing natural hair with protective styles using gentle, nourishing products.", price: "KSh 1,500", duration: "50 min", age: "3+" },
  { name: "Updos & Special Occasion", Icon: Sparkles, desc: "Magical updos for parties, graduations, and special events. Make her feel like the star she is.", price: "KSh 2,500", duration: "75 min", age: "4+", tag: "Book Early" },
];

const maniPediServices = [
  { name: "Mini Manicure", Icon: Hand, desc: "Relaxing hand soak, nail shaping, and a pop of colour in her favourite shade.", price: "KSh 800", duration: "30 min", age: "4+" },
  { name: "Mini Pedicure", Icon: Footprints, desc: "Warm foot soak, nail care, and a fun colour finish. She'll be showing off her toes all day!", price: "KSh 1,000", duration: "30 min", age: "4+" },
  { name: "Mani-Pedi Combo", Icon: Crown, desc: "The full royal treatment — both manicure and pedicure for the ultimate Mini Miss experience!", price: "KSh 1,500", duration: "60 min", age: "4+", tag: "Best Value" },
];

/* ──────────────────────────────────────────────
   Service Card — Editorial Design
   ────────────────────────────────────────────── */

const ServiceCard = ({ service, index }) => {
  const navigate = useNavigate();

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group relative bg-white rounded-[2rem] overflow-hidden"
      style={{
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      {/* Top color accent bar */}
      <div
        className="h-1 w-full transition-all duration-500 group-hover:h-1.5"
        style={{ background: 'linear-gradient(90deg, var(--clr-primary), var(--clr-gold))' }}
      />

      {/* Main content */}
      <div className="p-8 pb-6">
        {/* Icon + Tag row */}
        <div className="flex items-start justify-between mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-[-4deg]"
            style={{ background: 'var(--clr-bg)' }}
          >
            <service.Icon size={22} strokeWidth={1.8} style={{ color: 'var(--clr-primary)' }} />
          </div>

          {service.tag && (
            <span
              className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full"
              style={{ background: 'var(--clr-gold)', color: 'white' }}
            >
              {service.tag}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-[1.35rem] font-bold tracking-tight text-text mb-3 leading-tight">
          {service.name}
        </h3>

        {/* Description */}
        <p className="text-sm leading-relaxed text-muted mb-6 min-h-[3.5rem]">
          {service.desc}
        </p>

        {/* Meta chips */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Clock size={13} strokeWidth={2} />
            <span className="font-medium">{service.duration}</span>
          </div>
          <div className="w-px h-3 bg-border" />
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Users size={13} strokeWidth={2} />
            <span className="font-medium">Age {service.age}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-8 pb-8">
        <div className="flex items-center justify-between pt-5 border-t border-bg">
          {/* Price */}
          <div>
            <span className="text-xs text-muted font-medium uppercase tracking-wider block mb-0.5">From</span>
            <span
              className="text-2xl font-bold tracking-tight"
              style={{ color: 'var(--clr-text)', fontFamily: 'Playfair Display, serif' }}
            >
              {service.price}
            </span>
          </div>

          {/* CTA */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/book')}
            className="text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full transition-all duration-300"
            style={{
              background: 'var(--clr-bg)',
              color: 'var(--clr-primary)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'var(--clr-primary)';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'var(--clr-bg)';
              e.currentTarget.style.color = 'var(--clr-primary)';
            }}
          >
            Book Now
          </motion.button>
        </div>
      </div>

      {/* Hover lift effect via CSS */}
      <style>{`
        .group:hover {
          box-shadow: 0 24px 64px -16px rgba(214, 58, 122, 0.14), 0 8px 24px -8px rgba(0,0,0,0.06);
          transform: translateY(-4px);
          transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>
    </motion.article>
  );
};

/* ──────────────────────────────────────────────
   Section Header
   ────────────────────────────────────────────── */

const SectionHeader = ({ icon: IconComp, title, subtitle, accentColor = 'var(--clr-primary)' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="flex items-center gap-8 mb-16"
  >
    <div
      className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
      style={{ background: `${accentColor}10`, color: accentColor }}
    >
      <IconComp className="w-7 h-7" />
    </div>
    <div>
      <h2 className="text-3xl md:text-4xl font-bold text-text tracking-tight">{title}</h2>
      <p className="text-muted text-sm mt-1 font-medium">{subtitle}</p>
    </div>
    <div className="hidden md:block h-px flex-grow bg-border ml-4" />
  </motion.div>
);

/* ──────────────────────────────────────────────
   Services Page
   ────────────────────────────────────────────── */

const Services = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24 bg-bg"
    >
      {/* Hero */}
      <section className="container mx-auto px-6 text-center mb-28">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-block text-[11px] font-bold uppercase tracking-[0.3em] text-gold mb-6"
        >
          What We Do
        </motion.span>
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-text mb-8 tracking-tight"
        >
          Our Services
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl font-body text-muted max-w-xl mx-auto leading-relaxed"
        >
          Every service is crafted with care, patience, and child-safe products.
          Because she deserves nothing less.
        </motion.p>
      </section>

      {/* Hair Services */}
      <section className="container mx-auto px-6 mb-32">
        <SectionHeader
          icon={Scissors}
          title="Hair Services"
          subtitle="Expert styling for every hair texture"
          accentColor="var(--clr-primary)"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {hairServices.map((service, index) => (
            <ServiceCard key={service.name} service={service} index={index} />
          ))}
        </div>
      </section>

      {/* Mani-Pedi Services */}
      <section className="container mx-auto px-6 mb-32">
        <SectionHeader
          icon={Star}
          title="Mani-Pedi"
          subtitle="Gentle pampering for little hands and feet"
          accentColor="var(--clr-gold)"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {maniPediServices.map((service, index) => (
            <ServiceCard key={service.name} service={service} index={index} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 text-center">
        <motion.div
          whileInView={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 30 }}
          viewport={{ once: true }}
          className="bg-white p-12 md:p-20 rounded-[3rem] max-w-4xl mx-auto relative overflow-hidden"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
        >
          {/* Decorative gradient */}
          <div
            className="absolute top-0 left-0 w-full h-1"
            style={{ background: 'linear-gradient(90deg, var(--clr-primary), var(--clr-gold), var(--clr-primary))' }}
          />

          <h2 className="text-3xl md:text-5xl font-bold text-text mb-4 tracking-tight">
            Ready to book?
          </h2>
          <p className="text-lg font-body text-muted mb-10 max-w-md mx-auto">
            Every visit is a new memory. Let's make it beautiful.
          </p>
          <Link to="/book">
            <motion.button
              whileTap={{ scale: 0.97 }}
              className="btn-primary flex items-center gap-3 mx-auto px-10 py-4 text-lg"
            >
              Book Her Experience <ArrowRight className="w-5 h-5" />
            </motion.button>
          </Link>
        </motion.div>
      </section>
    </motion.div>
  );
};

export default Services;

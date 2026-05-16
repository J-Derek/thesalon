import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Heart, Diamond, Calendar, ArrowRight, Star, Crown, Sparkles, Hand, Gift } from 'lucide-react';
import { cn } from '../lib/utils';

const NervousQueenGuide = () => {
  const steps = [
    {
      icon: <Gift className="w-8 h-8" />,
      title: 'A Warm Welcome',
      desc: "From the moment she walks in, she's greeted with a smile, a pink drink, and a warm hug."
    },
    {
      icon: <Crown className="w-8 h-8" />,
      title: 'The Royal Throne',
      desc: "She gets her own special princess chair — elevated, colourful, and made just for little ones."
    },
    {
      icon: <Hand className="w-8 h-8" />,
      title: 'Gentle Hands Only',
      desc: "Our stylists move at her pace. Patient, soft, and always making sure she's comfortable."
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'The Big Reveal',
      desc: "She sees herself in the mirror and lights up. That moment? That's why we do this."
    }
  ];

  return (
    <section className="py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
            className="inline-block px-6 py-2 rounded-full text-xs font-black uppercase tracking-[0.25em] mb-6 shadow-lg shadow-gold/20"
            style={{ background: 'var(--clr-gold)', color: 'white' }}
          >
            First Visit?
          </motion.span>
          <h2 className="text-4xl font-heading font-black flex items-center justify-center gap-3" style={{ color: 'var(--clr-text)' }}>
            Here's the Magic <Sparkles className="text-gold" size={28} strokeWidth={1.5} />
          </h2>
          <p className="mt-3 text-base max-w-lg mx-auto font-body" style={{ color: 'var(--clr-muted)' }}>
            We know visiting a new salon can feel big for a little one. Here's exactly what her Minnie Miss experience looks like.
          </p>
        </motion.div>

        <div
          className="p-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                whileHover={{ y: -6, boxShadow: '0 24px 64px rgba(214,58,122,0.13)' }}
                className="relative bg-white p-8 group transition-all duration-500"
                style={{
                  borderRadius: i % 2 === 0 ? '48px 12px 48px 12px' : '12px 48px 12px 48px',
                  boxShadow: '0 12px 56px rgba(214, 58, 122, 0.07), 0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                {/* Gold Accent Line */}
                <div 
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-[40%]" 
                  style={{ background: 'var(--clr-gold)', borderRadius: '0 2px 2px 0' }}
                />

                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-primary"
                  style={{ background: 'var(--clr-bg)' }}
                >
                  {step.icon}
                </div>
                <h4 className="font-bold text-lg mb-3" style={{ color: 'var(--clr-text)', fontFamily: 'Playfair Display, serif' }}>
                  {step.title}
                </h4>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--clr-muted)', fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}>
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const Home = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const features = [
    {
      title: "Safe child-friendly space",
      icon: <Shield className="w-6 h-6" />,
      desc: "Environment designed with your child's safety and comfort as the priority."
    },
    {
      title: "Gentle, caring professionals",
      icon: <Heart className="w-6 h-6" />,
      desc: "Our stylists are patient experts who know exactly how to handle little ones."
    },
    {
      title: "Affordable luxury",
      icon: <Diamond className="w-6 h-6" />,
      desc: "Premium salon experience at prices that make sense for every family."
    },
    {
      title: "By appointment only",
      icon: <Calendar className="w-6 h-6" />,
      desc: "No waiting, no rushing. Just full, undivided attention for your queen."
    }
  ];

  const heroImage = new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.06 AM.jpeg', import.meta.url).href;

  const galleryImages = [
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.06 AM (1).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.06 AM.jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.07 AM (1).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.07 AM (2).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.07 AM.jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.08 AM (1).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.08 AM (2).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.08 AM (3).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.08 AM.jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.09 AM (1).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.09 AM (2).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.09 AM.jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.10 AM (1).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.10 AM (2).jpeg', import.meta.url).href,
    new URL('../assets/gallery/WhatsApp Image 2026-05-16 at 8.31.10 AM.jpeg', import.meta.url).href,
  ];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0 }}
      className="overflow-hidden"
    >
      {/* Hero Section */}
      <section className="relative min-h-[100vh] flex items-center pt-20 bg-bg">
        {/* Pink Radial Gradient Blob */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -z-10" />

        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <motion.div variants={containerVariants} className="order-2 lg:order-1">
            <motion.span variants={itemVariants} className="inline-block font-body text-sm font-bold tracking-[0.2em] text-muted uppercase mb-4">
              <Star className="w-4 h-4 inline-block mr-2 text-gold align-text-bottom" />
              Kenya's Most Magical Space for Little Girls
            </motion.span>
            <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-heading font-black text-text leading-[1.1] mb-8">
              Where Little <span className="text-primary italic">Queens</span> Are Pampered
            </motion.h1>
            <motion.p variants={itemVariants} className="text-lg md:text-xl font-body text-muted leading-relaxed mb-10 max-w-xl">
              Welcome to Minnie Miss Spa & Salon, Kenya's most magical space designed just for little girls.
              From gorgeous hairstyles to delightful mani-pedis, every visit is a treat your little one will never forget.
            </motion.p>
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center gap-4">
              <Link to="/book" className="w-full sm:w-auto">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary w-full sm:w-auto shadow-lg shadow-primary/25"
                >
                  Book Now
                </motion.button>
              </Link>
              <Link to="/services" className="w-full sm:w-auto">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  className="btn-outline w-full sm:w-auto bg-white"
                >
                  Our Services
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Image Content - Fix 1: Arch of Royalty */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="order-1 lg:order-2 relative"
          >
            <div className="relative group">
              <motion.div
                animate={{ rotate: [0, 1, -1, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
                className="absolute -inset-4 rounded-[3rem] blur-2xl"
                style={{ background: 'var(--clr-gold)', opacity: 0.2 }}
              />
              <div className="relative aspect-[4/5] rounded-t-[10rem] rounded-b-[2rem] overflow-hidden border-8 border-white shadow-2xl">
                <img
                  src={heroImage}
                  alt="Little girl getting her hair styled at Minnie Miss Salon"
                  className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-700"
                  loading="lazy"
                  onError={(e) => { e.target.src = 'https://placehold.co/520x640/FFF0F5/D63A7A?text=Minnie+Miss' }}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why Minnie Miss Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <motion.div
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 30 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-heading font-black text-text mb-4">Why Minnie Miss?</h2>
            <div className="w-24 h-1 bg-gold mx-auto" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                whileInView={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 30 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -6, boxShadow: '0 24px 64px rgba(214,58,122,0.13)' }}
                className="relative p-8 bg-white transition-all duration-500 group"
                style={{
                  borderRadius: index % 2 === 0 ? '48px 12px 48px 12px' : '12px 48px 12px 48px',
                  boxShadow: '0 12px 56px rgba(214, 58, 122, 0.07), 0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                {/* Gold Accent Line */}
                <div 
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-[40%]" 
                  style={{ background: 'var(--clr-gold)', borderRadius: '0 2px 2px 0' }}
                />

                <div className="w-14 h-14 bg-bg rounded-2xl flex items-center justify-center text-primary mb-6 transition-colors duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-text mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>{feature.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--clr-muted)', fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}>{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Fix 4: Nervous Queen Guide */}
      <NervousQueenGuide />

      {/* Services Preview Section */}
      <section className="py-24 bg-bg relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
            <motion.div
              whileInView={{ opacity: 1, x: 0 }}
              initial={{ opacity: 0, x: -30 }}
              viewport={{ once: true }}
              className="max-w-2xl"
            >
              <h2 className="text-4xl md:text-5xl font-heading font-black text-text mb-6">A Little Taste of What We Offer</h2>
              <p className="font-body text-muted text-lg">Every service is crafted with love and patience to ensure your daughter feels like the royalty she is.</p>
            </motion.div>
            <Link to="/services">
              <motion.button
                whileTap={{ scale: 0.97 }}
                className="btn-outline flex items-center gap-2 group"
              >
                View All Services <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Braids & Plaits", price: "KSh 1,500", img: "https://play-lh.googleusercontent.com/K95y-L88Rky6vm6UNkAKFCsPg27Nqe87AdM7aztxH46o-VHLNUxBVT-dAUktip8PFg=w526-h296-rw" },
              { name: "Blowouts", price: "KSh 1,200", img: "https://i.ytimg.com/vi/o3ViSPJjcHg/sddefault.jpg" },
              { name: "Mini Manicure", price: "KSh 800", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2P4NtzeU0iVwmXSNmFHEfB53I4FITAbaWtw&s" },
              { name: "Mini Pedicure", price: "KSh 1,000", img: "https://thumbs.dreamstime.com/b/manicure-pedicure-blue-nails-tan-african-hands-feet-red-flower-spa-concept-manicure-pedicure-blue-nails-tan-african-182368764.jpg" }
            ].map((service, index) => (
              <motion.div
                key={index}
                whileInView={{ opacity: 1, scale: 1 }}
                initial={{ opacity: 0, scale: 0.9 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="group relative rounded-[2rem] overflow-hidden aspect-[4/5] shadow-lg transition-all duration-300"
              >
                <img
                  src={service.img}
                  alt={service.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                  onError={(e) => { e.target.src = 'https://placehold.co/600x400/FFF0F5/D63A7A?text=Minnie+Miss'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                  <h3 className="text-2xl font-heading font-bold text-white mb-2">{service.name}</h3>
                  <p className="text-gold-light font-body font-bold">From {service.price}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-6 mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-heading font-black text-text mb-4">Step Inside Minnie Miss</h2>
          <div className="w-24 h-1 bg-gold mx-auto" />
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 px-6 max-w-7xl mx-auto space-y-6">
          {galleryImages.map((src, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.03 }}
              className="relative overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <img
                src={src}
                alt="Minnie Miss Salon interior — Nairobi"
                className="w-full h-auto object-cover"
                loading="lazy"
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Booking CTA Banner */}
      <section className="bg-primary py-20">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            whileInView={{ opacity: 1, scale: 1 }}
            initial={{ opacity: 0, scale: 0.9 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-heading font-black text-white mb-6">Ready to Treat Your Little Queen?</h2>
            <p className="text-white/80 text-xl font-body mb-10 max-w-2xl mx-auto">
              Book her appointment today and let the pampering begin!
            </p>
            <Link to="/book">
              <motion.button
                whileTap={{ scale: 0.97 }}
                className="bg-white text-primary px-12 py-5 rounded-full text-xl font-bold shadow-2xl hover:bg-gold hover:text-white transition-all duration-300"
              >
                Book an Appointment
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
};

export default Home;

import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useRef, useEffect, useState } from 'react';
import {
  Briefcase, Heart, Users, Rocket, Mail, Phone,
  ChevronRight, AlertCircle, HandHeart, GraduationCap,
  Building2, Stethoscope, TrendingUp, Sparkles
} from 'lucide-react';

/* ──────────────────────────────────────────────
   Animated Counter Component
   ────────────────────────────────────────────── */

const AnimatedCounter = ({ target, suffix = '', label }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-center"
    >
      <div className="text-5xl md:text-6xl font-heading font-black text-gold mb-2">
        {count}{suffix}
      </div>
      <p className="text-sm font-body text-gray-400 uppercase tracking-widest font-bold">
        {label}
      </p>
    </motion.div>
  );
};

/* ──────────────────────────────────────────────
   Partners Page
   ────────────────────────────────────────────── */

const Partners = () => {
  const pillars = [
    {
      title: "Economic Empowerment",
      icon: <Briefcase className="w-8 h-8" />,
      desc: "We provide vocational training and employment to young women survivors of childhood sexual violence, giving them a sustainable income and a stepping stone back into the workforce and society."
    },
    {
      title: "Therapeutic Reintegration",
      icon: <Heart className="w-8 h-8" />,
      desc: "Our salon environment is intentionally designed as a healing space. Staff interact with children and families in a warm, joyful setting — a daily reminder that there is beauty, love, and joy still to be experienced in the world."
    },
    {
      title: "Community Impact",
      icon: <Users className="w-8 h-8" />,
      desc: "By filling the market gap for child-friendly, affordable grooming spaces, Minnie Miss serves the wider community while simultaneously creating a social enterprise that is self-sustaining and scalable."
    }
  ];

  const partnerships = [
    {
      title: "Financial Donations",
      icon: <HandHeart className="w-6 h-6" />,
      desc: "Support training programs, purchase of specialized salon equipment, and facility expansion."
    },
    {
      title: "Corporate Sponsorships & CSR",
      icon: <Building2 className="w-6 h-6" />,
      desc: "CSR partnerships to fund vocational scholarships and community outreach events."
    },
    {
      title: "Skills & Mentorship",
      icon: <GraduationCap className="w-6 h-6" />,
      desc: "Share your business, wellness, or technical expertise with our staff and management team."
    },
    {
      title: "Referral Partnerships",
      icon: <Stethoscope className="w-6 h-6" />,
      desc: "Work with us as an NGO, school, or hospital to refer survivors for training or children for a joyful experience."
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-white min-h-screen pt-20"
    >


      {/* ═══════════════════════════════════════════
          HERO — "More Than a Salon"
          ═══════════════════════════════════════════ */}
      <section className="bg-[#1a1a2e] text-white py-32 md:py-40 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gold/5 -skew-x-12 transform translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />

        <div className="container mx-auto px-6 relative z-10 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <span className="inline-block text-xs font-bold uppercase tracking-[0.3em] text-gold border border-gold/30 px-5 py-2 rounded-full">
              Impact & Partnerships
            </span>
          </motion.div>
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-8xl font-heading font-black mb-8 leading-[1.05]"
          >
            More Than <br className="hidden md:block" /> a Salon
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-xl md:text-2xl font-body text-gray-300 leading-relaxed max-w-3xl mb-12"
          >
            Minnie Miss Spa & Salon is more than a place where children get their hair done. It is a carefully designed ecosystem of healing, opportunity, and hope rooted in the heart of Kenya.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <button 
              onClick={() => document.getElementById('pillars').scrollIntoView({ behavior: 'smooth' })}
              className="group flex items-center gap-3 text-gold font-bold uppercase tracking-widest text-xs"
            >
              Discover Our Impact 
              <ChevronRight className="w-5 h-5 rotate-90 group-hover:translate-y-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          THE PROBLEM WE ARE SOLVING
          ═══════════════════════════════════════════ */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            {/* Left — Visual Card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="bg-bg p-10 md:p-12 rounded-[3rem] border border-border"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-black text-text mb-6 tracking-tight">
                The Problem We Are Solving
              </h2>
              <div className="w-20 h-1.5 bg-gold mb-10" />

              <div className="space-y-4">
                <div className="flex items-start gap-4 p-6 bg-white rounded-2xl shadow-sm">
                  <TrendingUp className="w-7 h-7 text-primary shrink-0 mt-0.5" />
                  <p className="font-body text-text font-bold text-base leading-relaxed">
                    Survivors of childhood sexual violence face enormous barriers to reintegration — economically, socially, and emotionally.
                  </p>
                </div>
                <div className="flex items-start gap-4 p-6 bg-white rounded-2xl shadow-sm">
                  <GraduationCap className="w-7 h-7 text-primary shrink-0 mt-0.5" />
                  <p className="font-body text-text font-bold text-base leading-relaxed">
                    Trauma, stigma, and recent education curriculum changes have locked many out of the schooling system.
                  </p>
                </div>
                <div className="flex items-start gap-4 p-6 bg-white rounded-2xl shadow-sm">
                  <Sparkles className="w-7 h-7 text-primary shrink-0 mt-0.5" />
                  <p className="font-body text-text font-bold text-base leading-relaxed">
                    There is a significant gap in the market for comfortable, affordable, child-friendly grooming spaces.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right — Narrative Text */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="font-body text-muted text-lg leading-[1.85] space-y-6 pt-4 lg:pt-8"
            >
              <p>
                In Kenya and across the region, girls who have survived childhood sexual violence often find themselves locked out of the education system due to trauma, stigma, and the recent changes in the education curriculum. These young women face enormous barriers to reintegration into society — economically, socially, and emotionally.
              </p>
              <p>
                At the same time, there is a significant gap in the market for comfortable, affordable, child-friendly grooming spaces where children can feel safe and celebrated.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          OUR SOLUTION
          ═══════════════════════════════════════════ */}
      <section className="bg-primary py-24 md:py-32 text-white relative overflow-hidden">
        {/* Decorative circle */}
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-gold/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-6 max-w-5xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-sm font-body font-bold tracking-[0.3em] uppercase text-primary-light block mb-6">
              Our Solution
            </span>
            <h2 className="text-4xl md:text-5xl font-heading font-black leading-tight mb-10">
              Bridging Two Realities
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="space-y-6"
            >
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-gold-light" />
              </div>
              <p className="text-xl leading-relaxed text-white/90 font-body">
                Minnie Miss bridges these two realities. By training and employing young women survivors as our service providers, we create meaningful economic opportunities and a pathway back into society — with dignity, purpose, and pride.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25 }}
              className="space-y-6"
            >
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-gold-light" />
              </div>
              <p className="text-xl leading-relaxed text-white/90 font-body">
                At the same time, Minnie Miss serves as a therapeutic space. Our staff — the young women who work here — interact daily with children who bring pure joy, innocence, and love into their lives. This gentle, consistent contact with childhood happiness is a powerful part of their healing journey.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          OUR THREE PILLARS
          ═══════════════════════════════════════════ */}
      <section id="pillars" className="py-24 md:py-32 bg-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-gold block mb-4">
              How We Work
            </span>
            <h2 className="text-4xl md:text-5xl font-heading font-black text-text">
              Our Three Pillars
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl mx-auto">
            {pillars.map((pillar, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.7 }}
                whileHover={{ y: -6, boxShadow: '0 24px 64px rgba(214,58,122,0.13)' }}
                className="relative bg-white p-10 transition-all duration-500 group"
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

                <div className="w-16 h-16 bg-bg rounded-2xl flex items-center justify-center text-primary mb-8 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                  {pillar.icon}
                </div>
                <div className="text-gold font-bold text-[10px] uppercase tracking-[0.2em] mb-4">
                  Pillar 0{i + 1}
                </div>
                <h3 className="text-2xl font-bold text-text mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>{pillar.title}</h3>
                <p className="font-body text-sm text-muted leading-relaxed" style={{ fontWeight: 300 }}>{pillar.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          IMPACT STATS
          ═══════════════════════════════════════════ */}
      <section className="py-20 bg-[#1a1a2e]">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            <AnimatedCounter target={15} suffix="+" label="Women Trained" />
            <AnimatedCounter target={200} suffix="+" label="Children Served" />
            <AnimatedCounter target={1} suffix="" label="Salon Open" />
            <AnimatedCounter target={3} suffix="" label="Pillars of Impact" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          OUR VISION
          ═══════════════════════════════════════════ */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-6 text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Rocket className="w-14 h-14 text-gold mx-auto mb-10" />
            <h2 className="text-3xl md:text-4xl font-heading font-black text-text mb-8">Our Vision</h2>
            <p className="text-xl md:text-2xl font-body text-muted leading-relaxed mb-8">
              Minnie Miss is not just one salon. It is the first step in a larger chain of child-centred businesses that will expand across Kenya and beyond — each one creating jobs, healing lives, and bringing joy to communities.
            </p>
            <p className="text-lg font-body text-muted leading-relaxed">
              Future expansions will include additional child-friendly activities and services beyond hair and beauty.
            </p>
            <div className="w-24 h-1 bg-gold mx-auto mt-12" />
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          PARTNER WITH US
          ═══════════════════════════════════════════ */}
      <section id="partners-contact" className="py-24 md:py-32 bg-[#1a1a2e] text-white">
        <div className="container mx-auto px-6">
          {/* Intro */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-heading font-black text-gold-light mb-8">Partner With Us</h2>
            <p className="text-lg font-body text-gray-300 leading-relaxed">
              We are looking for donors, corporate partners, NGOs, and individuals who share our vision of a Kenya where every survivor has a second chance and every child has a safe, joyful space to thrive.
            </p>
          </motion.div>

          {/* Partnership Types Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {partnerships.map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -2 }}
                className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-all duration-300 group"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 bg-gold/20 rounded-xl flex items-center justify-center text-gold-light">
                    {p.icon}
                  </div>
                  <h3 className="text-xl font-heading font-bold text-gold-light flex-grow">{p.title}</h3>
                  <ChevronRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="font-body text-gray-400 leading-relaxed">{p.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Contact Details */}
          <div className="mt-24 text-center space-y-8">
            <h3 className="text-3xl font-heading font-bold mb-10">Get in Touch</h3>
            <p className="text-lg font-body text-gray-400 max-w-xl mx-auto mb-10">
              To learn more about partnering with Minnie Miss or supporting our mission, please reach out to us.
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-10">
              <a
                href="mailto:hello@minniemisssalon.co.ke"
                className="flex items-center gap-4 text-xl font-body hover:text-gold-light transition-colors"
              >
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <span>hello@minniemisssalon.co.ke</span>
              </a>
              <a
                href="tel:+254726875953"
                className="flex items-center gap-4 text-xl font-body hover:text-gold-light transition-colors"
              >
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <span>+254 726 875 953</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CLOSING TAGLINE
          ═══════════════════════════════════════════ */}
      <section className="py-20 bg-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-gold/5" />
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-2xl md:text-3xl font-heading font-black italic text-primary relative z-10 px-6"
        >
          &ldquo;Where little queens are pampered — and young women find their wings.&rdquo;
        </motion.p>
      </section>
    </motion.div>
  );
};

export default Partners;

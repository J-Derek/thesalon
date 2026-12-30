import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Heart, Star, Globe, Sparkles, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import salonAbout from '../assets/salon-about.webp';

const VALUES = [
  {
    name: 'Safety',
    icon: Shield,
    desc: 'Every tool, comb, and product is gentle, hygienic, and chosen for young hair and nails.',
  },
  {
    name: 'Comfort',
    icon: Heart,
    desc: 'We move at your child’s pace so even nervous first-timers feel calm and respected.',
  },
  {
    name: 'Joy',
    icon: Sparkles,
    desc: 'We want every visit to feel like a bright, celebratory moment she looks forward to.',
  },
  {
    name: 'Inclusivity',
    icon: Globe,
    desc: 'Every curl, coil, texture, and family is warmly welcomed inside our Kilimani studio.',
  },
  {
    name: 'Affordability',
    icon: Star,
    desc: 'Thoughtful, boutique care priced fairly for Nairobi families.',
  },
];

const About = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-surface pt-24 md:pt-28"
    >
      <SEO
        title="Our Story & Values"
        description="Learn how Minnie Miss Spa & Salon was built in Nairobi to give girls aged 2–12 a calm, joyful, child-friendly grooming experience."
        path="/about"
      />

      {/* Our Story */}
      <section className="py-16 md:py-24 max-w-6xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-6">
          <div className="aspect-square rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(30,24,40,0.1)] border border-border bg-bg">
            <img
              src={salonAbout}
              width={1000}
              height={1000}
              alt="Inside Minnie Miss: pink polka-dot walls, cat-face chairs and the nail table"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            About Minnie Miss
          </p>
          <h1 className="text-4xl sm:text-5xl font-heading font-bold text-text leading-tight">
            Our Story
          </h1>
          <blockquote className="text-xl sm:text-2xl font-heading font-semibold text-primary leading-snug border-l-2 border-gold pl-5 py-1">
            &ldquo;Every little girl deserves a space where she feels seen, celebrated, and completely at ease.&rdquo;
          </blockquote>
          <p className="text-base text-muted leading-relaxed">
            Minnie Miss Spa &amp; Salon grew from a simple observation in Nairobi: there were very few
            truly child-friendly salons where girls could enjoy thoughtful hair care and mini spa
            treats without long adult queues, harsh products, or rushed styling.
          </p>
          <p className="text-base text-muted leading-relaxed">
            So we built a brighter, gentler alternative. From kid-sized pink chairs and plush comfort
            buddies to patient stylists who take their time, everything here is shaped around little
            queens, while giving young women training and steady work.
          </p>
          <div className="pt-3 flex flex-wrap gap-3">
            <Link to="/book" className="btn-primary">
              Book Her Visit
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link to="/partners" className="btn-outline">
              Our Impact Mission
            </Link>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-polka py-16 md:py-24 text-white">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80 mb-5">
            Our Mission
          </p>
          <blockquote className="text-2xl sm:text-4xl font-heading font-bold leading-snug">
            &ldquo;To create an affordable, gentle, and joyful space where little girls build
            confidence, celebrate their natural beauty, and love being cared for.&rdquo;
          </blockquote>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 md:py-24 bg-bg">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-3">
              What Guides Us
            </p>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-text">Our Values</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.name} className="card-editorial p-6 flex flex-col">
                  <div className="w-11 h-11 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-heading font-bold text-text mb-2">{value.name}</h3>
                  <p className="text-sm text-muted leading-relaxed">{value.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Appointment Only */}
      <section className="py-16 md:py-20 bg-surface">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-bg-tint rounded-3xl p-8 sm:p-12 border border-border">
          <div className="md:col-span-5">
            <h2 className="text-3xl font-heading font-bold text-text mb-4">
              Why Appointment Only?
            </h2>
            <div className="w-16 h-1 bg-gold rounded-full" />
          </div>
          <p className="md:col-span-7 text-base sm:text-lg text-muted leading-relaxed">
            Your daughter deserves our calm, undivided attention from the moment she walks through
            the door. Scheduling by appointment eliminates crowded waiting rooms and rushed
            braiding — turning every visit into a peaceful, personal ritual.
          </p>
        </div>
      </section>
    </motion.div>
  );
};

export default About;

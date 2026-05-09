import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Briefcase, Heart, Users, Target, Rocket, Mail, Phone, ChevronRight, AlertCircle } from 'lucide-react';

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
      desc: "Our salon environment is intentionally designed as a healing space. Staff interact with children and families in a warm, joyful setting — a daily reminder that there is beauty, love, and joy still to be experienced."
    },
    {
      title: "Community Impact",
      icon: <Users className="w-8 h-8" />,
      desc: "By filling the market gap for child-friendly, affordable grooming spaces, Mini Miss serves the wider community while simultaneously creating a social enterprise that is self-sustaining and scalable."
    }
  ];

  const partnerships = [
    { title: "Financial Donations", desc: "Support training programs, purchase of specialized salon equipment, and facility expansion." },
    { title: "Corporate Sponsorships", desc: "CSR partnerships to fund vocational scholarships and community outreach events." },
    { title: "Skills & Mentorship", desc: "Share your business, wellness, or technical expertise with our staff and management team." },
    { title: "Referral Partnerships", desc: "Work with us as an NGO, school, or hospital to refer survivors for training or children for joy." }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-white min-h-screen pt-20"
    >
      {/* Disclaimer Banner */}
      <div className="bg-primary/10 py-3 text-center border-b border-primary/20">
        <div className="container mx-auto px-6 flex items-center justify-center gap-2 text-sm font-body text-primary font-bold">
          <AlertCircle className="w-4 h-4" />
          <span>This page is intended for donors and partners. For appointments, visit our <Link to="/" className="underline hover:text-primary-dark">main site</Link>.</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-[#1a1a2e] text-white py-32 relative overflow-hidden">
        {/* Subtle Gold Accents */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gold/5 -skew-x-12 transform translate-x-1/4" />
        
        <div className="container mx-auto px-6 relative z-10 max-w-5xl">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-heading font-black mb-8"
          >
            More Than <br className="hidden md:block" /> a Salon
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-xl md:text-2xl font-body text-gray-300 leading-relaxed max-w-3xl"
          >
            Mini Miss Spa & Salon is more than a place where children get their hair done. It is a carefully designed ecosystem of healing, opportunity, and hope rooted in the heart of Kenya.
          </motion.p>
        </div>
      </section>

      {/* The Problem Section */}
      <section className="py-24 container mx-auto px-6 border-b border-gray-100">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <div className="bg-bg p-12 rounded-[3rem] border border-border">
            <h2 className="text-3xl font-heading font-black text-text mb-6 uppercase tracking-tight">The Problem We Are Solving</h2>
            <div className="w-20 h-1.5 bg-gold mb-10" />
            
            <div className="aspect-[4/3] rounded-3xl overflow-hidden mb-10 shadow-lg">
              <img 
                src="https://images.pexels.com/photos/18790491/pexels-photo-18790491.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=600" 
                alt="Mini Miss Partners - Empowering through beauty"
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => { e.target.src = 'https://placehold.co/600x400/FFF0F5/D63A7A?text=Mini+Miss'; }}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-6 bg-white rounded-2xl shadow-sm">
                <Target className="w-8 h-8 text-primary shrink-0" />
                <p className="font-body text-text font-bold text-lg">Survivors of childhood sexual violence face enormous barriers to reintegration.</p>
              </div>
              <div className="flex items-start gap-4 p-6 bg-white rounded-2xl shadow-sm">
                <Target className="w-8 h-8 text-primary shrink-0" />
                <p className="font-body text-text font-bold text-lg">Trauma and stigma locked many out of the education system.</p>
              </div>
            </div>
          </div>
          <div className="font-body text-muted text-lg leading-relaxed space-y-6 pt-4">
            <p>
              In Kenya and across the region, girls who have survived childhood sexual violence often find themselves locked out of the education system due to trauma, stigma, and recent changes in the education curriculum.
            </p>
            <p>
              At the same time, there is a significant gap in the market for comfortable, affordable, child-friendly grooming spaces where children can feel safe and celebrated.
            </p>
          </div>
        </div>
      </section>

      {/* Our Solution Section */}
      <section className="bg-primary py-24 text-white">
        <div className="container mx-auto px-6 text-center max-w-4xl">
          <h2 className="text-2xl font-body font-bold tracking-[0.3em] uppercase mb-10 text-primary-light">Our Solution</h2>
          <p className="text-3xl md:text-5xl font-heading font-bold leading-tight">
            "Mini Miss bridges these two realities. By training and employing survivors as service providers, we create pathways back into society with dignity, purpose, and pride."
          </p>
        </div>
      </section>

      {/* Three Pillars Section */}
      <section className="py-24 bg-bg">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-heading font-black text-text text-center mb-20">Our Three Pillars</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {pillars.map((pillar, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.8 }}
                whileHover={{ y: -4 }}
                className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-border group hover:border-primary transition-all duration-500"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-8 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                  {pillar.icon}
                </div>
                <div className="text-gold font-bold text-sm uppercase tracking-widest mb-4">Pillar 0{i+1}</div>
                <h3 className="text-2xl font-heading font-bold text-text mb-4">{pillar.title}</h3>
                <p className="font-body text-muted leading-relaxed">{pillar.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Vision Section */}
      <section className="py-24 container mx-auto px-6 text-center max-w-4xl">
        <Rocket className="w-16 h-16 text-gold mx-auto mb-10" />
        <h2 className="text-4xl md:text-5xl font-heading font-black text-text mb-10 italic">
          "Mini Miss is not just one salon. It is the first step in a larger chain of child-centred businesses that will expand across Kenya and beyond."
        </h2>
        <div className="w-24 h-1 bg-gold mx-auto" />
      </section>

      {/* Partner With Us Section */}
      <section className="py-24 bg-[#1a1a2e] text-white">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-heading font-black text-center mb-20 text-gold-light">Partner With Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {partnerships.map((p, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-colors group">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-heading font-bold text-gold-light">{p.title}</h3>
                  <ChevronRight className="w-6 h-6 text-primary group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="font-body text-gray-400 text-lg leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-24 text-center space-y-8">
            <h3 className="text-3xl font-heading font-bold mb-10">Get in touch to learn more</h3>
            <div className="flex flex-col md:flex-row items-center justify-center gap-10">
              <div className="flex items-center gap-4 text-xl font-body">
                <Mail className="w-8 h-8 text-primary" />
                <span>hello@minimisssalon.co.ke</span>
              </div>
              <div className="flex items-center gap-4 text-xl font-body">
                <Phone className="w-8 h-8 text-primary" />
                <span>+254 700 000 000</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Footer Tagline */}
      <section className="py-20 bg-white text-center">
        <p className="text-2xl md:text-3xl font-heading font-black italic text-primary">
          “Where little queens are pampered — and young women find their wings.”
        </p>
      </section>
    </motion.div>
  );
};

export default Partners;

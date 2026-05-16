import { motion } from 'framer-motion';
import { Shield, Heart, Star, Globe, Sparkles } from 'lucide-react';

const About = () => {
  const values = [
    { name: "Safety", icon: <Shield className="w-8 h-8" />, desc: "Every product and technique we use is child-safe and gentle." },
    { name: "Comfort", icon: <Heart className="w-8 h-8" />, desc: "We move at your child’s pace, always ensuring a relaxed visit." },
    { name: "Joy", icon: <Sparkles className="w-8 h-8" />, desc: "We want every visit to feel like a magical celebration." },
    { name: "Inclusivity", icon: <Globe className="w-8 h-8" />, desc: "Every hair type, every child, every background is welcome here." },
    { name: "Affordability", icon: <Star className="w-8 h-8" />, desc: "Luxury grooming should be accessible for every family." }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20 bg-white"
    >
      {/* Our Story */}
      <section className="py-24 container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <motion.div
          whileInView={{ opacity: 1, x: 0 }}
          initial={{ opacity: 0, x: -30 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="relative z-10 aspect-square rounded-[3rem] overflow-hidden shadow-2xl">
            <img 
              src="https://images.pexels.com/photos/18069154/pexels-photo-18069154.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=600" 
              alt="Minnie Miss Story - Happy girl with natural hair"
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => { e.target.src = 'https://placehold.co/600x400/FFF0F5/D63A7A?text=Minnie+Miss'; }}
            />
          </div>
          {/* Decorative Gold Elements */}
          <div className="absolute -top-6 -left-6 w-32 h-32 bg-gold/10 rounded-full blur-2xl -z-10" />
          <div className="absolute -bottom-10 -right-10 text-gold/20 text-[10rem] font-serif leading-none -z-10">
            “
          </div>
        </motion.div>

        <motion.div
          whileInView={{ opacity: 1, x: 0 }}
          initial={{ opacity: 0, x: 30 }}
          viewport={{ once: true }}
          className="space-y-6 font-body text-muted text-lg leading-relaxed"
        >
          <h2 className="text-3xl font-heading font-bold text-text mb-4">Our Story</h2>
          <blockquote className="text-2xl font-heading font-black italic text-primary leading-tight mb-8">
            "Every little girl deserves a space where she feels seen, celebrated, and completely at ease."
          </blockquote>
          <p>
            Minnie Miss Spa & Salon was born from a simple but powerful belief — that every little girl deserves a space where she feels seen, celebrated, and completely at ease. We looked around and saw a gap in Kenya: there were very few truly child-friendly spaces where kids could enjoy quality grooming in a safe, comfortable, and joyful environment.
          </p>
          <p>
            So we built one. Minnie Miss is designed from the ground up with little ones in mind — from our cosy, cheerful interiors to our gentle, patient staff who are passionate about making every child’s visit a highlight of their week.
          </p>
        </motion.div>
      </section>

      {/* Our Mission */}
      <section className="bg-primary py-24 text-white text-center relative overflow-hidden">
        {/* Decorative Circle */}
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <h2 className="text-2xl font-body font-bold tracking-widest uppercase mb-8 text-primary-light">Our Mission</h2>
          <blockquote className="text-3xl md:text-5xl font-heading font-black max-w-4xl mx-auto leading-tight italic">
            "To create an affordable, luxurious, and child-friendly space where little girls can build confidence, feel beautiful, and experience the joy of being truly pampered."
          </blockquote>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-24 bg-bg">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-heading font-black text-text text-center mb-16">Our Values</h2>
          
          <div className="flex overflow-x-auto lg:grid lg:grid-cols-5 gap-6 pb-8 snap-x no-scrollbar">
            {values.map((value, index) => (
              <motion.div
                key={index}
                whileInView={{ opacity: 1, scale: 1 }}
                initial={{ opacity: 0, scale: 0.9 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="min-w-[280px] lg:min-w-0 bg-white p-8 rounded-[2rem] shadow-sm snap-center border border-border transition-all duration-300"
              >
                <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6">
                  {value.icon}
                </div>
                <h3 className="text-2xl font-heading font-bold text-text mb-3">{value.name}</h3>
                <p className="font-body text-muted leading-relaxed">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Appointment Only? */}
      <section className="py-24 container mx-auto px-6 bg-bg/50 rounded-[3rem] my-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-heading font-black text-text mb-6">Why Appointment Only?</h2>
            <div className="w-20 h-2 bg-gold" />
          </div>
          <div className="font-body text-muted text-xl leading-relaxed">
            <p>
              We are an appointment-only salon because we believe your little one deserves our full, undivided attention from the moment she walks through our doors. No long waits, no rushing — just a relaxed, personal experience tailored just for her.
            </p>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default About;

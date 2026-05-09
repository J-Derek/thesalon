import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Scissors, Wind, Leaf, Sparkles, Star, Hand, Footprints, Crown, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const hairServices = [
  { name: "Braids & Plaits", icon: <Scissors className="w-6 h-6" />, desc: "Beautiful, neat braids and plaits styled with love. From classic cornrows to creative patterns.", price: "KSh 1,500" },
  { name: "Blowouts & Straightening", icon: <Wind className="w-6 h-6" />, desc: "Smooth, silky blowouts using gentle techniques and child-safe products.", price: "KSh 1,200" },
  { name: "Haircuts & Trims", icon: <Scissors className="w-6 h-6" />, desc: "Fresh, neat trims and cuts. Our stylists are experienced and patient with even the most wiggly little ones!", price: "KSh 1,000" },
  { name: "Natural Hair Styling", icon: <Leaf className="w-6 h-6" />, desc: "Celebrating and nurturing natural hair with protective styles using gentle, nourishing products.", price: "KSh 1,500" },
  { name: "Updos & Special Occasion", icon: <Sparkles className="w-6 h-6" />, desc: "Magical updos for parties, graduations, and special events. Make her feel like the star she is.", price: "KSh 2,500" },
];

const maniPediServices = [
  { name: "Mini Manicure", icon: <Hand className="w-6 h-6" />, desc: "Relaxing hand soak, nail shaping, and a pop of colour in her favourite shade.", price: "KSh 800" },
  { name: "Mini Pedicure", icon: <Footprints className="w-6 h-6" />, desc: "Warm foot soak, nail care, and a fun colour finish. She'll be showing off her toes all day!", price: "KSh 1,000" },
  { name: "Mani-Pedi Combo", icon: <Crown className="w-6 h-6" />, desc: "The full royal treatment — both manicure and pedicure for the ultimate Mini Miss experience!", price: "KSh 1,500" },
];

const ServiceCard = ({ service, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1, duration: 0.5 }}
    whileHover={{ y: -4 }}
    className="bg-white border-2 border-border p-8 rounded-[2rem] relative group hover:shadow-xl hover:border-primary/30 transition-all duration-300"
  >
    <div className="w-14 h-14 bg-bg rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
      {service.icon}
    </div>
    <h3 className="text-2xl font-heading font-bold text-text mb-3">{service.name}</h3>
    <p className="font-body text-muted leading-relaxed mb-6">{service.desc}</p>
    <div className="inline-block bg-gold/10 text-gold-dark font-body font-bold px-4 py-1 rounded-full text-sm">
      Starting from {service.price}
    </div>
    <div className="absolute top-4 right-4 text-gold/20 group-hover:text-gold transition-colors">
      <Star className="w-6 h-6" />
    </div>
  </motion.div>
);

const Services = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24 bg-bg"
    >
      {/* Page Hero */}
      <section className="container mx-auto px-6 text-center mb-20">
        <motion.h1 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl md:text-7xl font-heading font-black text-text mb-6"
        >
          Our Services
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xl font-body text-muted max-w-2xl mx-auto"
        >
          Every service is designed with your little one's comfort and joy in mind. 
          We use gentle techniques and child-safe products for a magical experience.
        </motion.p>
      </section>

      {/* Hair Services */}
      <section className="container mx-auto px-6 mb-24">
        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 bg-primary/10 rounded-xl text-primary">
            <Scissors className="w-8 h-8" />
          </div>
          <h2 className="text-4xl font-heading font-bold text-text">Hair Services</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {hairServices.map((service, index) => (
            <ServiceCard key={index} service={service} index={index} />
          ))}
        </div>
      </section>

      {/* Mani-Pedi Services */}
      <section className="container mx-auto px-6 mb-24">
        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 bg-gold/10 rounded-xl text-gold">
            <Star className="w-8 h-8" />
          </div>
          <h2 className="text-4xl font-heading font-bold text-text">Mani-Pedi</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {maniPediServices.map((service, index) => (
            <ServiceCard key={index} service={service} index={index} />
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container mx-auto px-6 text-center">
        <div className="bg-white p-12 rounded-[3rem] border-2 border-dashed border-primary/20 max-w-4xl mx-auto">
          <p className="text-2xl font-heading font-bold text-text mb-8">Love what you see? Book an appointment</p>
          <Link to="/book">
            <motion.button 
              whileTap={{ scale: 0.97 }}
              className="btn-primary flex items-center gap-3 mx-auto px-10 py-4 text-xl"
            >
              Book Now <ArrowRight className="w-6 h-6" />
            </motion.button>
          </Link>
        </div>
      </section>
    </motion.div>
  );
};

export default Services;

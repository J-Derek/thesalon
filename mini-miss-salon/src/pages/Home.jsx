import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Heart, Diamond, Calendar, ArrowRight, Star } from 'lucide-react';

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
              Welcome to Mini Miss Spa & Salon, Kenya's most magical space designed just for little girls.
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

          {/* Image Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="order-1 lg:order-2 relative"
          >
            <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl">
              <img
                src="https://plus.unsplash.com/premium_photo-1664303457996-b9182eac103a?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                alt="Mini Miss Spa Hero - Premium African hair styling"
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => { e.target.src = 'https://placehold.co/600x400/FFF0F5/D63A7A?text=Mini+Miss'; }}
              />
              {/* Floating Badge */}
              <div className="absolute top-6 right-6 bg-white py-3 px-6 rounded-full shadow-xl flex items-center gap-2">
                <Crown className="w-5 h-5 text-gold" />
                <span className="font-body font-bold text-text text-sm">By Appointment Only</span>
              </div>
            </div>
            {/* Decorative Gold Frame */}
            <div className="absolute -top-4 -left-4 w-24 h-24 border-t-4 border-l-4 border-gold rounded-tl-[2rem] -z-10" />
            <div className="absolute -bottom-4 -right-4 w-24 h-24 border-b-4 border-r-4 border-gold rounded-br-[2rem] -z-10" />
          </motion.div>
        </div>
      </section>

      {/* Why Mini Miss Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <motion.div
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 30 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-heading font-black text-text mb-4">Why Mini Miss?</h2>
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
                whileHover={{ y: -4 }}
                className="p-8 bg-bg border border-border rounded-[2rem] hover:shadow-xl transition-all duration-300 group"
              >
                <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-primary shadow-sm mb-6 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-heading font-bold text-text mb-3">{feature.title}</h3>
                <p className="font-body text-muted leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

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
              { name: "Braids & Plaits", price: "KSh 1,500", img: "https://images.pexels.com/photos/16193016/pexels-photo-16193016/free-photo-of-a-young-girl-doing-pigtails.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500" },
              { name: "Blowouts", price: "KSh 1,200", img: "https://images.pexels.com/photos/18069154/pexels-photo-18069154.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500" },
              { name: "Mini Manicure", price: "KSh 800", img: "https://images.pexels.com/photos/7607813/pexels-photo-7607813.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500" },
              { name: "Mini Pedicure", price: "KSh 1,000", img: "https://images.pexels.com/photos/6310631/pexels-photo-6310631.jpeg?auto=compress&cs=tinysrgb&w=500&dpr=1" }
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
                  onError={(e) => { e.target.src = 'https://placehold.co/600x400/FFF0F5/D63A7A?text=Mini+Miss'; }}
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

      {/* Gallery Strip */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-6 mb-12">
          <h2 className="text-4xl md:text-5xl font-heading font-black text-text text-center">A Glimpse of the Magic</h2>
        </div>

        {/* Masonry feel grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-4">
          {[
            "https://images.pexels.com/photos/17355155/pexels-photo-17355155.jpeg?auto=compress&cs=tinysrgb&w=600",
            "https://images.pexels.com/photos/14421111/pexels-photo-14421111.jpeg?auto=compress&cs=tinysrgb&w=600",
            "https://images.unsplash.com/photo-1595959183082-7b570b7e08e2?q=80&w=600&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1596462502278-27bfdc4033c8?q=80&w=600&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1532911557891-d12f6b98dddc?q=80&w=600&auto=format&fit=crop",
            "https://images.pexels.com/photos/18069189/pexels-photo-18069189.jpeg?auto=compress&cs=tinysrgb&w=600",
            "https://images.pexels.com/photos/4671331/pexels-photo-4671331.jpeg?auto=compress&cs=tinysrgb&w=600",
            "https://images.pexels.com/photos/18790491/pexels-photo-18790491.jpeg?auto=compress&cs=tinysrgb&w=600"
          ].map((src, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.05, zIndex: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className={cn(
                "rounded-3xl overflow-hidden shadow-md cursor-pointer",
                i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"
              )}
            >
              <img
                src={src}
                alt={`Gallery ${i}`}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => { e.target.src = 'https://placehold.co/600x400/FFF0F5/D63A7A?text=Mini+Miss'; }}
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

// Re-defining Crown if needed or importing
import { Crown } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default Home;

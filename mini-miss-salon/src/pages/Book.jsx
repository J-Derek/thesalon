import { motion } from 'framer-motion';
import { Phone, Mail, MessageCircle, Clock, MapPin, Send, Star } from 'lucide-react';
import { InstagramIcon, FacebookIcon } from '../components/SocialIcons';

const Book = () => {
  const services = [
    "Braids & Plaits",
    "Blowouts & Straightening",
    "Haircuts & Trims",
    "Natural Hair Styling",
    "Updos & Special Occasion",
    "Mini Manicure",
    "Mini Pedicure",
    "Mani-Pedi Combo"
  ];

  const openingHours = [
    { day: "Monday – Friday", hours: "9:00 AM – 6:00 PM" },
    { day: "Saturday", hours: "9:00 AM – 5:00 PM" },
    { day: "Sunday", hours: "Closed" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24 bg-bg"
    >
      <div className="container mx-auto px-6">
        {/* Page Header */}
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-7xl font-heading font-black text-text mb-6">Book an Appointment</h1>
          <p className="text-xl font-body text-muted max-w-2xl mx-auto">
            We’d love to welcome your little queen to Mini Miss! Bookings are by appointment only to ensure every child gets the very best experience.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Left: Contact Info */}
          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-12"
          >
            {/* Contact Details */}
            <div className="space-y-6">
              <h2 className="text-3xl font-heading font-bold text-text mb-8">Get In Touch</h2>
              
              <div className="flex items-center gap-4 text-lg font-body group">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-colors">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-muted text-sm font-bold uppercase tracking-wider">Phone</p>
                  <p className="text-text font-bold">+254 700 000 000</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-lg font-body group">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-muted text-sm font-bold uppercase tracking-wider">Email</p>
                  <p className="text-text font-bold">hello@minimisssalon.co.ke</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-lg font-body group">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-green-500 shadow-sm group-hover:bg-green-500 group-hover:text-white transition-colors">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-muted text-sm font-bold uppercase tracking-wider">WhatsApp</p>
                  <p className="text-text font-bold">+254 700 000 000</p>
                </div>
              </div>

              <div className="flex items-center gap-6 pt-4">
                <a href="#" className="flex items-center gap-2 text-primary font-bold font-body hover:translate-x-1 transition-transform">
                  <InstagramIcon className="w-6 h-6" /> Instagram
                </a>
                <a href="#" className="flex items-center gap-2 text-primary font-bold font-body hover:translate-x-1 transition-transform">
                  <FacebookIcon className="w-6 h-6" /> Facebook
                </a>
              </div>
            </div>

            {/* Opening Hours */}
            <div className="p-8 bg-white rounded-[2rem] shadow-sm border border-border">
              <div className="flex items-center gap-3 mb-6">
                <Clock className="w-6 h-6 text-gold" />
                <h3 className="text-2xl font-heading font-bold text-text">Opening Hours</h3>
              </div>
              <div className="space-y-4">
                {openingHours.map((item, i) => (
                  <div key={i} className="flex justify-between font-body py-2 border-b border-bg last:border-0">
                    <span className="font-bold text-text">{item.day}</span>
                    <span className="text-muted">{item.hours}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="aspect-video bg-white rounded-[2rem] border-2 border-dashed border-gold/30 flex flex-col items-center justify-center text-center p-8">
              <MapPin className="w-12 h-12 text-gold mb-4" />
              <h3 className="text-xl font-heading font-bold text-text mb-2">Kilimani, Nairobi</h3>
              <p className="font-body text-muted">Argwings Kodhek Road, Near Yaya Centre</p>
            </div>
          </motion.div>

          {/* Right: Booking Form */}
          <motion.div
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-10 rounded-[3rem] shadow-xl border border-border relative overflow-hidden"
          >
            {/* Decorative Sparkles */}
            <div className="absolute -top-10 -right-10 text-gold/5 w-40 h-40">
              <Star className="w-full h-full fill-current" />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="parentName" className="font-body font-bold text-text text-sm uppercase tracking-wider">Parent's Name</label>
                  <input type="text" id="parentName" className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" placeholder="Your full name" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="contactNumber" className="font-body font-bold text-text text-sm uppercase tracking-wider">Contact Number</label>
                  <input type="tel" id="contactNumber" className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" placeholder="+254 --- --- ---" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="childName" className="font-body font-bold text-text text-sm uppercase tracking-wider">Child's Name</label>
                  <input type="text" id="childName" className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" placeholder="Her name" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="childAge" className="font-body font-bold text-text text-sm uppercase tracking-wider">Child's Age</label>
                  <input type="number" id="childAge" className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" placeholder="e.g. 5" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-body font-bold text-text text-sm uppercase tracking-wider">Service Required</label>
                <select className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors appearance-none font-body">
                  <option value="">Select a service...</option>
                  {services.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="font-body font-bold text-text text-sm uppercase tracking-wider">Preferred Date</label>
                  <input type="date" className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" />
                </div>
                <div className="space-y-2">
                  <label className="font-body font-bold text-text text-sm uppercase tracking-wider">Preferred Time</label>
                  <input type="time" className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="notes" className="font-body font-bold text-text text-sm uppercase tracking-wider">Special Notes (Optional)</label>
                <textarea id="notes" rows="4" className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body resize-none" placeholder="Any special needs or favorite characters?" />
              </div>

              <motion.button 
                whileTap={{ scale: 0.97 }}
                className="btn-primary w-full py-5 text-xl flex items-center justify-center gap-3 mt-4"
              >
                Request Appointment <Send className="w-5 h-5" />
              </motion.button>

              <p className="text-center font-body text-muted text-sm mt-4">
                We’ll confirm your appointment via WhatsApp or call within 24 hours.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default Book;

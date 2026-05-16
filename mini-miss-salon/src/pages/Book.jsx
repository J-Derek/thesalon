import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';
import { Phone, Mail, MessageCircle, Clock, MapPin, Send, Star, ArrowLeft, CheckCircle2, X } from 'lucide-react';
import { InstagramIcon, FacebookIcon } from '../components/SocialIcons';
import { cn } from '../lib/utils';

const Book = () => {
  const [step, setStep] = useState('form'); // 'form' | 'summary' | 'success'
  const [formData, setFormData] = useState({
    parentName: '',
    childName: '',
    childAge: '',
    selectedServices: [],
    date: '',
    time: '',
    contactNumber: '',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  const services = [
    { id: 'braids', name: "Braids & Plaits" },
    { id: 'blowout', name: "Blowout & Straightening" },
    { id: 'haircut', name: "Haircut & Trim" },
    { id: 'natural', name: "Natural Hair Styling" },
    { id: 'updo', name: "Updo & Special Occasion" },
    { id: 'mani', name: "Mini Manicure" },
    { id: 'pedi', name: "Mini Pedicure" },
    { id: 'combo', name: "Mani-Pedi Combo" }
  ];

  const openingHours = [
    { day: "Monday – Friday", hours: "9:00 AM – 6:00 PM", range: [9, 18] },
    { day: "Saturday", hours: "9:00 AM – 5:00 PM", range: [9, 17] },
    { day: "Sunday", hours: "Closed", range: [0, 0] }
  ];

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
    if (errors[id]) setErrors(prev => ({ ...prev, [id]: null }));
  };

  const toggleService = (serviceName) => {
    setFormData(prev => {
      const isSelected = prev.selectedServices.includes(serviceName);
      if (isSelected) {
        return { ...prev, selectedServices: prev.selectedServices.filter(s => s !== serviceName) };
      } else {
        return { ...prev, selectedServices: [...prev.selectedServices, serviceName] };
      }
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.date) newErrors.date = "Please pick a date";
    
    if (formData.date) {
      const selectedDate = new Date(formData.date);
      const day = selectedDate.getDay();
      
      if (day === 0) { // Sunday
        newErrors.date = "Minnie Miss is resting on Sundays! 🌸";
      }

      if (formData.time) {
        const [hours, minutes] = formData.time.split(':').map(Number);
        const hourDecimal = hours + minutes / 60;
        
        const isSaturday = day === 6;
        const limit = isSaturday ? 17 : 18; // 5pm Sat, 6pm Weekdays
        
        if (hourDecimal < 9 || hourDecimal > limit) {
          newErrors.time = `We're open 9 AM – ${limit > 12 ? limit - 12 : limit} ${limit >= 12 ? 'PM' : 'AM'}`;
        }
      }
    }

    if (formData.selectedServices.length === 0) {
      newErrors.services = "Please select at least one service";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validate()) {
      setStep('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const formatTime12h = (timeStr) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 || 12;
    return `${displayH}:${minutes} ${ampm}`;
  };

  const handleConfirm = () => {
    const { parentName, childName, childAge, selectedServices, date, time, contactNumber } = formData;
    
    const formattedDate = new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const formattedTime = formatTime12h(time);
    const servicesList = selectedServices.map(s => `  • ${s}`).join('\n');

    // Emoji-safe message template
    const message = `*MINNIE MISS BOOKING REQUEST*

Parent: ${parentName}
Child: ${childName}, Age ${childAge}
Services:
${selectedServices.map(s => `  - ${s}`).join('\n')}
Date: ${formattedDate}
Time: ${formattedTime}
Contact: ${contactNumber}

Please confirm this slot. Thank you!`;

    // Strict URI encoding for emojis
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/254726875953?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    setStep('success');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24 bg-bg min-h-screen"
    >
      <div className="container mx-auto px-6">
        <AnimatePresence mode="wait">
          {step === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Page Header */}
              <div className="text-center mb-16">
                <h1 className="text-5xl md:text-7xl font-heading font-black text-text mb-6">Book an Appointment</h1>
                <p className="text-xl font-body text-muted max-w-2xl mx-auto">
                  Treat your little queen to a magical day at Minnie Miss. Select your services and preferred time below.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                {/* Left: Contact Info & Hours */}
                <div className="space-y-12">
                  <div className="p-8 bg-white rounded-[2rem] shadow-sm border border-border">
                    <div className="flex items-center gap-3 mb-6">
                      <Clock className="w-6 h-6 text-gold" />
                      <h3 className="text-2xl font-heading font-bold text-text">Opening Hours</h3>
                    </div>
                    <div className="space-y-4">
                      {openingHours.map((item, i) => (
                        <div key={i} className="flex justify-between font-body py-2 border-b border-bg last:border-0">
                          <span className="font-bold text-text">{item.day}</span>
                          <span className={cn("text-muted", item.hours === 'Closed' && "text-primary font-bold")}>{item.hours}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h2 className="text-3xl font-heading font-bold text-text mb-8">Quick Contact</h2>
                    <div className="flex items-center gap-4 text-lg font-body group">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-colors">
                        <Phone className="w-5 h-5" />
                      </div>
                      <p className="text-text font-bold">+254 726 875 953</p>
                    </div>
                    <div className="flex items-center gap-4 text-lg font-body group">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-green-500 shadow-sm group-hover:bg-green-500 group-hover:text-white transition-colors">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <p className="text-text font-bold">+254 726 875 953</p>
                    </div>
                  </div>
                </div>

                {/* Right: Modern Booking Form */}
                <form onSubmit={handleNext} className="bg-white p-10 rounded-[3rem] shadow-xl border border-border relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 text-gold/5 w-40 h-40">
                    <Star className="w-full h-full fill-current" />
                  </div>

                  <div className="relative z-10 space-y-8">
                    {/* Parent & Contact */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="font-body font-bold text-text text-xs uppercase tracking-widest">Parent's Name</label>
                        <input required type="text" id="parentName" value={formData.parentName} onChange={handleInputChange} className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" placeholder="e.g. Ashley Akechi" />
                      </div>
                      <div className="space-y-2">
                        <label className="font-body font-bold text-text text-xs uppercase tracking-widest">Contact Number</label>
                        <input required type="tel" id="contactNumber" value={formData.contactNumber} onChange={handleInputChange} className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" placeholder="07-- --- ---" />
                      </div>
                    </div>

                    {/* Child Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="font-body font-bold text-text text-xs uppercase tracking-widest">Child's Name</label>
                        <input required type="text" id="childName" value={formData.childName} onChange={handleInputChange} className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" placeholder="Her name" />
                      </div>
                      <div className="space-y-2">
                        <label className="font-body font-bold text-text text-xs uppercase tracking-widest">Child's Age</label>
                        <input required type="number" id="childAge" value={formData.childAge} onChange={handleInputChange} className="w-full p-4 bg-bg rounded-2xl border border-border focus:outline-none focus:border-primary transition-colors font-body" placeholder="Age" />
                      </div>
                    </div>

                    {/* Multi-Select Services */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <label className="font-body font-bold text-text text-xs uppercase tracking-widest">Services Required</label>
                        {formData.selectedServices.length > 0 && (
                          <span className="text-[10px] font-black bg-primary text-white px-2 py-0.5 rounded-full uppercase tracking-tighter">
                            {formData.selectedServices.length} Selected
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {services.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => toggleService(s.name)}
                            className={cn(
                              "text-left p-4 rounded-2xl border transition-all duration-300 font-body text-sm flex items-center justify-between group",
                              formData.selectedServices.includes(s.name)
                                ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                                : "bg-bg text-text border-border hover:border-primary/50"
                            )}
                          >
                            <span className="font-semibold">{s.name}</span>
                            {formData.selectedServices.includes(s.name) ? (
                              <CheckCircle2 className="w-4 h-4 text-white" />
                            ) : (
                              <Star className="w-4 h-4 text-gold/40 group-hover:text-gold transition-colors" />
                            )}
                          </button>
                        ))}
                      </div>
                      {errors.services && <p className="text-primary text-xs font-bold mt-1">{errors.services}</p>}
                    </div>

                    {/* Date & Time with Validation */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="font-body font-bold text-text text-xs uppercase tracking-widest">Preferred Date</label>
                        <input 
                          required 
                          type="date" 
                          id="date" 
                          value={formData.date} 
                          onChange={handleInputChange} 
                          className={cn(
                            "w-full p-4 bg-bg rounded-2xl border transition-colors font-body",
                            errors.date ? "border-primary bg-primary/5" : "border-border focus:border-primary"
                          )} 
                        />
                        {errors.date && <p className="text-primary text-[10px] font-black uppercase tracking-tight">{errors.date}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="font-body font-bold text-text text-xs uppercase tracking-widest">Preferred Time</label>
                        <input 
                          required 
                          type="time" 
                          id="time" 
                          value={formData.time} 
                          onChange={handleInputChange} 
                          className={cn(
                            "w-full p-4 bg-bg rounded-2xl border transition-colors font-body",
                            errors.time ? "border-primary bg-primary/5" : "border-border focus:border-primary"
                          )} 
                        />
                        {errors.time && <p className="text-primary text-[10px] font-black uppercase tracking-tight">{errors.time}</p>}
                      </div>
                    </div>

                    <motion.button 
                      whileTap={{ scale: 0.97 }}
                      type="submit"
                      className="btn-primary w-full py-5 text-xl flex items-center justify-center gap-3 mt-4 shadow-xl shadow-primary/20"
                    >
                      Review Booking <Send className="w-5 h-5" />
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}

          {step === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-border relative overflow-hidden">
                {/* Serrated Edge Decoration (Top) */}
                <div className="absolute top-0 left-0 w-full flex justify-around opacity-20">
                  {[...Array(20)].map((_, i) => (
                    <div key={i} className="w-4 h-4 bg-primary rotate-45 -translate-y-2" />
                  ))}
                </div>

                <div className="text-center mb-10 pt-4">
                  <h2 className="text-4xl font-heading font-black text-text mb-2">Booking Summary</h2>
                  <p className="text-muted font-body">Review your royal appointment</p>
                </div>

                <div className="space-y-6 bg-bg/50 p-8 rounded-3xl border border-dashed border-primary/20 mb-10">
                  <div className="flex justify-between items-center border-b border-white pb-4">
                    <span className="text-xs font-bold text-muted uppercase tracking-widest">For</span>
                    <span className="text-lg font-heading font-bold text-text">{formData.childName} ({formData.childAge} yrs)</span>
                  </div>
                  
                  <div className="border-b border-white pb-4">
                    <span className="text-xs font-bold text-muted uppercase tracking-widest block mb-3">Services Requested</span>
                    <div className="flex flex-wrap gap-2">
                      {formData.selectedServices.map(s => (
                        <span key={s} className="px-3 py-1 bg-primary text-white text-xs font-black rounded-full uppercase tracking-tighter">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-b border-white pb-4">
                    <span className="text-xs font-bold text-muted uppercase tracking-widest">Date</span>
                    <span className="text-lg font-heading font-bold text-text">
                      {new Date(formData.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-muted uppercase tracking-widest">Time</span>
                    <span className="text-lg font-heading font-bold text-primary">
                      {formatTime12h(formData.time)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleConfirm}
                    className="btn-primary w-full py-5 text-xl flex items-center justify-center gap-3 shadow-xl shadow-primary/20"
                  >
                    Confirm & Send to WhatsApp <MessageCircle className="w-6 h-6" />
                  </motion.button>
                  <button
                    onClick={() => setStep('form')}
                    className="flex items-center justify-center gap-2 text-muted font-bold hover:text-text transition-colors py-2 text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" /> Go Back & Edit
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto text-center"
            >
              <div className="bg-white p-12 rounded-[3.5rem] shadow-xl border border-border">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-500 mx-auto mb-8">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h2 className="text-3xl font-heading font-black text-text mb-4">Request Sent!</h2>
                <p className="text-lg font-body text-muted mb-8">
                  Your request is on its way! Ashley will confirm your appointment shortly via WhatsApp.
                </p>
                <button
                  onClick={() => {
                    setStep('form');
                    setFormData({
                      parentName: '',
                      childName: '',
                      childAge: '',
                      selectedServices: [],
                      date: '',
                      time: '',
                      contactNumber: '',
                      notes: ''
                    });
                  }}
                  className="btn-outline px-8 py-3"
                >
                  Book Another
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Book;

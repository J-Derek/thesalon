import { Link } from 'react-router-dom';
import { Crown, Phone, Mail, MapPin } from 'lucide-react';
import { InstagramIcon, FacebookIcon } from './SocialIcons';

const Footer = () => {
  return (
    <footer className="bg-[#1a1a2e] text-white pt-20 pb-10 border-t-2 border-gold/30">
      <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
        {/* Column 1: Brand */}
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-2">
            <Crown className="w-8 h-8 text-primary" />
            <span className="font-heading text-2xl font-bold">Minnie Miss</span>
          </Link>
          <p className="font-body text-gray-300 leading-relaxed max-w-xs">
            Kenya's most magical space designed just for little girls. Where royalty meets fun, and every visit is a treat.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-primary transition-colors duration-300">
              <InstagramIcon className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-primary transition-colors duration-300">
              <FacebookIcon className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h4 className="font-heading text-xl font-bold mb-8 text-gold-light">Quick Links</h4>
          <ul className="space-y-4 font-body">
            <li>
              <Link to="/" className="text-gray-300 hover:text-primary transition-colors">Home</Link>
            </li>
            <li>
              <Link to="/services" className="text-gray-300 hover:text-primary transition-colors">Services</Link>
            </li>
            <li>
              <Link to="/about" className="text-gray-300 hover:text-primary transition-colors">About Us</Link>
            </li>
            <li>
              <Link to="/book" className="text-gray-300 hover:text-primary transition-colors">Book Appointment</Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Contact */}
        <div>
          <h4 className="font-heading text-xl font-bold mb-8 text-gold-light">Get In Touch</h4>
          <ul className="space-y-4 font-body text-gray-300">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary shrink-0" />
              <span>Kilimani, Nairobi, Argwings Kodhek Road</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-primary shrink-0" />
              <span>+254 726 875 953</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-primary shrink-0" />
              <span>hello@minniemisssalon.co.ke</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="container mx-auto px-6 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-gray-400 text-sm font-body">
          © 2026 Minnie Miss Spa & Salon · Nairobi, Kenya
        </p>
        
        {/* Discreet Partners Link */}
        <Link 
          to="/partners" 
          className="text-gray-500 hover:text-gold-light transition-colors text-xs uppercase tracking-widest font-semibold"
        >
          Partners & Impact
        </Link>
      </div>
    </footer>
  );
};

export default Footer;

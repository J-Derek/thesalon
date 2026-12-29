import { Link } from 'react-router-dom';
import { Crown, Phone, Mail, MapPin, ExternalLink } from 'lucide-react';
import { InstagramIcon, FacebookIcon } from './SocialIcons';
import { useSalonData } from '../context/salonDataContext';

const Footer = () => {
  const { config } = useSalonData();
  const hasSocials = Boolean(config.instagramUrl || config.facebookUrl);

  return (
    <footer className="bg-ink-surface text-white pt-16 pb-10 border-t border-gold-light/20">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
        <div className="space-y-5">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center">
              <Crown className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-2xl font-bold">{config.shortName}</span>
          </Link>
          <p className="font-body text-sm text-white/75 leading-relaxed max-w-xs">
            Kenya&apos;s gentle, joyful children&apos;s spa and hair salon. Where every visit is calm,
            child-safe, and made to be remembered.
          </p>
          {hasSocials && (
            <div className="flex items-center gap-3">
              {config.instagramUrl && (
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Minnie Miss on Instagram"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                >
                  <InstagramIcon className="w-5 h-5" />
                </a>
              )}
              {config.facebookUrl && (
                <a
                  href={config.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Minnie Miss on Facebook"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                >
                  <FacebookIcon className="w-5 h-5" />
                </a>
              )}
            </div>
          )}
        </div>

        <div>
          <h3 className="font-heading text-lg font-bold mb-5 text-gold-light">Explore</h3>
          <ul className="space-y-3 font-body text-sm">
            <li>
              <Link to="/" className="text-white/80 hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/services" className="text-white/80 hover:text-white transition-colors">
                Services &amp; Pricing
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-white/80 hover:text-white transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/book" className="text-white/80 hover:text-white transition-colors">
                Book Appointment
              </Link>
            </li>
            <li>
              <Link to="/partners" className="text-white/80 hover:text-white transition-colors">
                Partners &amp; Impact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-lg font-bold mb-5 text-gold-light">Visit &amp; Contact</h3>
          <ul className="space-y-3.5 font-body text-sm text-white/80">
            <li className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-gold-light shrink-0 mt-1" aria-hidden="true" />
              <a
                href={config.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                <span>
                  {config.neighborhood} · {config.landmark}
                  <ExternalLink className="w-3.5 h-3.5 opacity-70 inline align-text-bottom ml-1.5" aria-hidden="true" />
                </span>
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-gold-light shrink-0" aria-hidden="true" />
              <a href={`tel:${config.phoneHref}`} className="hover:text-white transition-colors tabular-nums">
                {config.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-gold-light shrink-0" aria-hidden="true" />
              <a href={`mailto:${config.email}`} className="hover:text-white transition-colors break-all">
                {config.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-7 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-body">
        <p className="text-white/65">
          &copy; {new Date().getFullYear()} {config.brandName} · Nairobi, Kenya
        </p>

        <div className="flex items-center gap-5">
          <Link to="/partners" className="text-white/70 hover:text-gold-light transition-colors font-semibold uppercase tracking-wider">
            Partners
          </Link>
          <Link to="/admin" className="text-white/60 hover:text-white transition-colors font-semibold uppercase tracking-wider">
            Staff Portal
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

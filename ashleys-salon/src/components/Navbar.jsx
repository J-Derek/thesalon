import React, { useState } from 'react';
import { Scissors, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'Services', href: '#services' },
    { name: 'Gallery', href: '#gallery' },
    { name: 'Book', href: '#book' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FDF8F3]/85 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary font-display font-bold text-2xl">
          Ashley's <Scissors size={24} strokeWidth={1.5} />
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="font-body text-sm font-medium hover:text-primary transition-colors relative group"
            >
              {link.name}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-accent transition-all group-hover:w-full"></span>
            </a>
          ))}
          <a href="#book" className="btn-primary text-xs !py-2 !px-6">
            Book Now
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button 
          className="md:hidden text-brand-text p-2"
          onClick={() => setIsOpen(true)}
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile Drawer */}
      <div 
        className={`fixed inset-0 bg-black/20 z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      ></div>
      <div 
        className={`fixed top-0 right-0 h-full w-[85%] max-w-sm bg-bg z-[70] transform transition-transform duration-500 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} shadow-2xl`}
      >
        <div className="p-8 flex flex-col h-full">
          <div className="flex justify-between items-center mb-12">
            <div className="text-primary font-display font-bold text-xl">
              Ashley's
            </div>
            <button 
              className="p-3 -mr-3 text-brand-text active:scale-95 transition-transform"
              onClick={() => setIsOpen(false)}
            >
              <X size={28} />
            </button>
          </div>
          
          <div className="flex flex-col gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="font-body text-2xl font-light text-brand-text border-b border-border pb-4 hover:text-primary active:text-primary transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="mt-auto">
            <a href="#book" className="btn-primary w-full text-center py-4 text-lg" onClick={() => setIsOpen(false)}>
              Book Appointment
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}

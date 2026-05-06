import React from 'react';
import { Heart, Scissors } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-text text-white pt-20 pb-10 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-px bg-accent/30"></div>
      
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-16 mb-20">
        <div className="flex flex-col gap-6">
          <div className="text-primary font-display font-bold text-3xl flex items-center gap-2">
            Ashley's <Scissors size={24} />
          </div>
          <p className="font-body text-sm font-light opacity-70 leading-relaxed max-w-xs">
            Nairobi's premier children's salon, dedicated to making every 
            little girl feel like royalty with gentle, professional care.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-primary transition-colors group">
              <span className="sr-only">Instagram</span>
              <svg className="w-5 h-5 opacity-40 group-hover:opacity-100 transition-opacity fill-white" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-primary transition-colors group">
              <span className="sr-only">Facebook</span>
              <svg className="w-5 h-5 opacity-40 group-hover:opacity-100 transition-opacity fill-white" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-primary transition-colors group">
              <span className="sr-only">TikTok</span>
              <svg className="w-5 h-5 opacity-40 group-hover:opacity-100 transition-opacity fill-white" viewBox="0 0 448 512">
                <path d="M448 209.91a210.06 210.06 0 0 1-122.77-39.25V349.38A162.55 162.55 0 1 1 185 188.31V278.2a74.62 74.62 0 1 0 52.23 71.18V0l88 0a121.18 121.18 0 0 0 1.86 22.17h0A122.18 122.18 0 0 0 381 102.39a121.43 121.43 0 0 0 67 20.14Z"/>
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-display text-xl mb-8">Quick Links</h4>
          <ul className="flex flex-col gap-4">
            {['Home', 'Services', 'Gallery', 'Book Now'].map(link => (
              <li key={link}>
                <a href={`#${link.toLowerCase().split(' ')[0]}`} className="font-body text-sm opacity-60 hover:opacity-100 hover:text-primary transition-all">
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xl mb-8">Contact</h4>
          <ul className="flex flex-col gap-4 font-body text-sm opacity-60">
            <li>Nairobi, Kenya</li>
            <li>+254 700 000 000</li>
            <li>hello@ashleyssalon.co.ke</li>
            <li className="pt-2 text-accent font-medium uppercase tracking-widest text-[10px]">Mon – Sat: 8am – 7pm</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-10 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="font-body text-[10px] opacity-40 uppercase tracking-widest">
          © 2025 Ashley's Salon. All rights reserved.
        </p>
        <p className="font-body text-sm opacity-60 flex items-center gap-1">
          Made with <Heart size={14} className="text-primary fill-primary" /> in Nairobi
        </p>
      </div>
    </footer>
  );
}

import React from 'react';
import { Scissors, Calendar, CheckCircle } from 'lucide-react';

export default function BookSection() {
  return (
    <section id="book" className="bg-primary py-24">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="text-white">
          <span className="font-body text-xs uppercase tracking-widest font-medium opacity-80 mb-4 block">
            Ready to Book?
          </span>
          <h2 className="text-5xl md:text-6xl mb-8 leading-tight">
            Schedule Your Little <br /> One's Appointment
          </h2>
          <p className="font-body text-lg font-light opacity-90 mb-10 max-w-md">
            Pick a date and time that works for you. We'll take care of the rest.
          </p>
          <ul className="space-y-4">
            {['No waiting in line', 'Confirmation via WhatsApp', 'Easy rescheduling'].map((item) => (
              <li key={item} className="flex items-center gap-3 font-body font-light">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white/20 text-white text-xs">
                  <CheckCircle size={14} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="reveal">
          <div className="bg-white rounded-[2rem] p-12 shadow-2xl text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-accent"></div>
            <div className="flex justify-center mb-6 text-primary">
              <Scissors size={40} strokeWidth={1.5} />
            </div>
            <h3 className="text-3xl text-brand-text mb-4">Ashley's</h3>
            <div className="border-2 border-dashed border-border rounded-2xl py-12 px-6 mb-8 bg-bg/30">
              <div className="flex justify-center mb-4 text-muted">
                <Calendar size={32} strokeWidth={1} />
              </div>
              <p className="font-body font-medium text-brand-text">Booking Widget Coming Soon</p>
              <p className="font-body text-xs text-muted mt-2">(Calendly embed will go here)</p>
            </div>
            <a href="#contact" className="btn-outline w-full text-center">
              Contact Us to Book
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

import React from 'react';

export default function Hero() {
  return (
    <section className="min-h-screen flex items-center pt-32 pb-16 lg:pt-20 overflow-hidden relative">
      {/* Radial Gradient Blob */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-primary-light/15 rounded-full blur-[120px] -translate-y-1/4 translate-x-1/4 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-[55%_45%] items-center gap-12">
        <div className="flex flex-col gap-6 order-2 lg:order-1 text-center lg:text-left items-center lg:items-start">
          <span className="reveal font-body text-muted text-xs uppercase tracking-widest font-medium">
            Nairobi's Premier Girls Salon
          </span>
          <h1 className="reveal font-display text-4xl md:text-5xl lg:text-7xl text-brand-text leading-tight [animation-delay:100ms]">
            Beautiful Hair for Your <br />
            <span className="text-primary italic font-semibold">Little Princess</span>
          </h1>
          <p className="reveal font-body text-muted text-base lg:text-lg font-light max-w-lg [animation-delay:200ms]">
            Professional, gentle, and fun hair care for girls of all ages. 
            Walk in with a smile, walk out with a crown.
          </p>
          <div className="reveal flex flex-wrap justify-center lg:justify-start gap-4 pt-4 [animation-delay:300ms]">
            <a href="#book" className="btn-primary">Book Appointment</a>
            <a href="#services" className="btn-outline">View Services</a>
          </div>
          <div className="reveal pt-4 [animation-delay:400ms]">
            <p className="font-body text-muted text-sm flex items-center gap-2">
              Trusted by 200+ families in Nairobi
            </p>
          </div>
        </div>

        <div className="relative group reveal [animation-delay:500ms] order-1 lg:order-2 max-w-md mx-auto lg:max-w-none w-full">
          <div className="rounded-[2rem] lg:rounded-[2.5rem] overflow-hidden shadow-2xl bg-surface border border-border aspect-[4/5] lg:aspect-[520/640]">
            <img 
              src="https://plus.unsplash.com/premium_photo-1661645405100-34863339185a?auto=format&fit=crop&q=80&w=1000" 
              alt="Professional Hair Styling" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

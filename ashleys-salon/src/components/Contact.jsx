import React from 'react';

export default function Contact() {
  return (
    <section id="contact" className="bg-bg">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div>
          <h2 className="text-4xl md:text-5xl text-brand-text mb-8">Find Us</h2>
          
          <div className="space-y-8 mb-12">
            <div>
              <p className="font-body text-xs uppercase tracking-widest text-muted font-bold mb-2">Location</p>
              <p className="font-body text-brand-text text-lg">Nairobi, Kenya (Location TBD)</p>
            </div>
            <div>
              <p className="font-body text-xs uppercase tracking-widest text-muted font-bold mb-2">Call / WhatsApp</p>
              <p className="font-body text-brand-text text-lg">+254 700 000 000</p>
            </div>
            <div>
              <p className="font-body text-xs uppercase tracking-widest text-muted font-bold mb-2">Hours</p>
              <p className="font-body text-brand-text text-lg">Mon – Sat: 8:00 AM – 7:00 PM</p>
            </div>
          </div>

          <div className="flex gap-6 mb-12">
            {['Instagram', 'Facebook', 'TikTok'].map(platform => (
              <a key={platform} href="#" className="font-body text-sm font-medium text-primary hover:text-primary-light transition-colors underline underline-offset-4">
                {platform}
              </a>
            ))}
          </div>

          <div className="bg-surface border border-border rounded-2xl h-64 flex items-center justify-center text-muted font-body italic text-sm">
            Map Coming Soon
          </div>
        </div>

        <form action="https://formspree.io/f/YOUR_ENDPOINT_HERE" method="POST" className="reveal bg-white p-8 md:p-12 rounded-[2rem] shadow-sm border border-border">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-body text-xs font-bold text-muted uppercase">Parent's Name</label>
                <input 
                  type="text" 
                  name="parent_name"
                  className="bg-transparent border-b border-border py-2 focus:border-primary outline-none font-body transition-colors"
                  placeholder="Jane Doe"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-body text-xs font-bold text-muted uppercase">Child's Name</label>
                <input 
                  type="text" 
                  name="child_name"
                  className="bg-transparent border-b border-border py-2 focus:border-primary outline-none font-body transition-colors"
                  placeholder="Kira Doe"
                  required
                />
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="font-body text-xs font-bold text-muted uppercase">Phone Number</label>
              <input 
                type="tel" 
                name="phone"
                className="bg-transparent border-b border-border py-2 focus:border-primary outline-none font-body transition-colors"
                placeholder="+254 --- --- ---"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-body text-xs font-bold text-muted uppercase">Message</label>
              <textarea 
                name="message"
                rows="4"
                className="bg-transparent border-b border-border py-2 focus:border-primary outline-none font-body transition-colors resize-none"
                placeholder="What style are you looking for?"
                required
              ></textarea>
            </div>

            <button type="submit" className="btn-primary w-full mt-4">
              Send Message
            </button>
            <p className="text-center font-body text-xs text-muted mt-4">
              We'll get back to you within 24 hours via WhatsApp or call.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

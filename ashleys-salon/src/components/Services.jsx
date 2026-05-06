import React from 'react';
import { Scissors, Sparkles, Crown, Leaf, Droplets, Flower2, Zap, Gem, Layers } from 'lucide-react';

export default function Services() {
  const categories = [
    {
      title: "Braid & Twists",
      items: [
        { name: "Simple Cornrows", price: "350", desc: "Neat and classic cornrow styles for everyday wear." },
        { name: "Patterned Cornrows", price: "600", desc: "Creative cornrow patterns for special occasions." },
        { name: "Box Braids", price: "1,200", desc: "Full box braids styled to perfection." },
        { name: "Two-Strand Twists", price: "500", desc: "Gentle twists perfect for natural hair." },
      ]
    },
    {
      title: "Care & Treatment",
      items: [
        { name: "Wash & Condition", price: "300", desc: "Deep cleanse and conditioning treatment." },
        { name: "Natural Styling", price: "450", desc: "Beautiful natural styles that celebrate curls." },
        { name: "Relaxer / Texturizer", price: "800", desc: "Safe, professional chemical treatments." },
      ]
    },
    {
      title: "Finishing Touches",
      items: [
        { name: "Beading & Accessories", price: "250", desc: "Colourful beads added to any style." },
        { name: "Threading", price: "150", desc: "Traditional threading styles done with care." },
      ]
    }
  ];

  return (
    <section id="services" className="bg-bg">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 flex flex-col items-center">
          <h2 className="text-4xl md:text-5xl text-brand-text mb-4">Our Services</h2>
          <div className="w-16 h-0.5 bg-accent mb-6"></div>
          <p className="font-body text-muted max-w-md">
            Professional hair care tailored for children, ensuring a gentle and happy experience.
          </p>
        </div>

        <div className="space-y-12">
          {categories.map((category, catIdx) => (
            <div key={category.title} className="reveal" style={{ animationDelay: `${catIdx * 100}ms` }}>
              <h3 className="text-2xl font-display text-primary mb-6 border-l-4 border-accent pl-4">
                {category.title}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
                {category.items.map((item) => (
                  <div 
                    key={item.name}
                    className="bg-white p-8 rounded-[1.5rem] border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <h4 className="text-xl font-body font-bold text-brand-text mb-3">{item.name}</h4>
                      <p className="text-sm font-body text-muted leading-relaxed mb-6">{item.desc}</p>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-border/50">
                      <span className="text-xs font-body text-muted uppercase tracking-widest">Starting at</span>
                      <span className="text-xl font-body font-bold text-primary">
                        <span className="text-sm mr-1">KES</span>{item.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-16 bg-surface p-8 rounded-[2rem] border border-accent/20 text-center">
          <p className="font-body text-brand-text text-sm italic">
            * Final prices may vary based on hair length and complexity.
          </p>
        </div>
      </div>
    </section>
  );
}

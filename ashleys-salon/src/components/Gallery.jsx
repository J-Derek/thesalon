import React from 'react';

export default function Gallery() {
  const images = [
    { 
      url: "https://st4allthings4p4ci.blob.core.windows.net/allthingshair/allthingshair/wp-content/uploads/sites/3/2023/05/155276/30-ATH2023_MODEL_1800x2000R45.jpg", 
      alt: "Classic Cornrows with Intricate Pattern" 
    },
    { 
      url: "https://images.squarespace-cdn.com/content/v1/5fc14bcc7d0c8f249d43814d/ae423cb0-76c8-45fc-bca1-c17498363cc1/377444728_259132030421103_3494827874337316256_n.jpg", 
      alt: "Fulani Braids with Traditional Beads" 
    },
    { 
      url: "https://images.squarespace-cdn.com/content/v1/5fc14bcc7d0c8f249d43814d/c7eb8b69-e988-4f30-8211-9ed937f8c9d2/377904979_259132337087739_6032274023992332578_n.jpg", 
      alt: "Zig-Zag Parted Braided Pigtails" 
    },
    { 
      url: "https://images.squarespace-cdn.com/content/v1/5fc14bcc7d0c8f249d43814d/d791c9ed-c910-4e39-95c6-4e71500635ee/377922685_259132327087740_8942267305574685771_n.jpg", 
      alt: "Braided High Ponytail with Gold Cuffs" 
    },
    { 
      url: "https://flawlesshair.com/wp-content/uploads/2025/02/Knotless-Braids-3.jpg", 
      alt: "Knotless Box Braids" 
    },
    { 
      url: "https://images.squarespace-cdn.com/content/v1/5fc14bcc7d0c8f249d43814d/52412cd5-b6cb-4abe-b615-ba254cadbfe2/377501995_259132247087748_1514726910371069379_n.jpg", 
      alt: "Stitch Braided High Bun" 
    },
    { 
      url: "https://images.squarespace-cdn.com/content/v1/5fc14bcc7d0c8f249d43814d/b2e58286-2b3e-4bb2-a43a-9f19b7b70f90/445393558_443456868450873_5009058878444417614_n.jpg", 
      alt: "Half-Up Half-Down Braids with Space Buns" 
    },
    { 
      url: "https://flawlesshair.com/wp-content/uploads/2025/02/Lemonade-Braids-1.jpg", 
      alt: "Side-Swept Ghana Braids" 
    },
  ];

  return (
    <section id="gallery" className="bg-bg">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 flex flex-col items-center">
          <h2 className="text-4xl md:text-5xl text-brand-text mb-4">Our Work</h2>
          <div className="w-16 h-0.5 bg-accent mb-6"></div>
          <p className="font-body text-muted max-w-md">
            A little glimpse of the magic we create every day.
          </p>
        </div>

        <div className="reveal grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 lg:gap-6">
          {images.map((img, index) => (
            <div 
              key={index} 
              className={`relative overflow-hidden rounded-xl group shadow-sm bg-surface aspect-[4/5] ${index >= 4 ? 'hidden md:block' : ''}`}
            >
              <img 
                src={img.url} 
                alt={img.alt} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.target.src = `https://placehold.co/400x500/EDD5C8/C2607A?text=${encodeURIComponent(img.alt)}`;
                }}
              />
              <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center md:hidden">
          <a href="#gallery" className="btn-outline w-full py-4 text-base font-medium">
            View All Styles
          </a>
        </div>
      </div>
    </section>
  );
}

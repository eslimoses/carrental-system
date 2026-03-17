import React, { useState } from 'react';
import { FiClock, FiPercent, FiCopy, FiCheck, FiArrowRight } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useOffers } from '../../hooks';
import '../../styles/Offers.css';

interface Offer {
  id: number;
  title: string;
  description: string;
  discount: string;
  code: string;
  validTill: string;
  image: string;
  category: string;
  terms: string[];
}

const Offers: React.FC = () => {
  const navigate = useNavigate();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const { data: dynamicOffers = [] } = useOffers();

  // Mapping for known promo codes to maintain rich visuals and categories
  const promoMetadata: Record<string, { category: string; image: string; terms: string[] }> = {
    'FIRST20': {
      category: 'new-user',
      image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400',
      terms: ['Valid for new users only', 'Maximum discount ₹1000', 'Minimum booking of 2 days']
    },
    'WEEKEND15': {
      category: 'weekend',
      image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400',
      terms: ['Valid on Friday to Sunday bookings', 'Applicable on SUV category only', 'Cannot be combined with other offers']
    },
    'MONTHLY5K': {
      category: 'subscription',
      image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400',
      terms: ['Valid on 30-day subscriptions', 'All vehicle categories eligible', 'One-time use per customer']
    },
    'LUXURY25': {
      category: 'luxury',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400',
      terms: ['Valid on Luxury category only', 'Minimum 3-day booking required', 'Subject to availability']
    },
    'REFER500': {
      category: 'referral',
      image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400',
      terms: ['Friend must complete first booking', 'Credit valid for 90 days', 'No limit on referrals']
    },
    'GOGREEN30': {
      category: 'electric',
      image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400',
      terms: ['Valid on Electric category only', 'Includes free charging', 'Minimum 1-day booking']
    }
  };

  const getOfferVisuals = (o: any) => {
    const code = o.code?.toUpperCase();
    const metadata = promoMetadata[code] || {
      category: 'all',
      image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400',
      terms: ['Applicable on all bookings']
    };

    return {
      image: o.imageUrl || o.image_url || metadata.image,
      category: o.category || metadata.category || 'all',
      terms: metadata.terms,
      title: o.description && o.description.length < 30 ? o.description : (code + ' Special')
    };
  };

  // Map dynamic offers from backend to Offer interface and filter inactive ones
  const allOffers: Offer[] = dynamicOffers
    .filter((o: any) => o.isActive)
    .map((o: any) => {
      const visuals = getOfferVisuals(o);

      return {
        id: o.id,
        title: visuals.title,
        description: o.description || `Get ${o.discountPercentage}% off on your booking!`,
        discount: o.code.includes('500') ? '₹500 OFF' : (o.code.includes('5K') ? '₹5000 OFF' : `${o.discountPercentage}% OFF`),
        code: o.code,
        validTill: o.validUntil,
        image: visuals.image,
        category: visuals.category,
        terms: visuals.terms.length > 3 ? visuals.terms : [
          ...visuals.terms,
          o.maxDiscountAmount ? `Maximum discount: ₹${o.maxDiscountAmount}` : 'Unlimited discount'
        ].filter(Boolean)
      };
    });

  // Deduplicate by code to prevent any weird UI issues (keep first occurrence)
  const uniqueOffers = Array.from(new Map(allOffers.map(item => [item.code, item])).values());

  const categories = [
    { id: 'all', label: 'All Offers' },
    { id: 'new-user', label: 'New User' },
    { id: 'weekend', label: 'Weekend' },
    { id: 'subscription', label: 'Subscription' },
    { id: 'luxury', label: 'Luxury' },
    { id: 'electric', label: 'Electric' },
  ];

  const filteredOffers = activeCategory === 'all' 
    ? uniqueOffers 
    : uniqueOffers.filter(offer => offer.category === activeCategory);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="offers-page">
      {/* Hero Section */}
      <section className="offers-hero">
        <div className="hero-content">
          <h1>Offers & Discounts</h1>
          <p>
            Book a Self-Drive Car and get hassle-free premium car rental services, 
            24x7 support and roadside assistance anywhere you are. MotoGlide offers 
            affordable rental car services in Chennai and all major cities.
          </p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="category-filter">
        <div className="filter-container">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`filter-btn ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Offers Grid */}
      <section className="offers-grid-section">
        <div className="offers-container">
          {filteredOffers.map(offer => (
            <div key={offer.id} className="offer-card">
              <div className="offer-image">
                <img src={offer.image} alt={offer.title} />
                <div className="discount-tag">
                  <FiPercent />
                  <span>{offer.discount}</span>
                </div>
              </div>
              <div className="offer-content">
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>
                
                <div className="offer-code-section">
                  <div className="code-box">
                    <span className="code">{offer.code}</span>
                    <button 
                      className="copy-btn"
                      onClick={() => copyCode(offer.code)}
                    >
                      {copiedCode === offer.code ? (
                        <><FiCheck /> Copied!</>
                      ) : (
                        <><FiCopy /> Copy</>  
                      )}
                    </button>
                  </div>
                </div>

                <div className="offer-validity">
                  <FiClock />
                  <span>Valid till {formatDate(offer.validTill)}</span>
                </div>

                <div className="offer-terms">
                  <h4>Terms & Conditions:</h4>
                  <ul>
                    {offer.terms.map((term: string, idx: number) => (
                      <li key={idx}>{term}</li>
                    ))}
                  </ul>
                </div>

                <button 
                  className="book-now-btn"
                  onClick={() => navigate('/cars')}
                >
                  Book Now <FiArrowRight />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="promo-banner">
        <div className="banner-content">
          <div className="banner-text">
            <h2>Subscribe & Save More!</h2>
            <p>Get exclusive discounts on monthly car subscriptions. No down payment, no EMIs!</p>
          </div>
          <button 
            className="banner-btn"
            onClick={() => navigate('/subscription')}
          >
            Explore Subscriptions
          </button>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="offers-faq">
        <div className="faq-container">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h4>How do I apply a coupon code?</h4>
              <p>Enter the coupon code at checkout before making payment. The discount will be automatically applied to your booking.</p>
            </div>
            <div className="faq-item">
              <h4>Can I use multiple coupons?</h4>
              <p>No, only one coupon code can be applied per booking. Choose the one that gives you the best discount.</p>
            </div>
            <div className="faq-item">
              <h4>What if my coupon doesn't work?</h4>
              <p>Check the terms and conditions of the offer. If the issue persists, contact our support team for assistance.</p>
            </div>
            <div className="faq-item">
              <h4>Are offers applicable on all vehicles?</h4>
              <p>Some offers are category-specific. Please check the terms of each offer for applicable vehicle categories.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Offers;

import React from 'react';
import { Link } from 'react-router-dom';
import ProductList from './ProductList';

// --- Reusable Stock Status Component ---
function StockStatus({ status }) {
  let colorClass = 'text-green-600'; // In stock
  if (status === 'Out of stock') colorClass = 'text-red-600';
  if (status === 'Coming Soon') colorClass = 'text-blue-600';

  return (
    <p className={`text-sm ${colorClass} mt-1`}>{status}</p>
  );
}


// --- Reusable Category Section Component ---
function CategorySection({ title, linkTo, products, type }) {
  return (
    <section className="bg-white p-6 my-8 rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">{title.toUpperCase()}</h2>
        <Link to={linkTo} className="text-red-700 hover:text-red-900 text-sm font-semibold">
          go to {title.toLowerCase()} &gt;
        </Link>
      </div>
      <ProductList productType={type} search={''}></ProductList>
    </section>
  );
}

// --- Hero Section Component ---
function HeroSection() {
  return (
    <section className="bg-red-900 text-white p-12 flex justify-between items-center rounded-lg">
      <div>
        <h1 className="text-5xl font-extrabold mb-4">GEAR UP FOR SUCCESS</h1>
        <p className="text-lg text-red-100 mb-6">Opening hours: 7:00 AM - 4:30 PM</p>
      </div>
      {/* Placeholder for the line-art illustration */}
      <div className="w-1/3 text-red-200 opacity-50">
        {/* You can place an <img /> tag here with your illustration */}
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-48 h-48">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18c-2.305 0-4.408.867-6 2.292m0-14.25v14.25" />
        </svg>
      </div>
    </section>
  );
}

// --- Main Landing Page Component ---
export default function LandingpageComponent() {
  return (
    <div className="bg-gray-100 p-8">
      <HeroSection />
      
      <CategorySection 
        title="Uniforms"
        linkTo="/uniforms"
        type="uniform"
      />
      
      <CategorySection 
        title="Supplies"
        linkTo="/supplies"
        type="supply"
      />
      
      <CategorySection 
        title="Text Books"
        linkTo="/textbooks"
        type="textbook"
      />
      
      <CategorySection 
        title="Accessories"
        linkTo="/accessories"
        type="accessory"
      />
    </div>
  );
}

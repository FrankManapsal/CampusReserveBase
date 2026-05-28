import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductList from './ProductList';

// --- Main Uniforms Page Component ---
export default function UniformsPage() {
  const [search, setSearch] = useState('');

    return (
        <div className="bg-gray-100">
            {/* Page Header Banner */}
            <header className="bg-red-900 text-white p-10 flex justify-between items-center">
                <div>
                    <h1 className="text-6xl font-extrabold">Uniforms</h1>
                    <Link
                        to="/"
                        className="inline-block mt-4 bg-transparent border-2 border-white text-white px-5 py-2 rounded-full font-semibold hover:bg-white hover:text-red-900 transition-colors duration-300">
                        Back to Homepage
                    </Link>
                </div>
            </header>

            {/* Product Grid Area */}
            <main className="max-w-7xl mx-auto p-8">
                {/* Search and Filter Bar */}
                <div className="bg-white p-4 rounded-lg shadow-md mb-8 flex justify-between items-center">
                    <div className="flex items-center text-gray-400">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="w-5 h-5 mr-2">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                            />
                        </svg>
                        <input type="text" placeholder="Search..." className="outline-none" onChange={(e) => {setSearch(e.target.value)}}/>
          </div>
        </div>

        {/* Product Grid */}
        <ProductList productType='uniform' search={search}></ProductList>
            </main>
        </div>
    );
}

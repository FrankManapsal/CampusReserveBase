import React, { useState } from 'react';
import Orders from './Orders';
import Products from './Products';

export default function Admin() {
    const [currentView, setCurrentView] = useState('Transactions');

    return (
        <div className="bg-gray-50 min-h-screen p-4 sm:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-red-800 border-b pb-2">Administrator Dashboard</h1>
                <p className="text-gray-600 mt-2">Manage inventory and track submitted orders.</p>
            </header>

            {/* Navigation Tabs */}
            <div className="flex border-b border-gray-300 mb-8">
                <button
                    onClick={() => setCurrentView('Transactions')}
                    className={`px-6 py-3 text-lg font-semibold transition-colors ${
                        currentView === 'Transactions' 
                            ? 'border-b-4 border-red-800 text-red-800 bg-white' 
                            : 'text-gray-600 hover:text-red-700'
                    }`}
                >
                    Transactions
                </button>
                <button
                    onClick={() => setCurrentView('Products')}
                    className={`px-6 py-3 text-lg font-semibold transition-colors ${
                        currentView === 'Products' 
                            ? 'border-b-4 border-red-800 text-red-800 bg-white' 
                            : 'text-gray-600 hover:text-red-700'
                    }`}
                >
                    Products
                </button>
            </div>

            {/* Content Display: Renders the appropriate component based on state */}
            <div className="mt-8">
                {currentView === 'Transactions' ? <Orders /> : <Products />}
            </div>
        </div>
    );
}
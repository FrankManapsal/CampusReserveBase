import React, { useState, useEffect } from 'react';

const bufferToDataURL = (imageBuffer) => {
    if (!imageBuffer || !imageBuffer.data || !Array.isArray(imageBuffer.data)) {
        return '';
    }

    const bytes = new Uint8Array(imageBuffer.data);

    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    const base64 = btoa(binary);

    return `data:image/png;base64,${base64}`;
};

// Component to display stock status
const StockStatus = ({ stock }) => {
    const stockValue = stock || 0;
    let statusText = 'In Stock';
    let statusColor = 'text-green-600';

    if (stockValue === 0) {
        statusText = 'Out of Stock';
        statusColor = 'text-red-600';
    } else if (stockValue <= 5) {
        statusText = `Low Stock (${stockValue})`;
        statusColor = 'text-yellow-600';
    }

    return (
        <p className={`text-xs mt-1 font-medium ${statusColor}`}>
            {statusText}
        </p>
    );
};

// --- Main Component ---

export default function ProductList({ productType, search }) {
    const [products, setProducts] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(
                    `http://localhost:3000/${productType}/${search}`
                );

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();

                // FIX: Convert Buffer data to a Base64 URL before setting state
                const productsWithImages = data.map((product) => ({
                    ...product,
                    imageSrc: product.image
                        ? bufferToDataURL(product.image)
                        : '',
                }));

                setProducts(productsWithImages);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [productType, search]);

    if (loading) {
        return (
            <div className="p-8 text-center text-lg">Loading products...</div>
        );
    }

    if (error) {
        return (
            <div className="p-8 text-center text-red-500">
                Error fetching products: **{error}**
            </div>
        );
    }

    if (!Array.isArray(products) || products.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                No products found for type: {productType}
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {products.map((product) => {
                    const isOutOfStock = (product.stock || 0) <= 0;

                    return (
                        <div
                            key={product.id || product.item_name}
                            className="w-full max-w-xs flex flex-col items-center text-center p-4 bg-white shadow-lg rounded-xl transition-shadow hover:shadow-2xl">
                            <div className="bg-gray-200 h-56 w-full flex items-center justify-center rounded-lg mb-4">
                                <img
                                    // FIX: Use the converted imageSrc property
                                    src={product.image}
                                    alt={product.item_name}
                                    className="h-full w-full object-cover rounded-lg"
                                />
                            </div>

                            <h3 className="font-semibold text-gray-800 truncate w-full">
                                {product.item_name || 'N/A Name'}
                            </h3>
                            <p className="text-lg font-bold text-red-700">
                                ₱
                                {product.price
                                    ? product.price.toFixed(2)
                                    : 'N/A'}
                            </p>

                            <button
                                className={`w-full mt-3 px-4 py-2 text-sm font-bold uppercase rounded transition-colors duration-200 ${
                                    isOutOfStock
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : 'bg-transparent border-2 border-red-800 text-red-800 hover:bg-red-800 hover:text-white'
                                }`}
                                disabled={isOutOfStock}
                                onClick={async (e) => {
                                    await fetch('http://localhost:3000/cart', {
                                        method: 'POST',
                                        headers: {
                                            'Content-Type': 'application/json',
                                        },
                                        body: JSON.stringify({
                                            id: product.id,
                                        }),
                                    });
                                }}>
                                {isOutOfStock ? 'OUT OF STOCK' : 'ADD TO CART'}
                            </button>

                            <StockStatus stock={product.stock} />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

import React, { useState, useEffect, useCallback } from 'react';

// --- Helper Function: Fetch Cart Data (GET) ---
async function fetchCart() {
    try {
        const response = await fetch('http://localhost:3000/cart'); 
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data; 
    } catch (error) {
        console.error("Failed to fetch cart data:", error.message);
        return []; 
    }
}

function calculateCategoryTotal(items, categoryName) {
    return items
        .filter((item) => item.category === categoryName)
        .reduce((sum, item) => sum + item.price * item.stock, 0); 
}

function OrderSummary({
    cartItems,
    formData, 
    formSetters, 
    getTotalPrice,
    handleSubmit,
}) {
    const uniformTotal = calculateCategoryTotal(cartItems, 'uniforms');
    const textbookTotal = calculateCategoryTotal(cartItems, 'textbooks');

    const { name, studentNumber, pickupDateTime } = formData;
    const { setName, setStudentNumber, setPickupDateTime } = formSetters;
    
    return (
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md h-fit">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Order Summary</h2>
            <form onSubmit={handleSubmit}>
                {/* --- Customer Information Form --- */}
                <div className="mb-4">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Name:</label>
                    <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>
                <div className="mb-4">
                    <label htmlFor="studentNumber" className="block text-sm font-medium text-gray-700 mb-1">Student Number:</label>
                    <input type="text" id="studentNumber" value={studentNumber} onChange={(e) => setStudentNumber(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>
                <div className="mb-6">
                    <label htmlFor="pickupDateTime" className="block text-sm font-medium text-gray-700 mb-1">Pickup Date:</label>
                    <input type="date" id="pickupDateTime" value={pickupDateTime} onChange={(e) => setPickupDateTime(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>

                {/* --- Totals Section --- */}
                <div className="border-t border-gray-200 pt-4 mb-6">
                    {uniformTotal > 0 && (
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>Uniforms Total</span>
                            <span>₱{uniformTotal.toFixed(2)}</span>
                        </div>
                    )}
                    {textbookTotal > 0 && (
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                            <span>Textbooks Total</span>
                            <span>₱{textbookTotal.toFixed(2)}</span>
                        </div>
                    )}
                    
                    <div className="flex justify-between text-lg font-bold text-gray-800 mt-2">
                        <span>TOTAL:</span>
                        <span>₱{getTotalPrice().toFixed(2)}</span>
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full bg-red-800 text-white py-3 px-4 rounded-md font-semibold hover:bg-red-900 transition-colors duration-300 shadow-md disabled:opacity-50"
                    disabled={cartItems.length === 0}>
                    SUBMIT
                </button>
            </form>
        </div>
    );
}


function CartItem({ item, handleQuantityChange, handleRemoveItem }) { 
    const itemTotalPrice = (item.price * item.stock).toFixed(2); 

    return (
        <div className="flex items-center border-b border-gray-200 pb-4 last:border-b-0">
            <input type="checkbox" className="mr-4 h-5 w-5 text-red-600 border-gray-300 rounded focus:ring-red-500 cursor-pointer" defaultChecked={true} />
            {/* Image Handling */}
            {item.image ? (
                 <img src={item.image} alt={item.item_name} className="w-16 h-16 object-cover rounded mr-4 bg-gray-300" />
            ) : (
                 <div className="w-16 h-16 rounded mr-4 bg-gray-300 flex items-center justify-center text-xs text-gray-500">No Img</div>
            )}
           
            <div className="flex-grow"><h3 className="font-semibold text-gray-800">{item.item_name}</h3></div>
            <div className="flex items-center space-x-3 mx-4">
                <label htmlFor={`quantity-${item.id}`} className="text-sm text-gray-600 sr-only">Quantity</label>
                <input 
                    id={`quantity-${item.id}`} 
                    type="number" 
                    min="1" 
                    value={item.stock} 
                    onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                    className="w-16 px-2 py-1 border border-gray-300 rounded-md text-center" 
                />
            </div>
            <p className="w-20 text-right font-medium text-gray-700 mx-4">₱{itemTotalPrice}</p>
            <button 
                style={{"outline" : 'None'}} 
                onClick={() => handleRemoveItem(item.id)}
                className="text-gray-400 hover:text-red-600 transition-colors" 
                title="Remove item"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
            </button>
        </div>
    );
}

export default function CartPage() {
    // 1. STATE INITIALIZATION
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [studentNumber, setStudentNumber] = useState('');
    const [pickupDateTime, setPickupDateTime] = useState('');

    // 2. DATA FETCHING (useEffect)
    useEffect(() => {
        const loadItems = async () => {
             const data = await fetchCart();
             setCartItems(data); 
             setLoading(false);
        };
        loadItems();
    }, []); 
    
    // 3. HANDLERS
    const handleQuantityChange = useCallback((id, newQuantity) => {
        const quantity = parseInt(newQuantity, 10);
        if (!isNaN(quantity) && quantity >= 1) {
            setCartItems(prevItems => 
                prevItems.map(item => 
                    item.id === id ? { ...item, stock: quantity } : item 
                )
            );
        }
    }, []);

    const handleRemoveItem = useCallback((id) => {
        setCartItems(prevItems => prevItems.filter(item => item.id !== id));
    }, []);

    const getTotalPrice = useCallback(() => {
        return cartItems.reduce((sum, item) => sum + (item.price * item.stock), 0);
    }, [cartItems]);

    // 4. SUBMISSION LOGIC
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (cartItems.length === 0) {
            alert('Your cart is empty!');
            return;
        }

        if (!name || !studentNumber || !pickupDateTime) {
            alert('Please fill out all required fields.');
            return;
        }

        try {
            // Reverted Loop: Submit each item individually
            cartItems.forEach(async item => {
                const orderPayload = { 
                    user_name: name,
                    student_number: studentNumber,
                    pickup_date: pickupDateTime, 
                    item_id: item.id, 
                    quantity: item.stock,
                };
                
                const response = await fetch('http://localhost:3000/order', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(orderPayload),
                });

                const result = await response.json();
    
                if (!response.ok) {
                    throw new Error(result.error || `Failed to submit order for item ${item.id}`);
                }
            });

            // Assuming all loops initiated, we give feedback. 
            // Note: This alerts immediately without waiting for all async loops to finish.
            alert('Orders submitted! Check console/dashboard for details.');
            setCartItems([]); 
            setName('');
            setStudentNumber('');
            setPickupDateTime('');

        } catch (error) {
            console.error('Order submission error:', error);
            alert(`Error placing order: ${error.message}`);
        }
    };

    if (loading) {
        return <div className="p-10 text-center">Loading cart items...</div>;
    }

    // 5. RETURN/RENDER
    return (
        <div className="bg-gray-100 min-h-screen"> 
            <header className="bg-red-900 text-white py-6">
                <div className="max-w-7xl mx-auto px-8">
                    <h1 className="text-4xl font-extrabold">My Cart</h1>
                </div>
            </header>

            <main className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto"> 
                    {/* Left Column: Order Summary */}
                    <OrderSummary 
                        cartItems={cartItems}
                        formData={{ name, studentNumber, pickupDateTime }}
                        formSetters={{ setName, setStudentNumber, setPickupDateTime }}
                        getTotalPrice={getTotalPrice}
                        handleSubmit={handleSubmit}
                    />

                    {/* Right Column: Cart Items List */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">Your Items</h2>
                        {cartItems.length === 0 ? (
                            <p className="text-center text-gray-500">
                                Your cart is empty.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {cartItems.map((item) => (
                                    <CartItem 
                                        key={item.id}
                                        item={item}
                                        handleQuantityChange={handleQuantityChange}
                                        handleRemoveItem={handleRemoveItem}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
import React, { useState, useEffect } from 'react';

// --- API Helper ---
async function fetchOrders() {
    // Always fetch ALL orders to allow correct client-side counting and filtering
    const url = 'http://localhost:3000/admin/orders';
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `HTTP error! Status: ${response.status} ${response.statusText}`
            );
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Failed to fetch orders:", error.message);
        return [];
    }
}

// --- Sub-components ---

const StatusBadge = ({ status }) => {
    let color = 'bg-gray-200 text-gray-800';
    if (status === 'Pending') color = 'bg-yellow-100 text-yellow-800';
    if (status === 'Completed') color = 'bg-green-100 text-green-800';
    if (status === 'Out of Stock') color = 'bg-red-100 text-red-800';
    if (status === 'In Stock') color = 'bg-green-100 text-green-800';

    return (
        <span
            className={`px-3 py-1 text-xs font-semibold rounded-full ${color}`}>
            {status}
        </span>
    );
};

const OrderDetailRow = ({ order }) => {
    const totalCost = order.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return (
        <tr className="bg-gray-50">
            <td colSpan="6" className="p-4 border-t border-gray-200">
                <div className="p-3 bg-gray-100 rounded-lg shadow-inner">
                    <h4 className="font-bold text-gray-700 mb-2 border-b pb-1">
                        Items in Order
                    </h4>
                    <ul className="space-y-1 text-sm text-gray-600">
                        {order.items.map((item, index) => (
                            <li key={index} className="flex justify-between">
                                <span>
                                    {item.item_name} (x{item.quantity})
                                </span>
                                <span>
                                    ₱{(item.price * item.quantity).toFixed(2)}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <div className="flex justify-between font-bold text-gray-800 pt-2 mt-2 border-t border-gray-300">
                        <span>Total Order Value:</span>
                        <span>₱{totalCost.toFixed(2)}</span>
                    </div>
                </div>
            </td>
        </tr>
    );
};

// --- Main Orders Component ---
export default function Orders() {
    const [orders, setOrders] = useState([]); // Stores ALL orders
    const [loading, setLoading] = useState(true);
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [filterStatus, setFilterStatus] = useState('All');

    const loadOrders = async () => {
        setLoading(true);
        try {
            // Fetch everything once
            const data = await fetchOrders();
            setOrders(data);
        } catch (err) {
            console.error(err);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    // Load data only on mount. Filtering is handled in render.
    useEffect(() => {
        loadOrders();
    }, []);

    const toggleDetails = (orderId) => {
        setExpandedOrder(expandedOrder === orderId ? null : orderId);
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const response = await fetch(
                `http://localhost:3000/admin/orders/${orderId}/status`,
                {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: newStatus }),
                }
            );

            if (!response.ok)
                throw new Error(`Status update failed: ${response.statusText}`);

            // Reload all orders to update the list and counts
            loadOrders();
        } catch (error) {
            alert(`Error updating status: ${error.message}`);
        }
    };

    // --- Client-Side Logic ---

    // 1. Filter the orders for the table
    const filteredOrders = orders.filter(order => 
        filterStatus === 'All' || order.status === filterStatus
    );

    // 2. Calculate counts from the full 'orders' list
    const getCount = (status) => {
        if (status === 'All') return orders.length;
        return orders.filter(o => o.status === status).length;
    };

    const possibleStatuses = ['All', 'Pending', 'Completed'];

    if (loading && orders.length === 0)
        return <div className="p-10 text-center">Loading orders...</div>;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">
                Order Management
            </h2>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
                {possibleStatuses.map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={`p-3 rounded-lg shadow-md transition-all font-semibold ${
                            filterStatus === status
                                ? 'bg-red-800 text-white border-4 border-red-500'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}>
                        {status} ({getCount(status)})
                    </button>
                ))}
            </div>

            <div className="bg-white rounded-xl shadow-2xl overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Order ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Customer Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                                Student ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                                Pickup Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredOrders.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="6"
                                    className="p-10 text-center text-gray-500">
                                    No {filterStatus === 'All' ? '' : filterStatus.toLowerCase()} orders
                                    found.
                                </td>
                            </tr>
                        ) : (
                            filteredOrders.map((order) => (
                                <React.Fragment key={order.order_id}>
                                    <tr 
                                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                                        onClick={() => toggleDetails(order.order_id)}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-700">
                                            <div className="flex items-center gap-2">
                                                <svg 
                                                    xmlns="http://www.w3.org/2000/svg" 
                                                    fill="none" 
                                                    viewBox="0 0 24 24" 
                                                    strokeWidth={2} 
                                                    stroke="currentColor" 
                                                    className={`w-4 h-4 transition-transform duration-200 ${expandedOrder === order.order_id ? 'rotate-180' : ''}`}
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                                </svg>
                                                #{order.order_id}
                                            </div>
                                        </td>
                                        <td
                                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                                        >
                                            {order.user_name}
                                        </td>
                                        <td
                                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell"
                                        >
                                            {order.student_number}
                                        </td>
                                        <td
                                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell"
                                        >
                                            {order.pickup_date}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <StatusBadge
                                                status={order.status}
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="w-28 mx-auto flex justify-center">
                                                {order.status !== 'Completed' ? (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            updateOrderStatus(
                                                                order.order_id,
                                                                'Completed'
                                                            );
                                                        }}
                                                        className="bg-green-500 text-white py-1 px-3 rounded-full text-xs font-semibold hover:bg-green-600 transition-colors w-full">
                                                        Mark Done
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            updateOrderStatus(
                                                                order.order_id,
                                                                'Pending'
                                                            );
                                                        }}
                                                        className="bg-gray-200 text-gray-700 py-1 px-3 rounded-full text-xs font-semibold hover:bg-gray-300 transition-colors w-full">
                                                        Undo Archive
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                    {expandedOrder === order.order_id && (
                                        <OrderDetailRow order={order} />
                                    )}
                                </React.Fragment>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
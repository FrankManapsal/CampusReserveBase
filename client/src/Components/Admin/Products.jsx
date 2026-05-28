import React, { useState, useEffect } from 'react';

// --- API Helper ---
async function fetchProducts() {
    try {
        const response = await fetch('http://localhost:3000/'); 
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data; 
    } catch (error) {
        console.error("Failed to fetch products:", error.message);
        return [];
    }
}

// --- Helper: Get Image Source (Handles Base64 strings or Buffers) ---
const getImageSrc = (imgData) => {
    if (!imgData) return 'https://placehold.co/50x50?text=No+Img';
    
    // If it's already a Base64 string (starts with data:image...)
    if (typeof imgData === 'string' && imgData.startsWith('data:image')) {
        return imgData;
    }
    
    // If it's a Buffer object from SQLite { type: 'Buffer', data: [...] }
    if (imgData.type === 'Buffer' && Array.isArray(imgData.data)) {
        const bytes = new Uint8Array(imgData.data);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return `data:image/png;base64,${btoa(binary)}`;
    }

    return 'https://placehold.co/50x50?text=Invalid';
};

// --- Sub-components ---

const StockStatusBadge = ({ stock }) => {
    const isStocked = stock > 0;
    return (
        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${isStocked ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {isStocked ? 'In Stock' : 'Out of Stock'}
        </span>
    );
};

const AddProductForm = ({ onProductAdded }) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('uniform');
    const [stock, setStock] = useState(0);
    const [image, setImage] = useState(null); 
    const [inputKey, setInputKey] = useState(Date.now()); // Key to force re-render/reset of file input

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (e.g., limit to 2MB to prevent payload issues)
            if (file.size > 2 * 1024 * 1024) {
                alert("File is too large. Please select an image under 2MB.");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                // Convert file to Base64 string (Data URL) which serves as our "BLOB" for storage
                setImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const response = await fetch('http://localhost:3000/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    item_name: name, 
                    price: parseFloat(price), 
                    category, 
                    image: image, // Sends the Base64 string to be stored in the DB
                    stock: parseInt(stock),
                }),
            });

            if (!response.ok) {
                throw new Error(`Failed to add product: ${response.statusText}`);
            }

            alert('Product added successfully!');
            // Reset Form
            setName('');
            setPrice('');
            setStock(10);
            setImage(null);
            setInputKey(Date.now()); // Resets the file input field
            
            onProductAdded(); 
        } catch (error) {
            alert(`Error adding product: ${error.message}`);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-xl mb-8 border-t-4 border-red-800">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Add New Product</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-gray-600 mb-1">Product Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="p-2 border rounded w-full" />
                </div>
                <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-gray-600 mb-1">Price (₱)</label>
                    <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="p-2 border rounded w-full" />
                </div>
                <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-gray-600 mb-1">Category</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="p-2 border rounded w-full" required>
                        <option value="uniform">Uniform</option>
                        <option value="supply">Supply</option>
                        <option value="textbook">Textbook</option>
                        <option value="accessory">Accessory</option>
                    </select>
                </div>
                <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-gray-600 mb-1">Stock / Image</label>
                    <div className="flex space-x-2">
                        <input type="number" placeholder="Qty" value={stock} onChange={(e) => setStock(e.target.value)} required min="0" className="p-2 border rounded w-20" />
                        <label className="cursor-pointer bg-gray-200 hover:bg-gray-300 text-gray-700 p-2 rounded flex items-center justify-center flex-1 transition-colors">
                            <span className="text-xs font-semibold truncate max-w-[80px]">{image ? "✓ Set" : "Upload"}</span>
                            {/* Key added to force reset on submit */}
                            <input key={inputKey} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                        </label>
                    </div>
                </div>
                <button type="submit" className="bg-red-800 text-white py-2 rounded hover:bg-red-900 transition duration-150 font-semibold h-10">Add</button>
            </form>
            {image && (
                <div className="mt-2 flex items-center gap-2">
                    <p className="text-xs text-green-600 font-medium">✓ Image selected</p>
                    <img src={image} alt="Preview" className="h-8 w-8 object-cover rounded border" />
                </div>
            )}
        </div>
    );
};

const ProductRow = ({ product, isEditing, setEditingId, updateProduct }) => {
    const [editData, setEditData] = useState(product);

    const handleSave = () => {
        const { id, ...updatedFields } = editData;
        updatedFields.price = parseFloat(updatedFields.price) || 0;
        updatedFields.stock = parseInt(updatedFields.stock) || 0;
        updateProduct(id, updatedFields);
    };

    return (
        <tr className="hover:bg-gray-50 transition-colors">
            <td className="px-6 py-4 whitespace-nowrap">
                <img 
                    src={getImageSrc(product.image)} 
                    alt={product.item_name} 
                    className="h-10 w-10 rounded-full object-cover border border-gray-300 bg-gray-100" 
                />
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {isEditing ? (
                    <input 
                        type="text" 
                        value={editData.item_name} 
                        onChange={(e) => setEditData({ ...editData, item_name: e.target.value })} 
                        className="border rounded p-1 w-full"
                    />
                ) : (
                    product.item_name
                )}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                 {isEditing ? (
                    <select 
                        value={editData.category} 
                        onChange={(e) => setEditData({ ...editData, category: e.target.value })} 
                        className="border rounded p-1"
                    >
                        <option value="uniform">Uniform</option>
                        <option value="supply">Supply</option>
                        <option value="textbook">Textbook</option>
                        <option value="accessory">Accessory</option>
                    </select>
                ) : (
                    product.category
                )}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {isEditing ? (
                    <input 
                        type="number" 
                        value={editData.price} 
                        onChange={(e) => setEditData({ ...editData, price: e.target.value })} 
                        className="border rounded p-1 w-20"
                    />
                ) : (
                    `₱${product.price.toFixed(2)}`
                )}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {isEditing ? (
                    <input 
                        type="number" 
                        value={editData.stock} 
                        onChange={(e) => setEditData({ ...editData, stock: e.target.value })} 
                        className="border rounded p-1 w-16"
                    />
                ) : (
                    <StockStatusBadge stock={product.stock} />
                )}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                {isEditing ? (
                    <>
                        <button onClick={handleSave} className="text-green-600 hover:text-green-900 font-bold outline-0">Save</button>
                        <button onClick={() => setEditingId(null)} className="text-gray-500 hover:text-gray-700 outline-0">Cancel</button>
                    </>
                ) : (
                    <>
                        <button onClick={() => setEditingId(product.id)} className="text-blue-600 hover:text-blue-900 outline-0">Edit</button>
                        <button onClick={() => updateProduct(product.id, null)} className="text-red-600 hover:text-red-900 outline-0">Delete</button>
                    </>
                )}
            </td>
        </tr>
    );
};

// --- Main Products Component ---
export default function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingProductId, setEditingProductId] = useState(null);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const data = await fetchProducts();
            setProducts(data);
        } catch (err) {
            console.error(err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const updateProduct = async (id, updatedFields) => {
        const url = `http://localhost:3000/products/${id}`;
        let method = updatedFields ? 'PUT' : 'DELETE';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: updatedFields ? JSON.stringify(updatedFields) : null,
            });

            if (!response.ok) {
                throw new Error(`Failed to ${method === 'DELETE' ? 'delete' : 'update'} product: ${response.statusText}`);
            }

            alert(`Product ${method === 'DELETE' ? 'deleted' : 'updated'} successfully!`);
            setEditingProductId(null); // Exit editing mode
            loadProducts(); // Refresh the product list

        } catch (error) {
            alert(`Error processing product change: ${error.message}`);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading products...</div>;

    return (
        <div>
            <AddProductForm onProductAdded={loadProducts} />
            
            <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">Product Inventory ({products.length})</h2>
            <div className="bg-white rounded-xl shadow-2xl overflow-x-auto mb-10">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (₱)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {products.length === 0 ? (
                             <tr><td colSpan="7" className="p-10 text-center text-gray-500">No products found in inventory.</td></tr>
                        ) : (
                            products.map((product) => (
                                <ProductRow
                                    key={product.id}
                                    product={product}
                                    isEditing={editingProductId === product.id}
                                    setEditingId={setEditingProductId}
                                    updateProduct={updateProduct}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
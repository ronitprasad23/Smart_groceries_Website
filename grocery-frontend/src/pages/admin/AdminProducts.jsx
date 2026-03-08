import React, { useState, useRef, useEffect } from 'react';
import { Plus, Edit2, Trash2, CheckCircle, XCircle, Search, Package, Image as ImageIcon, Loader2 } from 'lucide-react';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: '', category_name: '', price: '', stock_quantity: '', is_active: true, image_url: '', description: ''
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:5000/api/products?limit=100');
            const data = await res.json();
            if (data.success) {
                setProducts(data.products);
            }
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (e.g. limit to 500KB)
            if (file.size > 500000) {
                alert('Image is too large. Please choose an image smaller than 500KB.');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, image_url: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const renderImage = (imgStr) => {
        if (!imgStr) return <Package size={20} color="#64748b" />;
        // Check if it's an emoji (rough check)
        if (imgStr.length <= 2 && !imgStr.startsWith('h') && !imgStr.startsWith('/')) {
            return <span style={{ fontSize: '1.2rem' }}>{imgStr}</span>;
        }
        // Relative paths (/assets/...) work from the root in Vite
        return <img src={imgStr} alt="product" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />;
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name,
                category_name: product.category_name,
                price: product.price,
                stock_quantity: product.stock_quantity,
                is_active: product.is_active,
                image_url: product.image_url,
                description: product.description || ''
            });
        } else {
            setEditingProduct(null);
            setFormData({ name: '', category_name: '', price: '', stock_quantity: '', is_active: true, image_url: '', description: '' });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        try {
            const url = editingProduct
                ? `http://localhost:5000/api/products/${editingProduct.id}`
                : 'http://localhost:5000/api/products';

            const method = editingProduct ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();
            if (data.success) {
                fetchProducts();
                handleCloseModal();
            } else {
                alert(data.message || 'Failed to save product');
            }
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Server error while saving product');
        }
    };

    const handleDeleteProduct = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                const res = await fetch(`http://localhost:5000/api/products/${id}`, {
                    method: 'DELETE'
                });
                const data = await res.json();
                if (data.success) {
                    setProducts(products.filter(p => p.id !== id));
                }
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    const handleToggleStatus = async (product) => {
        try {
            const res = await fetch(`http://localhost:5000/api/products/${product.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_active: !product.is_active })
            });
            const data = await res.json();
            if (data.success) {
                setProducts(products.map(p => p.id === product.id ? { ...p, is_active: !p.is_active } : p));
            }
        } catch (error) {
            console.error('Error toggling status:', error);
        }
    };

    const handleStockChange = async (id, newStock) => {
        try {
            const res = await fetch(`http://localhost:5000/api/products/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stock_quantity: parseInt(newStock) || 0 })
            });
            const data = await res.json();
            if (data.success) {
                setProducts(products.map(p => p.id === id ? { ...p, stock_quantity: parseInt(newStock) || 0 } : p));
            }
        } catch (error) {
            console.error('Error updating stock:', error);
        }
    };

    const filteredProducts = products.filter(p => {
        const pName = p?.name || '';
        const pCat = p?.category_name || '';
        const search = searchTerm || '';
        return pName.toLowerCase().includes(search.toLowerCase()) ||
            pCat.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div style={{ padding: '1rem' }}>
            {/* Header section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>
                        Product Management
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1rem' }}>
                        Manage your inventory, pricing, and stock levels in real-time.
                    </p>
                </div>
                <button onClick={() => handleOpenModal()} style={{
                    display: 'flex', alignItems: 'center', gap: '0.6rem',
                    background: '#6366f1', color: 'white', padding: '0.9rem 1.8rem',
                    borderRadius: '14px', border: 'none', fontWeight: 700, cursor: 'pointer',
                    boxShadow: '0 10px 15px -3px rgba(99, 102, 241, 0.3)',
                    transition: 'transform 0.2s'
                }}>
                    <Plus size={20} /> Add New Product
                </button>
            </div>

            {/* Controls section */}
            <div style={{
                background: 'white', padding: '1.5rem', borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', marginBottom: '1.5rem',
                display: 'flex', gap: '1rem', border: '1px solid #f1f5f9'
            }}>
                <div style={{
                    display: 'flex', alignItems: 'center', background: '#f8fafc',
                    padding: '0.5rem 1rem', borderRadius: '12px', flex: 1, border: '1px solid #e2e8f0'
                }}>
                    <Search size={22} style={{ color: '#94a3b8', marginRight: '0.75rem' }} />
                    <input
                        type="text"
                        placeholder="Search products by name or category..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', color: '#1e293b', fontSize: '1rem' }}
                    />
                </div>
            </div>

            {/* List Table */}
            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
                    <Loader2 className="animate-spin" size={40} color="#6366f1" />
                </div>
            ) : (
                <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.04)', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                                <th style={thStyle}>Image</th>
                                <th style={thStyle}>Name</th>
                                <th style={thStyle}>Category</th>
                                <th style={thStyle}>Price</th>
                                <th style={thStyle}>Stock</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map(product => (
                                <tr key={product.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}>
                                    <td style={{ padding: '1.25rem' }}>
                                        <div style={{ width: '48px', height: '48px', background: '#f1f5f9', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                            {renderImage(product.image_url)}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.25rem', fontWeight: 600, color: '#1e293b' }}>{product.name}</td>
                                    <td style={{ padding: '1.25rem', color: '#64748b' }}>
                                        <span style={{ background: '#f1f5f9', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                                            {product.category_name}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1.25rem', color: '#1e293b', fontWeight: 700 }}>${Number(product.price).toFixed(2)}</td>
                                    <td style={{ padding: '1.25rem' }}>
                                        <input
                                            type="number"
                                            value={product.stock_quantity}
                                            onChange={(e) => handleStockChange(product.id, e.target.value)}
                                            style={{ width: '70px', padding: '0.4rem', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center', fontWeight: 600 }}
                                        />
                                    </td>
                                    <td style={{ padding: '1.25rem' }}>
                                        <button
                                            onClick={() => handleToggleStatus(product)}
                                            style={{
                                                border: 'none', background: product.is_active ? '#ecfdf5' : '#fef2f2', cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', gap: '0.4rem',
                                                color: product.is_active ? '#10b981' : '#ef4444',
                                                padding: '0.4rem 0.8rem', borderRadius: '20px', transition: 'all 0.2s'
                                            }}
                                        >
                                            {product.is_active ? <CheckCircle size={16} /> : <XCircle size={16} />}
                                            <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>{product.is_active ? 'Active' : 'Inactive'}</span>
                                        </button>
                                    </td>
                                    <td style={{ padding: '1.25rem' }}>
                                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                                            <button onClick={() => handleOpenModal(product)} style={iconBtnStyle} title="Edit Product">
                                                <Edit2 size={18} color="#6366f1" />
                                            </button>
                                            <button onClick={() => handleDeleteProduct(product.id)} style={iconBtnStyle} title="Delete Product">
                                                <Trash2 size={18} color="#ef4444" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredProducts.length === 0 && (
                        <div style={{ padding: '5rem', textAlign: 'center', color: '#94a3b8' }}>
                            <Package size={64} style={{ margin: '0 auto', marginBottom: '1.5rem', opacity: 0.2 }} />
                            <p style={{ fontSize: '1.1rem', fontWeight: 500 }}>No products found in the database.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Form Modal */}
            {isModalOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b' }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                            <button onClick={handleCloseModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={24} /></button>
                        </div>

                        <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                                <div style={formGroupStyle}>
                                    <label style={labelStyle}>Product Name</label>
                                    <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required style={inputStyle} placeholder="Fresh Organic Apples" />
                                </div>
                                <div style={formGroupStyle}>
                                    <label style={labelStyle}>Category Name</label>
                                    <input type="text" value={formData.category_name} onChange={e => setFormData({ ...formData, category_name: e.target.value })} required style={inputStyle} placeholder="Fruits" />
                                </div>
                            </div>

                            <div style={formGroupStyle}>
                                <label style={labelStyle}>Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
                                    placeholder="Enter product details..."
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                                <div style={formGroupStyle}>
                                    <label style={labelStyle}>Price ($)</label>
                                    <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required style={inputStyle} placeholder="0.00" />
                                </div>
                                <div style={formGroupStyle}>
                                    <label style={labelStyle}>Initial Stock</label>
                                    <input type="number" value={formData.stock_quantity} onChange={e => setFormData({ ...formData, stock_quantity: e.target.value })} required style={inputStyle} placeholder="e.g. 50" />
                                </div>
                            </div>

                            <div style={formGroupStyle}>
                                <label style={labelStyle}>Image (Upload, Emoji, or URL)</label>
                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <input type="text" value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} placeholder="🍎, https://..., or upload" style={{ ...inputStyle, flex: 1 }} />
                                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} style={{ display: 'none' }} />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current.click()}
                                        style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                    >
                                        <ImageIcon size={20} color="#64748b" />
                                    </button>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', background: '#f8fafc', padding: '1rem', borderRadius: '12px' }}>
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={formData.is_active}
                                    onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                                    style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#6366f1' }}
                                />
                                <label htmlFor="is_active" style={{ fontWeight: 600, color: '#1e293b', cursor: 'pointer' }}>Product is Active (Visible to users)</label>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" onClick={handleCloseModal} style={{ padding: '0.8rem 1.6rem', border: '1px solid #e2e8f0', background: 'white', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', color: '#64748b' }}>
                                    Cancel
                                </button>
                                <button type="submit" style={{ padding: '0.8rem 2rem', border: 'none', background: '#6366f1', color: 'white', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.2)' }}>
                                    {editingProduct ? 'Update Product' : 'Add Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Internal styles
const thStyle = { padding: '1.25rem', color: '#64748b', fontWeight: 700, borderBottom: '1px solid #f1f5f9', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' };
const iconBtnStyle = { border: 'none', background: '#f8fafc', padding: '0.6rem', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' };
const modalContentStyle = { background: 'white', padding: '2.5rem', borderRadius: '24px', width: '100%', maxWidth: '600px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)', maxHeight: '90vh', overflowY: 'auto' };
const formGroupStyle = { display: 'flex', flexDirection: 'column', gap: '0.5rem' };
const labelStyle = { fontSize: '0.9rem', fontWeight: 700, color: '#475569', marginLeft: '0.2rem' };
const inputStyle = { padding: '0.8rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s', color: '#1e293b' };
const X = ({ size }) => <XCircle size={size} />;

export default AdminProducts;

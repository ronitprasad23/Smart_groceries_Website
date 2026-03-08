import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PackageOpen, Calendar, DollarSign, Clock, ChevronRight, Package, Box } from 'lucide-react';

const MyOrders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchMyOrders();
    }, []);

    const fetchMyOrders = async () => {
        const localUser = JSON.parse(localStorage.getItem('userData'));
        if (!localUser || !localUser.id) {
            navigate('/user-login');
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/orders/user/${localUser.id}`);
            const data = await res.json();

            if (data.success) {
                setOrders(data.orders);
            } else {
                setError(data.message || 'Failed to fetch orders');
            }
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError('Server error while loading orders');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'pending': return { bg: '#fef3c7', text: '#d97706', border: '#fde68a' };
            case 'confirmed': return { bg: '#e0e7ff', text: '#4338ca', border: '#c7d2fe' };
            case 'shipped': return { bg: '#dbeafe', text: '#1d4ed8', border: '#bfdbfe' };
            case 'delivered': return { bg: '#d1fae5', text: '#059669', border: '#a7f3d0' };
            case 'cancelled': return { bg: '#fee2e2', text: '#dc2626', border: '#fecaca' };
            default: return { bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' };
        }
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    // Helper for images
    const renderImage = (imgSrc) => {
        if (!imgSrc) return null;
        if (imgSrc.startsWith('data:image')) return imgSrc;
        if (imgSrc.startsWith('http')) return imgSrc;
        return `http://localhost:5000${imgSrc}`; // Backend absolute path fallback
    };

    if (loading) {
        return (
            <div className="orders-loading">
                <Box className="animate-bounce mb-4" size={48} color="#6366f1" />
                <p>Loading your order history...</p>
            </div>
        );
    }

    return (
        <div className="my-orders-container">
            <div className="orders-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <div className="header-icon-wrapper">
                        <PackageOpen size={28} color="#6366f1" />
                    </div>
                    <h1>My Orders</h1>
                </div>
                <p>View and track your previous purchases</p>
            </div>

            {error && <div className="orders-error">{error}</div>}

            {!loading && orders.length === 0 && !error && (
                <div className="empty-orders">
                    <Package size={64} className="empty-icon" />
                    <h2>No orders yet</h2>
                    <p>Looks like you haven't made any purchases yet.</p>
                    <button onClick={() => navigate('/shop')} className="shop-btn">
                        Start Shopping
                    </button>
                </div>
            )}

            <div className="orders-list">
                {orders.map((order) => (
                    <div key={order.id} className="order-card">
                        <div className="order-card-header">
                            <div className="order-meta">
                                <span className="order-id">Order #{order.id}</span>
                                <div className="order-date">
                                    <Calendar size={14} />
                                    <span>{formatDate(order.created_at)}</span>
                                </div>
                            </div>
                            <div
                                className="order-status-badge"
                                style={{
                                    backgroundColor: getStatusColor(order.status).bg,
                                    color: getStatusColor(order.status).text,
                                    border: `1px solid ${getStatusColor(order.status).border}`
                                }}
                            >
                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </div>
                        </div>

                        <div className="order-items-scroll">
                            {order.items && order.items.map((item, index) => (
                                <div key={index} className="order-item-row">
                                    <div className="item-image-wrapper">
                                        <img
                                            src={renderImage(item.image_url) || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop"}
                                            alt={item.name}
                                            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop"; }}
                                        />
                                    </div>
                                    <div className="item-details">
                                        <h4>{item.name}</h4>
                                        <p>Qty: {item.quantity}</p>
                                    </div>
                                    <div className="item-price">
                                        ${(Number(item.price_at_purchase) * item.quantity).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="order-card-footer">
                            <div className="total-amount">
                                <span>Total Amount:</span>
                                <strong>${Number(order.total_amount).toFixed(2)}</strong>
                            </div>
                            <button
                                className="view-details-btn"
                                onClick={() => navigate(`/order-success/${order.id}`)}
                            >
                                View Receipt <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <style>{`
                .my-orders-container {
                    max-width: 1000px;
                    margin: 0 auto;
                    padding: 3rem 5%;
                    font-family: 'Outfit', sans-serif;
                    min-height: 80vh;
                }
                .orders-loading {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    height: 60vh;
                    font-size: 1.25rem;
                    color: #64748b;
                    font-weight: 500;
                }
                .animate-bounce {
                    animation: bounce 1s infinite;
                }
                @keyframes bounce {
                    0%, 100% { transform: translateY(-25%); animation-timing-function: cubic-bezier(0.8,0,1,1); }
                    50% { transform: translateY(0); animation-timing-function: cubic-bezier(0,0,0.2,1); }
                }
                .orders-header {
                    margin-bottom: 3rem;
                }
                .header-icon-wrapper {
                    background: #e0e7ff;
                    padding: 0.75rem;
                    borderRadius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .orders-header h1 {
                    font-size: 2.5rem;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0;
                    letter-spacing: -0.5px;
                }
                .orders-header p {
                    color: #64748b;
                    font-size: 1.1rem;
                    margin-top: 0.5rem;
                }
                .empty-orders {
                    background: white;
                    border-radius: 24px;
                    padding: 5rem 2rem;
                    text-align: center;
                    border: 2px dashed #e2e8f0;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 1rem;
                }
                .empty-icon {
                    color: #cbd5e1;
                    margin-bottom: 1rem;
                }
                .empty-orders h2 {
                    font-size: 1.75rem;
                    color: #1e293b;
                    margin: 0;
                }
                .empty-orders p {
                    color: #64748b;
                    margin: 0 0 1.5rem 0;
                }
                .shop-btn {
                    background: #6366f1;
                    color: white;
                    border: none;
                    padding: 1rem 2rem;
                    border-radius: 12px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                    box-shadow: 0 4px 14px rgba(99,102,241,0.2);
                }
                .shop-btn:hover {
                    background: #4f46e5;
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(99,102,241,0.3);
                }
                .orders-error {
                    background: #fee2e2;
                    color: #dc2626;
                    padding: 1rem 1.5rem;
                    border-radius: 12px;
                    border: 1px solid #fca5a5;
                    margin-bottom: 2rem;
                    font-weight: 500;
                }
                .orders-list {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }
                .order-card {
                    background: white;
                    border-radius: 20px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.04);
                    border: 1px solid #f1f5f9;
                    overflow: hidden;
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .order-card:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 15px 35px rgba(0,0,0,0.06);
                }
                .order-card-header {
                    padding: 1.5rem 2rem;
                    border-bottom: 1px solid #f1f5f9;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: #f8fafc;
                }
                .order-meta {
                    display: flex;
                    flex-direction: column;
                    gap: 0.25rem;
                }
                .order-id {
                    font-weight: 800;
                    color: #0f172a;
                    font-size: 1.1rem;
                }
                .order-date {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #64748b;
                    font-size: 0.9rem;
                    font-weight: 500;
                }
                .order-status-badge {
                    padding: 0.5rem 1.25rem;
                    border-radius: 9999px;
                    font-weight: 700;
                    font-size: 0.85rem;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                }
                .order-items-scroll {
                    padding: 1rem 2rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .order-item-row {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                    padding: 1rem;
                    border-radius: 14px;
                    background: #ffffff;
                    border: 1px solid #f1f5f9;
                    transition: background 0.2s;
                }
                .order-item-row:hover {
                    background: #f8fafc;
                }
                .item-image-wrapper {
                    width: 60px;
                    height: 60px;
                    border-radius: 10px;
                    overflow: hidden;
                    flex-shrink: 0;
                    border: 1px solid #e2e8f0;
                    background: #f8fafc;
                }
                .item-image-wrapper img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                .item-details {
                    flex-grow: 1;
                }
                .item-details h4 {
                    margin: 0 0 0.25rem 0;
                    color: #1e293b;
                    font-size: 1rem;
                    font-weight: 600;
                }
                .item-details p {
                    margin: 0;
                    color: #64748b;
                    font-size: 0.9rem;
                }
                .item-price {
                    font-weight: 700;
                    color: #0f172a;
                    font-size: 1.1rem;
                }
                .order-card-footer {
                    padding: 1.5rem 2rem;
                    background: #fcfcfd;
                    border-top: 1px solid #f1f5f9;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .total-amount {
                    display: flex;
                    flex-direction: column;
                }
                .total-amount span {
                    font-size: 0.85rem;
                    color: #64748b;
                    font-weight: 600;
                    text-transform: uppercase;
                }
                .total-amount strong {
                    font-size: 1.5rem;
                    color: #0f172a;
                    font-weight: 800;
                }
                .view-details-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: white;
                    color: #6366f1;
                    border: 2px solid #e0e7ff;
                    padding: 0.75rem 1.5rem;
                    border-radius: 12px;
                    font-weight: 700;
                    font-size: 0.95rem;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .view-details-btn:hover {
                    background: #e0e7ff;
                    color: #4338ca;
                }
                
                @media (max-width: 768px) {
                    .order-card-header, .order-card-footer {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 1rem;
                    }
                    .order-status-badge {
                        align-self: flex-start;
                    }
                    .view-details-btn {
                        width: 100%;
                        justify-content: center;
                    }
                }
            `}</style>
        </div>
    );
};

export default MyOrders;

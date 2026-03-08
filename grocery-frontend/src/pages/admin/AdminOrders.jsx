import React, { useState, useEffect } from 'react';
import { Search, Eye, Edit2, XCircle, CheckCircle, Clock, Truck, Package, AlertCircle } from 'lucide-react';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedOrderItems, setSelectedOrderItems] = useState([]);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://localhost:5000/api/orders');
            const data = await response.json();
            if (data.success) {
                setOrders(data.orders);
            } else {
                setError('Failed to fetch orders');
            }
        } catch (err) {
            setError('Server connection failed');
        } finally {
            setLoading(false);
        }
    };

    const fetchOrderDetails = async (id) => {
        try {
            const response = await fetch(`http://localhost:5000/api/orders/${id}`);
            const data = await response.json();
            if (data.success) {
                setSelectedOrder(data.order);
                setSelectedOrderItems(data.items);
                setIsDetailsModalOpen(true);
            }
        } catch (err) {
            alert('Failed to load order details');
        }
    };

    const handleViewDetails = (id) => {
        fetchOrderDetails(id);
    };

    const handleOpenStatusUpdate = (order) => {
        setSelectedOrder(order);
        setIsStatusModalOpen(true);
    };

    const handleUpdateStatus = async (newStatus) => {
        if (!selectedOrder) return;

        try {
            const response = await fetch(`http://localhost:5000/api/orders/${selectedOrder.id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus.toLowerCase() })
            });

            const data = await response.json();
            if (data.success) {
                setOrders(orders.map(o => o.id === selectedOrder.id ? { ...o, status: newStatus.toLowerCase() } : o));
                setIsStatusModalOpen(false);
                setSelectedOrder(null);
            } else {
                alert(data.message || 'Failed to update status');
            }
        } catch (err) {
            alert('Server error while updating status');
        }
    };

    const handleCancelOrder = async (id) => {
        if (window.confirm('Are you sure you want to cancel this order?')) {
            try {
                const response = await fetch(`http://localhost:5000/api/orders/${id}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'cancelled' })
                });

                const data = await response.json();
                if (data.success) {
                    setOrders(orders.map(o => o.id === id ? { ...o, status: 'cancelled' } : o));
                }
            } catch (err) {
                alert('Failed to cancel order');
            }
        }
    };

    // Filter Logic
    const filteredOrders = orders.filter(order => {
        const matchesSearch =
            (order.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.id.toString().includes(searchTerm);

        const matchesStatus = statusFilter === 'All' || order.status.toLowerCase() === statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    // UI Helpers
    const getStatusStyle = (status) => {
        const s = status.toLowerCase();
        switch (s) {
            case 'pending': return { bg: '#fef3c7', text: '#d97706', icon: <Clock size={16} /> };
            case 'confirmed': return { bg: '#dcfce7', text: '#16a34a', icon: <CheckCircle size={16} /> };
            case 'shipped': return { bg: '#e0e7ff', text: '#4f46e5', icon: <Truck size={16} /> };
            case 'delivered': return { bg: '#dcfce7', text: '#059669', icon: <CheckCircle size={16} /> };
            case 'cancelled': return { bg: '#fee2e2', text: '#ef4444', icon: <XCircle size={16} /> };
            default: return { bg: '#f3f4f6', text: '#6b7280', icon: <Package size={16} /> };
        }
    };

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>
                    Order Management
                </h1>
                <p style={{ color: '#64748b', fontSize: '1rem' }}>
                    Track, update, and manage customer orders efficiently.
                </p>
            </div>

            {/* Controls */}
            <div style={{
                background: 'white', padding: '1.5rem', borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', marginBottom: '1.5rem',
                display: 'flex', gap: '1rem', flexWrap: 'wrap', border: '1px solid #f1f5f9'
            }}>
                <div style={{
                    display: 'flex', alignItems: 'center', background: '#f8fafc',
                    padding: '0.5rem 1rem', borderRadius: '10px', flex: '1 1 300px', border: '1px solid #e2e8f0'
                }}>
                    <Search size={20} style={{ color: '#94a3b8', marginRight: '0.5rem' }} />
                    <input
                        type="text"
                        placeholder="Search by Order ID or Customer Name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', color: '#1e293b' }}
                    />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, color: '#64748b', fontSize: '0.875rem' }}>Filter:</span>
                    {['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            style={{
                                padding: '0.5rem 1rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer',
                                background: statusFilter === status ? '#6366f1' : 'white',
                                color: statusFilter === status ? 'white' : '#64748b',
                                border: `1px solid ${statusFilter === status ? '#6366f1' : '#e2e8f0'}`,
                                transition: 'all 0.2s'
                            }}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '5rem' }}>Loading Orders...</div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '5rem', color: '#ef4444' }}>
                    <AlertCircle size={48} style={{ margin: '0 auto 1rem' }} />
                    <p>{error}</p>
                    <button onClick={fetchOrders} style={{ marginTop: '1rem', color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Try Again</button>
                </div>
            ) : (
                <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={thStyle}>Order ID</th>
                                <th style={thStyle}>Date & Time</th>
                                <th style={thStyle}>Customer</th>
                                <th style={thStyle}>Total Amount</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.length > 0 ? filteredOrders.map((order, idx) => (
                                <tr key={order.id} style={{ borderBottom: idx !== filteredOrders.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                                    <td style={tdStyle}><span style={{ fontWeight: 600, color: '#1e293b' }}>#{order.id}</span></td>
                                    <td style={tdStyle}>
                                        <div style={{ color: '#1e293b' }}>{new Date(order.created_at).toLocaleDateString()}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(order.created_at).toLocaleTimeString()}</div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ fontWeight: 500, color: '#1e293b' }}>{order.full_name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{order.email}</div>
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={{ fontWeight: 600, color: '#1e293b' }}>${Number(order.total_amount).toFixed(2)}</span>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                                            padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.875rem', fontWeight: 600,
                                            backgroundColor: getStatusStyle(order.status).bg, color: getStatusStyle(order.status).text
                                        }}>
                                            {getStatusStyle(order.status).icon} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => handleViewDetails(order.id)} style={iconBtnStyle} title="View Details">
                                                <Eye size={18} color="#10b981" />
                                            </button>
                                            <button onClick={() => handleOpenStatusUpdate(order)} style={iconBtnStyle} title="Update Status">
                                                <Edit2 size={18} color="#3b82f6" />
                                            </button>
                                            {order.status.toLowerCase() !== 'cancelled' && (
                                                <button onClick={() => handleCancelOrder(order.id)} style={iconBtnStyle} title="Cancel Order">
                                                    <XCircle size={18} color="#ef4444" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>
                                        <Package size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.3 }} />
                                        <p>No orders found matching your criteria.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* View Details Modal */}
            {isDetailsModalOpen && selectedOrder && (
                <div style={modalOverlayStyle}>
                    <div style={{ ...modalContentStyle, maxWidth: '650px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
                            <h2 style={{ color: '#1e293b', margin: 0 }}>Order Detail <span style={{ color: '#6366f1' }}>#{selectedOrder.id}</span></h2>
                            <button onClick={() => setIsDetailsModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                            <div>
                                <h4 style={sectionLabelStyle}>Customer Info</h4>
                                <p style={detailTextStyle}><strong>Name:</strong> {selectedOrder.full_name}</p>
                                <p style={detailTextStyle}><strong>Email:</strong> {selectedOrder.email}</p>
                                <p style={detailTextStyle}><strong>Payment:</strong> {selectedOrder.payment_method}</p>
                            </div>
                            <div>
                                <h4 style={sectionLabelStyle}>Shipping Details</h4>
                                <p style={{ ...detailTextStyle, lineHeight: '1.5' }}>{selectedOrder.shipping_address}</p>
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <h4 style={sectionLabelStyle}>Order Items</h4>
                            <div style={{ background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                                {selectedOrderItems.map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: idx !== selectedOrderItems.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'white', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                                                <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>{item.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Qty: {item.quantity} × ${Number(item.price_at_purchase).toFixed(2)}</div>
                                            </div>
                                        </div>
                                        <div style={{ fontWeight: 700, color: '#1e293b' }}>${(item.quantity * item.price_at_purchase).toFixed(2)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontWeight: 600, color: '#64748b' }}>Status:</span>
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.4rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700,
                                    backgroundColor: getStatusStyle(selectedOrder.status).bg, color: getStatusStyle(selectedOrder.status).text
                                }}>
                                    {selectedOrder.status.toUpperCase()}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Total Amount</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b' }}>
                                    ${Number(selectedOrder.total_amount).toFixed(2)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Update Status Modal */}
            {isStatusModalOpen && selectedOrder && (
                <div style={modalOverlayStyle}>
                    <div style={{ ...modalContentStyle, maxWidth: '400px' }}>
                        <h2 style={{ marginBottom: '1.5rem', color: '#1e293b', fontSize: '1.25rem' }}>Update Status: Order #{selectedOrder.id}</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
                                <button
                                    key={status}
                                    onClick={() => handleUpdateStatus(status)}
                                    style={{
                                        padding: '1rem', borderRadius: '12px',
                                        border: `2px solid ${selectedOrder.status.toLowerCase() === status.toLowerCase() ? '#6366f1' : '#e2e8f0'}`,
                                        background: selectedOrder.status.toLowerCase() === status.toLowerCase() ? '#f5f7ff' : 'white',
                                        color: '#1e293b', fontWeight: 600, cursor: 'pointer', textAlign: 'left',
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {status}
                                    {selectedOrder.status.toLowerCase() === status.toLowerCase() && <CheckCircle size={20} color="#6366f1" />}
                                </button>
                            ))}
                        </div>
                        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <button onClick={() => setIsStatusModalOpen(false)} style={{ padding: '0.75rem 1.5rem', background: '#f1f5f9', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, color: '#475569' }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Styles
const thStyle = { padding: '1.25rem 1rem', color: '#64748b', fontWeight: 600, borderBottom: '1px solid #f1f5f9', fontSize: '0.875rem' };
const tdStyle = { padding: '1.25rem 1rem', verticalAlign: 'middle' };
const iconBtnStyle = { border: 'none', background: '#f8fafc', padding: '0.6rem', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' };
const modalContentStyle = { background: 'white', padding: '2rem', borderRadius: '20px', width: '100%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)', maxHeight: '90vh', overflowY: 'auto' };
const sectionLabelStyle = { fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8', marginBottom: '0.75rem', fontWeight: 700 };
const detailTextStyle = { margin: '0.25rem 0', color: '#1e293b', fontSize: '0.95rem' };

export default AdminOrders;

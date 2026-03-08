import React, { useState, useEffect } from 'react';
import { Search, Eye, Shield, ShieldOff, Lock, Unlock, Trash2, Users, Package, XCircle, CheckCircle, UserCircle } from 'lucide-react';

const AdminUsers = () => {
    const adminUser = JSON.parse(localStorage.getItem('adminUser')) || { name: 'Admin', role: 'admin' };
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/users');
                const data = await response.json();
                if (data.success) {
                    setUsers(data.users);
                }
            } catch (error) {
                console.error('Failed to fetch users from database:', error);
            }
        };
        fetchUsers();
    }, []);

    const [searchTerm, setSearchTerm] = useState('');
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [userOrders, setUserOrders] = useState([]);

    // Filter Logic
    const filteredUsers = (users || []).filter(user => {
        const query = searchTerm.toLowerCase();
        return (
            (user?.name || '').toLowerCase().includes(query) ||
            (user?.email || '').toLowerCase().includes(query)
        );
    });

    // Actions
    const handleToggleRole = async (id, currentRole) => {
        try {
            const newRole = currentRole === 'admin' ? 'user' : 'admin';
            const response = await fetch(`http://localhost:5000/api/users/${id}/role`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: newRole })
            });
            if (response.ok) {
                setUsers(users.map(u => u.id === id ? { ...u, role: newRole } : u));
            }
        } catch (e) {
            console.error('Error toggling role', e);
        }
    };

    const handleToggleBlock = async (id, currentStatus) => {
        try {
            const newStatus = currentStatus === 'Blocked' ? 'Active' : 'Blocked';
            const response = await fetch(`http://localhost:5000/api/users/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (response.ok) {
                setUsers(users.map(u => u.id === id ? { ...u, status: newStatus } : u));
            }
        } catch (e) {
            console.error('Error toggling status', e);
        }
    };

    const handleDeleteUser = async (id) => {
        if (window.confirm('Are you sure you want to permanently delete this user from the database?')) {
            try {
                const response = await fetch(`http://localhost:5000/api/users/${id}`, {
                    method: 'DELETE'
                });
                if (response.ok) {
                    setUsers(users.filter(u => u.id !== id));
                }
            } catch (e) {
                console.error('Error deleting user', e);
            }
        }
    };

    const handleViewHistory = (user) => {
        setSelectedUser(user);

        // Fetch mock orders to find this user's specific history
        const allOrders = JSON.parse(localStorage.getItem('adminOrders')) || [];
        // In a real app we'd match by user ID, but mock uses name/email so we do a fuzzy match
        const matchingOrders = allOrders.filter(o => o.email === user.email || o.customerName === user.name);

        setUserOrders(matchingOrders);
        setIsHistoryModalOpen(true);
    };

    // UI Helpers
    const getRoleBadge = (role) => {
        if (role === 'admin') return <span style={{ padding: '0.25rem 0.5rem', background: '#e0e7ff', color: '#4f46e5', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Admin</span>;
        return <span style={{ padding: '0.25rem 0.5rem', background: '#f3f4f6', color: '#6b7280', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>User</span>;
    };

    const getStatusBadge = (status) => {
        if (status === 'Active') return <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#10b981', fontWeight: 600, fontSize: '0.875rem' }}><CheckCircle size={14} /> Active</span>;
        return <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#ef4444', fontWeight: 600, fontSize: '0.875rem' }}><XCircle size={14} /> Blocked</span>;
    };

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '0.5rem' }}>
                    User Management
                </h1>
                <p style={{ color: 'var(--text-light)', fontSize: '1rem' }}>
                    Manage customer accounts, roles, and security settings.
                </p>
            </div>

            {/* Controls */}
            <div style={{
                background: 'var(--surface-color)', padding: '1rem', borderRadius: '12px',
                boxShadow: 'var(--shadow)', marginBottom: '1.5rem', display: 'flex'
            }}>
                <div style={{
                    display: 'flex', alignItems: 'center', background: 'var(--bg-color)',
                    padding: '0.5rem 1rem', borderRadius: '8px', flex: 1, border: '1px solid var(--border-color)'
                }}>
                    <Search size={20} style={{ color: 'var(--text-light)', marginRight: '0.5rem' }} />
                    <input
                        type="text"
                        placeholder="Search users by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', color: 'var(--text-dark)' }}
                    />
                </div>
            </div>

            {/* Users Table */}
            <div style={{ background: 'var(--surface-color)', borderRadius: '12px', boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'var(--bg-color)' }}>
                        <tr>
                            <th style={thStyle}>User</th>
                            <th style={thStyle}>Role</th>
                            <th style={thStyle}>Status</th>
                            <th style={thStyle}>Joined</th>
                            <th style={thStyle}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.length > 0 ? filteredUsers.map((user, idx) => (
                            <tr key={user?.id || idx} style={{ borderBottom: idx !== filteredUsers.length - 1 ? '1px solid var(--border-color)' : 'none', opacity: user?.status === 'Blocked' ? 0.6 : 1 }}>
                                <td style={tdStyle}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.25rem' }}>
                                            {user && user.name ? String(user.name).charAt(0).toUpperCase() : 'U'}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{user?.name || 'Unknown User'}</div>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>{user?.email || 'No email provided'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td style={tdStyle}>{getRoleBadge(user?.role)}</td>
                                <td style={tdStyle}>{getStatusBadge(user?.status)}</td>
                                <td style={tdStyle}>
                                    <div style={{ color: 'var(--text-dark)', fontSize: '0.875rem' }}>{user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : 'Unknown Date'}</div>
                                </td>
                                <td style={tdStyle}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => handleViewHistory(user)} style={iconBtnStyle} title="View Order History">
                                            <Eye size={18} color="#10b981" />
                                        </button>
                                        <button onClick={() => handleToggleRole(user?.id, user?.role)} style={iconBtnStyle} title={user?.role === 'admin' ? "Demote to User" : "Promote to Admin"}>
                                            {user?.role === 'admin' ? <ShieldOff size={18} color="#f59e0b" /> : <Shield size={18} color="#3b82f6" />}
                                        </button>
                                        <button onClick={() => handleToggleBlock(user?.id, user?.status)} style={iconBtnStyle} title={user?.status === 'Blocked' ? "Unblock User" : "Block User"}>
                                            {user?.status === 'Blocked' ? <Unlock size={18} color="#10b981" /> : <Lock size={18} color="#ef4444" />}
                                        </button>
                                        <button onClick={() => handleDeleteUser(user?.id)} style={iconBtnStyle} title="Delete User">
                                            <Trash2 size={18} color="#ef4444" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>
                                    <Users size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.5 }} />
                                    <p>No users found matching your search.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Order History Modal */}
            {isHistoryModalOpen && selectedUser && (
                <div style={modalOverlayStyle}>
                    <div style={{ ...modalContentStyle, maxWidth: '700px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                            <h2 style={{ color: 'var(--text-dark)', margin: 0 }}>
                                Order History: <span style={{ color: 'var(--primary)' }}>{selectedUser.name}</span>
                            </h2>
                            <button onClick={() => setIsHistoryModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}>
                                <XCircle size={24} />
                            </button>
                        </div>

                        {userOrders.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '60vh', overflowY: 'auto', paddingRight: '0.5rem' }}>
                                {userOrders.map(order => (
                                    <div key={order.id} style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem', background: 'var(--surface-color)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>Order #{order.id}</div>
                                            <div style={{ fontWeight: 600, color: 'var(--text-light)' }}>{new Date(order.date).toLocaleDateString()}</div>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>{order.items?.length || 0} items</div>
                                            <div style={{ fontWeight: 700, color: 'var(--primary)' }}>${Number(order.totalAmount).toFixed(2)}</div>
                                        </div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-dark)', background: 'var(--bg-color)', padding: '0.5rem', borderRadius: '4px' }}>
                                            <span style={{ fontWeight: 600 }}>Status:</span> {order.status}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)', background: 'var(--bg-color)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                                <Package size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.5 }} />
                                <p>This user hasn't placed any orders yet.</p>
                            </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                            <button onClick={() => setIsHistoryModalOpen(false)} style={{ padding: '0.75rem 1.5rem', background: 'var(--primary)', color: 'white', borderRadius: '8px', border: 'none', fontWeight: 600, cursor: 'pointer' }}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

// Styles
const thStyle = { padding: '1rem', color: 'var(--text-light)', fontWeight: 600, borderBottom: '1px solid var(--border-color)' };
const tdStyle = { padding: '1rem' };
const iconBtnStyle = { border: 'none', background: 'var(--bg-color)', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 };
const modalContentStyle = { background: 'var(--surface-color)', padding: '2rem', borderRadius: '12px', width: '100%', boxShadow: 'var(--shadow)' };

export default AdminUsers;

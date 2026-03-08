import React, { useState, useEffect } from 'react';
import { Users, ShoppingCart, DollarSign, Package, AlertTriangle, List, ArrowUpRight, TrendingUp, MessageSquare, Star } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        users: 0,
        orders: 0,
        revenue: '$0',
        products: 0,
        lowStock: 0,
        categories: 0,
        reviews: 0,
        avgRating: 0
    });
    const [recentLogins, setRecentLogins] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch Stats
                const statsResponse = await fetch('http://localhost:5000/api/dashboard/stats');
                const statsData = await statsResponse.json();

                // localStorage fallbacks for demo data
                const storedProducts = JSON.parse(localStorage.getItem('adminProducts')) || [];
                const storedCategories = JSON.parse(localStorage.getItem('adminCategories')) || [];
                const storedOrders = JSON.parse(localStorage.getItem('adminOrders')) || [];
                const storedUsers = JSON.parse(localStorage.getItem('adminUsers')) || [];
                const storedReviews = JSON.parse(localStorage.getItem('adminReviews')) || [];

                if (statsData.success) {
                    const dbStats = statsData.stats;

                    // Use DB counts if > 0, otherwise fallback to localStorage
                    setStats({
                        users: dbStats.users || storedUsers.length,
                        orders: dbStats.orders || storedOrders.length,
                        revenue: dbStats.revenue !== "0.00" ? `$${dbStats.revenue}` : `$${storedOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0).toFixed(2)}`,
                        products: dbStats.products || storedProducts.length,
                        lowStock: dbStats.products > 0 ? dbStats.lowStock : storedProducts.filter(p => Number(p.stock) < 10).length,
                        categories: dbStats.categories || storedCategories.length,
                        reviews: dbStats.reviews || storedReviews.length,
                        avgRating: dbStats.reviews > 0 ? dbStats.avgRating : (storedReviews.reduce((acc, r) => acc + r.rating, 0) / storedReviews.length || 0).toFixed(1)
                    });
                }

                // Fetch Recent Logins
                const loginsResponse = await fetch('http://localhost:5000/api/dashboard/recent-logins');
                const loginsData = await loginsResponse.json();
                if (loginsData.success) {
                    setRecentLogins(loginsData.logins);
                }

                setMonthlyData([
                    { name: 'Jan', revenue: 400 },
                    { name: 'Feb', revenue: 300 },
                    { name: 'Mar', revenue: 600 },
                    { name: 'Apr', revenue: 800 },
                    { name: 'May', revenue: 500 },
                    { name: 'Jun', revenue: 900 },
                    { name: 'Jul', revenue: 1200 },
                ]);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const StatCard = ({ title, value, icon: Icon, color, trend }) => (
        <div className="premium-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{
                    padding: '0.75rem',
                    borderRadius: '12px',
                    backgroundColor: `${color}15`,
                    color: color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Icon size={24} />
                </div>
                {trend && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        color: 'var(--success)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: '#10b98115',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '20px'
                    }}>
                        <ArrowUpRight size={14} /> {trend}
                    </div>
                )}
            </div>
            <div>
                <h3 style={{ fontSize: '0.875rem', color: 'var(--text-light)', fontWeight: 500 }}>{title}</h3>
                <p style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-dark)', marginTop: '0.25rem' }}>{value}</p>
            </div>
        </div>
    );

    return (
        <div>
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '0.5rem' }}>
                    Dashboard Overview
                </h1>
                <p style={{ color: 'var(--text-light)', fontSize: '1rem' }}>
                    Monitor your store's performance and manage your business.
                </p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2.5rem'
            }}>
                <StatCard title="Total Users" value={stats.users} icon={Users} color="#3b82f6" trend="+12%" />
                <StatCard title="Total Orders" value={stats.orders} icon={ShoppingCart} color="#8b5cf6" trend="+8%" />
                <StatCard title="Total Revenue" value={stats.revenue} icon={DollarSign} color="#10b981" trend="+24%" />
                <StatCard title="Total Products" value={stats.products} icon={Package} color="#f59e0b" />
                <StatCard title="Low Stock" value={stats.lowStock} icon={AlertTriangle} color="#ef4444" />
                <StatCard title="Categories" value={stats.categories} icon={List} color="#6366f1" />
                <StatCard title="Total Reviews" value={stats.reviews} icon={MessageSquare} color="#3b82f6" />
                <StatCard title="Avg. Rating" value={stats.avgRating} icon={Star} color="#f59e0b" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                <div className="premium-card" style={{ padding: '1.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-dark)' }}>
                                Revenue Growth
                            </h2>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>Comparison with previous bulan</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: 600 }}>
                            <TrendingUp size={20} />
                            <span>+14.5%</span>
                        </div>
                    </div>
                    <div style={{ height: '350px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={monthlyData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                                <XAxis dataKey="name" stroke="var(--text-light)" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
                                <YAxis stroke="var(--text-light)" axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} tick={{ fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '12px',
                                        border: 'none',
                                        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        backdropFilter: 'blur(8px)'
                                    }}
                                    itemStyle={{ fontWeight: 600, color: 'var(--primary)' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="premium-card" style={{ padding: '1.75rem' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '1.5rem' }}>
                        Quick Actions
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {[
                            { name: 'Add New Product', color: 'var(--primary)' },
                            { name: 'Review Pending Orders', color: '#8b5cf6' },
                            { name: 'Manage User Roles', color: '#10b981' },
                            { name: 'View Error Logs', color: '#ef4444' }
                        ].map((action, i) => (
                            <button key={i} style={{
                                width: '100%',
                                padding: '1rem',
                                borderRadius: '12px',
                                background: 'var(--bg-color)',
                                border: '1px solid var(--border-color)',
                                color: 'var(--text-medium)',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}>
                                {action.name}
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: action.color }} />
                            </button>
                        ))}
                    </div>

                    <div style={{ marginTop: '2rem', padding: '1.5rem', borderRadius: '16px', background: 'linear-gradient(135deg, var(--primary) 0%, #4f46e5 100%)', color: 'white' }}>
                        <p style={{ fontSize: '0.875rem', opacity: 0.9, marginBottom: '0.5rem' }}>System Health</p>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>99.9%</h3>
                        <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.2)', borderRadius: '3px' }}>
                            <div style={{ width: '99.9%', height: '100%', background: 'white', borderRadius: '3px' }} />
                        </div>
                    </div>
                </div>
            </div>
            {/* Recent User Activity */}
            <div className="premium-card" style={{ padding: '1.75rem', marginTop: '2.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-dark)' }}>
                        Recent User Activity
                    </h2>
                    <button style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem' }}>View All</button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                <th style={{ padding: '1rem', color: 'var(--text-light)', fontWeight: 600, fontSize: '0.875rem' }}>User</th>
                                <th style={{ padding: '1rem', color: 'var(--text-light)', fontWeight: 600, fontSize: '0.875rem' }}>Email</th>
                                <th style={{ padding: '1rem', color: 'var(--text-light)', fontWeight: 600, fontSize: '0.875rem' }}>Login Time</th>
                                <th style={{ padding: '1rem', color: 'var(--text-light)', fontWeight: 600, fontSize: '0.875rem' }}>Device</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentLogins.length > 0 ? recentLogins.map((login) => (
                                <tr key={login.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '8px',
                                                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                                                color: 'white',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '0.75rem',
                                                fontWeight: 700
                                            }}>
                                                {login.name.charAt(0).toUpperCase()}
                                            </div>
                                            <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{login.name}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem', color: 'var(--text-medium)' }}>{login.email}</td>
                                    <td style={{ padding: '1rem', color: 'var(--text-medium)' }}>
                                        {new Date(login.time).toLocaleString()}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{
                                            display: 'inline-flex',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '20px',
                                            background: '#f1f5f9',
                                            fontSize: '0.75rem',
                                            color: '#64748b'
                                        }}>
                                            {login.user_agent?.includes('Mozilla') ? 'Web Browser' : 'Unknown'}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
                                        No recent login activity found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Users,
    ShoppingCart,
    Package,
    LayoutDashboard,
    Folder,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    Search,
    ChevronRight,
    Shield,
    Star
} from 'lucide-react';

const AdminLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const adminUser = JSON.parse(localStorage.getItem('adminUser')) || { name: 'Admin', role: 'admin' };

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'Manage Products', icon: Package, path: '/products' },
        { name: 'Manage Orders', icon: ShoppingCart, path: '/orders' },
        { name: 'Manage Users', icon: Users, path: '/users' },
        { name: 'Manage Categories', icon: Folder, path: '/categories' },
        { name: 'Manage Reviews', icon: Star, path: '/reviews' },
    ];

    const handleLogout = () => {
        localStorage.removeItem('adminUser');
        localStorage.removeItem('isAdminAuthenticated');
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-color)' }}>
            {/* Sidebar */}
            <aside style={{
                width: isSidebarOpen ? '280px' : '80px',
                background: 'var(--sidebar-bg)',
                color: 'var(--sidebar-text)',
                transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                display: 'flex',
                flexDirection: 'column',
                position: 'fixed',
                height: '100vh',
                zIndex: 50,
                boxShadow: '4px 0 10px rgba(0,0,0,0.1)'
            }}>
                {/* Sidebar Header */}
                <div style={{
                    padding: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isSidebarOpen ? 'space-between' : 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.05)'
                }}>
                    {isSidebarOpen && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                background: 'var(--primary)',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white'
                            }}>
                                <ShoppingCart size={18} />
                            </div>
                            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'white', letterSpacing: '-0.5px' }}>Smart Grocery</span>
                        </div>
                    )}
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        style={{ color: 'var(--sidebar-text)', padding: '4px' }}
                    >
                        {isSidebarOpen ? <Menu size={20} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Navigation Menu */}
                <nav style={{ flex: 1, padding: '1.5rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <button
                                key={item.name}
                                onClick={() => navigate(item.path)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem',
                                    padding: '0.875rem 1rem',
                                    borderRadius: '12px',
                                    color: isActive ? 'var(--sidebar-active)' : 'var(--sidebar-text)',
                                    background: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                                    justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                                    width: '100%',
                                    textAlign: 'left',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}
                            >
                                {isActive && (
                                    <div style={{
                                        position: 'absolute',
                                        left: 0,
                                        top: '20%',
                                        bottom: '20%',
                                        width: '4px',
                                        background: 'var(--primary)',
                                        borderRadius: '0 4px 4px 0'
                                    }} />
                                )}
                                <item.icon size={20} style={{ minWidth: '20px' }} />
                                {isSidebarOpen && <span style={{ fontWeight: isActive ? 600 : 500, fontSize: '0.925rem' }}>{item.name}</span>}
                            </button>
                        );
                    })}
                </nav>

                {/* Sidebar Footer */}
                <div style={{ padding: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <button
                        onClick={handleLogout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            padding: '0.875rem 1rem',
                            borderRadius: '12px',
                            color: '#ef4444',
                            width: '100%',
                            justifyContent: isSidebarOpen ? 'flex-start' : 'center'
                        }}
                    >
                        <LogOut size={20} />
                        {isSidebarOpen && <span style={{ fontWeight: 600, fontSize: '0.925rem' }}>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main style={{
                flex: 1,
                marginLeft: isSidebarOpen ? '280px' : '80px',
                transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column'
            }}>
                {/* Top Header */}
                <header style={{
                    height: '70px',
                    background: 'var(--surface-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 2rem',
                    borderBottom: '1px solid var(--border-color)',
                    position: 'sticky',
                    top: 0,
                    zIndex: 40
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                            <input
                                type="text"
                                placeholder="Search anything..."
                                style={{
                                    padding: '0.6rem 1rem 0.6rem 2.5rem',
                                    borderRadius: '10px',
                                    background: 'var(--bg-color)',
                                    border: '1px solid var(--border-color)',
                                    width: '300px',
                                    fontSize: '0.875rem',
                                    outline: 'none'
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <button style={{ position: 'relative', color: 'var(--text-light)' }}>
                            <Bell size={20} />
                            <span style={{
                                position: 'absolute',
                                top: '-2px',
                                right: '-2px',
                                width: '8px',
                                height: '8px',
                                background: 'var(--danger)',
                                borderRadius: '50%',
                                border: '2px solid white'
                            }} />
                        </button>
                        <div style={{ width: '1px', height: '24px', background: 'var(--border-color)' }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-dark)' }}>{adminUser.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                                    <Shield size={10} /> {adminUser.role}
                                </div>
                            </div>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, var(--primary) 0%, #4f46e5 100%)',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '1rem',
                                boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)'
                            }}>
                                {adminUser.name.charAt(0).toUpperCase()}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div style={{ padding: '2rem', flex: 1 }}>
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;

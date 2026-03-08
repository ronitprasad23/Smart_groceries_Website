import React, { useState } from 'react';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (data.success && data.token) {
                // Save JSON Web Token to localStorage to protect dashboard routes
                localStorage.setItem('token', data.token);
                // Save basic user info for display purposes if needed
                localStorage.setItem('adminUser', JSON.stringify(data.user));

                alert('Login successful');
                window.location.href = '/dashboard';
            } else {
                alert(`Login failed: ${data.message || 'Invalid credentials'}`);
            }
        } catch (error) {
            console.error('Login error', error);
            alert('Error logging in. Make sure the backend server is running.');
        }
    };

    return (
        <div className="auth-container" style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            minHeight: '100vh', backgroundColor: 'var(--bg-color)'
        }}>
            <div className="auth-card" style={{
                background: 'var(--surface-color)', padding: '2rem',
                borderRadius: '12px', boxShadow: 'var(--shadow)', width: '100%', maxWidth: '400px'
            }}>
                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--text-dark)' }}>Admin Login</h2>
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label htmlFor="email" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-light)' }}>Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{
                                padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                fontSize: '1rem', outline: 'none'
                            }}
                        />
                    </div>
                    <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label htmlFor="password" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-light)' }}>Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{
                                padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                fontSize: '1rem', outline: 'none'
                            }}
                        />
                    </div>
                    <button type="submit" style={{
                        padding: '0.75rem', borderRadius: '8px', backgroundColor: 'var(--primary)',
                        color: '#fff', fontSize: '1rem', fontWeight: 600, marginTop: '0.5rem',
                        transition: 'background-color 0.2s ease'
                    }}>Sign In</button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                    Don't have an account? <a href="/signup" style={{ fontWeight: 600 }}>Sign up</a>
                </p>
            </div>
        </div>
    );
};

export default AdminLogin;

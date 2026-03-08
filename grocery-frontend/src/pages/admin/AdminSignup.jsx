import React, { useState } from 'react';

const AdminSignup = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role: 'admin' })
            });
            const data = await response.json();

            if (data.success) {
                alert('Admin signup successful! Please log in.');
                window.location.href = '/login';
            } else {
                alert(`Signup failed: ${data.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Signup error', error);
            alert('Error during signup. Make sure the backend server is running.');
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
                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--text-dark)' }}>Admin Signup</h2>
                <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label htmlFor="name" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-light)' }}>Full Name</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            style={{
                                padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                fontSize: '1rem', outline: 'none'
                            }}
                        />
                    </div>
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
                    }}>Sign Up</button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                    Already have an account? <a href="/login" style={{ fontWeight: 600 }}>Login</a>
                </p>
            </div>
        </div>
    );
};

export default AdminSignup;

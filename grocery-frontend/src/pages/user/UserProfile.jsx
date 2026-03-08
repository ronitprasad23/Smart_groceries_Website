import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Save, AlertCircle, CheckCircle2 } from 'lucide-react';

const UserProfile = () => {
    const navigate = useNavigate();
    const [userData, setUserData] = useState({
        full_name: '',
        email: '',
        phone: ''
    });

    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [passwordMessage, setPasswordMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        const localUser = JSON.parse(localStorage.getItem('userData'));
        if (!localUser || !localUser.id) {
            navigate('/user-login');
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/users/profile/${localUser.id}`);
            const data = await res.json();

            if (data.success) {
                setUserData({
                    full_name: data.user.full_name || '',
                    email: data.user.email || '',
                    phone: data.user.phone || ''
                });
            }
        } catch (error) {
            console.error("Failed to fetch profile", error);
            setMessage({ text: 'Failed to load profile data', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });
        const localUser = JSON.parse(localStorage.getItem('userData'));

        try {
            const res = await fetch(`http://localhost:5000/api/users/profile/${localUser.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: userData.full_name,
                    phone: userData.phone
                })
            });
            const data = await res.json();

            if (data.success) {
                setMessage({ text: 'Profile updated successfully!', type: 'success' });
                // Update local storage name if it changed
                localUser.name = userData.full_name; // Set .name for UserHome/Shop compatibility
                localUser.full_name = userData.full_name;
                localStorage.setItem('userData', JSON.stringify(localUser));
            } else {
                setMessage({ text: data.message || 'Update failed', type: 'error' });
            }
        } catch (error) {
            setMessage({ text: 'Server error during update', type: 'error' });
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPasswordMessage({ text: '', type: '' });

        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordMessage({ text: 'New passwords do not match', type: 'error' });
            return;
        }

        if (passwords.newPassword.length < 6) {
            setPasswordMessage({ text: 'Password must be at least 6 characters', type: 'error' });
            return;
        }

        const localUser = JSON.parse(localStorage.getItem('userData'));

        try {
            const res = await fetch(`http://localhost:5000/api/users/profile/${localUser.id}/password`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: passwords.currentPassword,
                    newPassword: passwords.newPassword
                })
            });
            const data = await res.json();

            if (data.success) {
                setPasswordMessage({ text: 'Password changed successfully!', type: 'success' });
                setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                setPasswordMessage({ text: data.message || 'Password update failed', type: 'error' });
            }
        } catch (error) {
            setPasswordMessage({ text: 'Server error during password update', type: 'error' });
        }
    };

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    return (
        <div className="profile-page-container">
            <div className="profile-header">
                <h1>My Profile</h1>
                <p>Manage your account settings and preferences.</p>
            </div>

            <div className="profile-content-grid">
                {/* Personal Information Form */}
                <div className="profile-card">
                    <h2 className="card-title">Personal Information</h2>

                    {message.text && (
                        <div className={`alert-message ${message.type}`}>
                            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleProfileUpdate} className="profile-form">
                        <div className="input-group">
                            <label>Full Name</label>
                            <div className="input-with-icon">
                                <User size={18} className="input-icon" />
                                <input
                                    type="text"
                                    value={userData.full_name}
                                    onChange={(e) => setUserData({ ...userData, full_name: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Email Address</label>
                            <div className="input-with-icon email-disabled">
                                <Mail size={18} className="input-icon" />
                                <input
                                    type="email"
                                    value={userData.email}
                                    disabled
                                    title="Email cannot be changed"
                                />
                            </div>
                            <span className="help-text">Email address cannot be changed.</span>
                        </div>

                        <div className="input-group">
                            <label>Phone Number</label>
                            <div className="input-with-icon">
                                <Phone size={18} className="input-icon" />
                                <input
                                    type="tel"
                                    value={userData.phone}
                                    onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                                    placeholder="+1 234 567 8900"
                                />
                            </div>
                        </div>

                        <button type="submit" className="save-btn">
                            <Save size={18} /> Save Changes
                        </button>
                    </form>
                </div>

                {/* Password Change Form */}
                <div className="profile-card">
                    <h2 className="card-title">Security Settings</h2>

                    {passwordMessage.text && (
                        <div className={`alert-message ${passwordMessage.type}`}>
                            {passwordMessage.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            {passwordMessage.text}
                        </div>
                    )}

                    <form onSubmit={handlePasswordChange} className="profile-form">
                        <div className="input-group">
                            <label>Current Password</label>
                            <div className="input-with-icon">
                                <Lock size={18} className="input-icon" />
                                <input
                                    type="password"
                                    value={passwords.currentPassword}
                                    onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                                    required
                                    placeholder="Enter current password"
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label>New Password</label>
                            <div className="input-with-icon">
                                <Lock size={18} className="input-icon" />
                                <input
                                    type="password"
                                    value={passwords.newPassword}
                                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                    required
                                    placeholder="Min. 6 characters"
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Confirm New Password</label>
                            <div className="input-with-icon">
                                <Lock size={18} className="input-icon" />
                                <input
                                    type="password"
                                    value={passwords.confirmPassword}
                                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                    required
                                    placeholder="Confirm new password"
                                />
                            </div>
                        </div>

                        <button type="submit" className="save-btn security-btn">
                            <Lock size={18} /> Update Password
                        </button>
                    </form>
                </div>
            </div>

            <style>{`
                .profile-page-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 3rem 5%;
                    font-family: 'Outfit', sans-serif;
                    min-height: 80vh;
                }
                .profile-loading {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 50vh;
                    font-size: 1.25rem;
                    color: #64748b;
                }
                .profile-header {
                    margin-bottom: 2.5rem;
                }
                .profile-header h1 {
                    font-size: 2.5rem;
                    font-weight: 800;
                    color: #0f172a;
                    margin-bottom: 0.5rem;
                }
                .profile-header p {
                    color: #64748b;
                    font-size: 1.1rem;
                }
                .profile-content-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 2.5rem;
                }
                @media (min-width: 900px) {
                    .profile-content-grid {
                        grid-template-columns: 1fr 1fr;
                    }
                }
                .profile-card {
                    background: white;
                    border-radius: 20px;
                    padding: 2.5rem;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.03);
                    border: 1px solid #f1f5f9;
                }
                .card-title {
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: #1e293b;
                    margin-bottom: 2rem;
                    padding-bottom: 1rem;
                    border-bottom: 1px solid #e2e8f0;
                }
                .profile-form {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }
                .input-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .input-group label {
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: #475569;
                }
                .input-with-icon {
                    position: relative;
                    display: flex;
                    align-items: center;
                }
                .input-icon {
                    position: absolute;
                    left: 1rem;
                    color: #94a3b8;
                }
                .input-with-icon input {
                    width: 100%;
                    padding: 0.875rem 1rem 0.875rem 3rem;
                    border: 2px solid #e2e8f0;
                    border-radius: 12px;
                    font-size: 1rem;
                    color: #0f172a;
                    font-family: inherit;
                    transition: border-color 0.2s, box-shadow 0.2s;
                    box-sizing: border-box;
                }
                .input-with-icon input:focus {
                    outline: none;
                    border-color: #6366f1;
                    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
                }
                .email-disabled input {
                    background-color: #f8fafc;
                    color: #64748b;
                    cursor: not-allowed;
                }
                .help-text {
                    font-size: 0.8rem;
                    color: #94a3b8;
                    margin-top: 0.25rem;
                }
                .save-btn {
                    margin-top: 1rem;
                    padding: 1rem;
                    background: #6366f1;
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    transition: background 0.2s, transform 0.1s;
                }
                .save-btn:hover {
                    background: #4f46e5;
                    transform: translateY(-2px);
                }
                .security-btn {
                    background: #0f172a;
                }
                .security-btn:hover {
                    background: #1e293b;
                }
                .alert-message {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 1rem;
                    border-radius: 12px;
                    margin-bottom: 1.5rem;
                    font-weight: 500;
                }
                .alert-message.success {
                    background: #d1fae5;
                    color: #059669;
                    border: 1px solid #10b981;
                }
                .alert-message.error {
                    background: #fee2e2;
                    color: #dc2626;
                    border: 1px solid #ef4444;
                }
            `}</style>
        </div>
    );
};

export default UserProfile;

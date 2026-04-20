import React, { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import CustomModal from './CustomModal';
import { useTheme } from '../context/ThemeContext';
import { MdLightMode } from 'react-icons/md';
import { FiLogOut, FiKey } from 'react-icons/fi';

const Layout = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', otp: '' });
    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);

    // Modal state for alerts
    const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'alert' });

    const showAlert = (message, title = 'Notice') => {
        setModal({ isOpen: true, title, message, type: 'alert' });
    };

    const handleRequestOtp = async () => {
        setLoading(true);
        try {
            await api.post('/admin/request-password-otp');
            showAlert('OTP sent to studentplacementhub@gmail.com', 'Success');
            setOtpSent(true);
        } catch (error) {
            showAlert('Failed to request OTP: ' + (error.response?.data?.message || 'Unknown error'), 'Error');
        }
        setLoading(false);
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (user.role === 'ADMIN') {
                if (!otpSent) {
                    showAlert('Please request OTP first', 'Email OTP Required');
                    setLoading(false);
                    return;
                }
                await api.post('/admin/change-password-otp', {
                    otp: passwordData.otp,
                    newPassword: passwordData.newPassword
                });
            } else {
                await api.post('/auth/change-password', {
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                });
            }
            showAlert('Password changed successfully', 'Success');
            setShowPasswordModal(false);
            setPasswordData({ currentPassword: '', newPassword: '', otp: '' });
            setOtpSent(false);
        } catch (error) {
            showAlert('Failed to change password: ' + (error.response?.data?.message || 'Unknown error'), 'Error');
        }
        setLoading(false);
    };

    return (
        <div className="app-layout">
            {/* Custom Modal for Alerts */}
            <CustomModal
                isOpen={modal.isOpen}
                title={modal.title}
                message={modal.message}
                type={modal.type}
                onClose={() => setModal({ ...modal, isOpen: false })}
            />

            {/* Navbar */}
            <nav className="glass" style={{
                position: 'sticky', top: 0, zIndex: 100,
                padding: '0.75rem 0',
                borderBottom: '1px solid var(--border-color)',
                marginBottom: '2rem'
            }}>
                <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <h1 className="logo" style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, letterSpacing: '-0.025em' }}>
                            Student Placement <span>Hub</span>
                        </h1>
                    </div>

                    {user && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user.username}</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.role}</span>
                            </div>

                            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)' }}></div>


                            <button
                                onClick={() => {
                                    setShowPasswordModal(true);
                                    setOtpSent(false);
                                }}
                                className="btn btn-outline"
                                style={{ padding: '0.5rem' }}
                                title="Change Password"
                            >
                                <FiKey size={18} />
                            </button>

                            <button
                                onClick={logout}
                                className="btn btn-primary"
                                style={{ padding: '0.5rem 1rem' }}
                            >
                                <FiLogOut size={18} />
                                <span>Logout</span>
                            </button>
                        </div>
                    )}
                </div>
            </nav>

            {/* Main Content */}
            <main className="container" style={{ padding: '2rem 1rem' }}>
                <Outlet />
            </main>

            {/* Change Password Modal */}
            {showPasswordModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="card animate-fade-in" style={{ width: '400px', maxWidth: '90%' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Change Password</h3>
                        <form onSubmit={handleChangePassword}>
                            {user.role === 'ADMIN' ? (
                                <>
                                    <div className="form-group">
                                        <label className="form-label">Admin Email: studentplacementhub@gmail.com</label>
                                        {!otpSent ? (
                                            <button
                                                type="button"
                                                className="btn btn-primary"
                                                onClick={handleRequestOtp}
                                                disabled={loading}
                                                style={{ width: '100%', marginTop: '0.5rem' }}
                                            >
                                                {loading ? 'Sending...' : 'Send OTP to Email'}
                                            </button>
                                        ) : (
                                            <div style={{ color: 'green', fontSize: '0.9rem', marginTop: '0.5rem' }}>OTP Sent!</div>
                                        )}
                                    </div>
                                    {otpSent && (
                                        <div className="form-group">
                                            <label className="form-label">Enter OTP</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={passwordData.otp}
                                                onChange={(e) => setPasswordData({ ...passwordData, otp: e.target.value })}
                                                required
                                            />
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="form-group">
                                    <label className="form-label">Current Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                        required
                                    />
                                </div>
                            )}

                            <div className="form-group">
                                <label className="form-label">New Password</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    required
                                    disabled={user.role === 'ADMIN' && !otpSent}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading || (user.role === 'ADMIN' && !otpSent)}>
                                    {loading ? 'Updating...' : 'Update Password'}
                                </button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowPasswordModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export const ProtectedRoute = ({ roles }) => {
    const { user, isAuthenticated } = useAuth();

    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/" replace />; // Unauthorized
    }

    return <Layout />;
};

export default Layout;

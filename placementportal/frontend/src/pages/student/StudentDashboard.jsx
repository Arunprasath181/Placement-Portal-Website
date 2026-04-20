import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaSearch, FaUser, FaClipboardList, FaChevronRight } from 'react-icons/fa';

const StudentDashboard = () => {
    const { user } = useAuth();

    const stats = [
        {
            title: 'Browse Jobs',
            path: '/student/jobs',
            icon: <FaSearch />,
            desc: 'Explore available job opportunities and apply to those that match your skill set.',
            color: '#4f46e5'
        },
        {
            title: 'My Profile',
            path: '/student/profile',
            icon: <FaUser />,
            desc: 'Keep your academic and personal information up to date to attract top recruiters.',
            color: '#10b981'
        },
        {
            title: 'My Applications',
            path: '/student/my-applications',
            icon: <FaClipboardList />,
            desc: 'Monitor the status of your current applications and stay updated on the next steps.',
            color: '#f59e0b'
        },
    ];

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.875rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                    Student Dashboard
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.username}. Ready to find your next career step?</p>
            </header>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '1.5rem'
            }}>
                {stats.map((stat, index) => (
                    <Link to={stat.path} key={index} style={{ textDecoration: 'none' }}>
                        <div className="card" style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            padding: '2rem',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: 0, right: 0,
                                width: '100px', height: '100px',
                                background: `linear-gradient(135deg, transparent 50%, ${stat.color}10 100%)`,
                                pointerEvents: 'none'
                            }}></div>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '56px', height: '56px',
                                borderRadius: '12px',
                                backgroundColor: `${stat.color}15`,
                                color: stat.color,
                                fontSize: '1.5rem',
                                marginBottom: '1.5rem'
                            }}>
                                {stat.icon}
                            </div>

                            <h3 style={{
                                fontSize: '1.25rem',
                                fontWeight: '700',
                                color: 'var(--text-main)',
                                marginBottom: '0.75rem'
                            }}>
                                {stat.title}
                            </h3>

                            <p style={{
                                color: 'var(--text-muted)',
                                fontSize: '0.925rem',
                                lineHeight: '1.6',
                                marginBottom: '1.5rem',
                                flexGrow: 1
                            }}>
                                {stat.desc}
                            </p>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                color: 'var(--primary-color)',
                                fontWeight: '600',
                                fontSize: '0.875rem'
                            }}>
                                <span>Explore section</span>
                                <FaChevronRight size={12} />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

        </div>
    );
};

export default StudentDashboard;

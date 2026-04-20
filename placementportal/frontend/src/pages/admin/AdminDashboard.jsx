import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaUserGraduate, FaBriefcase, FaFileAlt, FaChevronRight } from 'react-icons/fa';

const AdminDashboard = () => {
    const { user } = useAuth();

    const stats = [
        {
            title: 'Manage Students',
            path: '/admin/students',
            icon: <FaUserGraduate />,
            desc: 'View, add or edit student profiles and placement status.',
            color: '#4f46e5'
        },
        {
            title: 'Manage Jobs',
            path: '/admin/jobs',
            icon: <FaBriefcase />,
            desc: 'Create new job listings and manage active recruitment drives.',
            color: '#10b981'
        },
        {
            title: 'View Applications',
            path: '/admin/applications',
            icon: <FaFileAlt />,
            desc: 'Review and manage applications from students.',
            color: '#f59e0b'
        },
    ];

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.875rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                    Admin Dashboard
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user.username}. Here's an overview of the placement portal.</p>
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
                                <span>Go to module</span>
                                <FaChevronRight size={12} />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            <section style={{ marginTop: '4rem' }}>
                <div className="card glass" style={{ padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                        <h4 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '0.25rem' }}>System Health</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 0 }}>All services are running normally.</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></div>
                        <span style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--success)' }}>Operational</span>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AdminDashboard;

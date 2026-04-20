import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const StudentProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/student/profile');
                setProfile(response.data);
            } catch (error) {
                console.error('Error fetching profile', error);
            }
            setLoading(false);
        };
        fetchProfile();
    }, []);

    if (loading) return <p>Loading...</p>;
    if (!profile) return <p>Profile not found</p>;

    return (
        <div>
            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1.5rem' }}>My Profile</h2>
            <div className="card" style={{ maxWidth: '600px' }}>
                <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <div className="form-control" style={{ background: 'var(--bg-gray)' }}>{profile.fullName}</div>
                </div>
                <div className="form-group">
                    <label className="form-label">Username</label>
                    <div className="form-control" style={{ background: 'var(--bg-gray)' }}>{profile.username}</div>
                </div>
                <div className="form-group">
                    <label className="form-label">Email</label>
                    <div className="form-control" style={{ background: 'var(--bg-gray)' }}>{profile.email}</div>
                </div>
                <div className="form-group">
                    <label className="form-label">Department</label>
                    <div className="form-control" style={{ background: 'var(--bg-gray)' }}>{profile.department}</div>
                </div>
                <div className="form-group">
                    <label className="form-label">Year</label>
                    <div className="form-control" style={{ background: 'var(--bg-gray)' }}>{profile.year}</div>
                </div>
                <div className="form-group">
                    <label className="form-label">Phone</label>
                    <div className="form-control" style={{ background: 'var(--bg-gray)' }}>{profile.phone}</div>
                </div>
                <div className="form-group">
                    <label className="form-label">CGPA</label>
                    <div className="form-control" style={{ background: 'var(--bg-gray)' }}>{profile.cgpa}</div>
                </div>
                <div className="form-group">
                    <label className="form-label">Date of Birth</label>
                    <div className="form-control" style={{ background: 'var(--bg-gray)' }}>{profile.dateOfBirth || 'N/A'}</div>
                </div>
            </div>
        </div>
    );
};

export default StudentProfile;

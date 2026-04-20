import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import CustomModal from '../../components/CustomModal';

const StudentApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    // Custom Modal State (Alerts)
    const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'alert' });

    const showAlert = (message, title = 'Notice') => {
        setModal({ isOpen: true, title, message, type: 'alert' });
    };

    const handleDownload = async (applicationId, fieldName, fileName) => {
        try {
            const response = await api.get(`/files/download/${applicationId}/${fieldName}`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error downloading file', error);
            showAlert('Failed to download file', 'Error');
        }
    };

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await api.get('/student/applications');
                setApplications(response.data);
            } catch (error) {
                console.error('Error fetching applications', error);
            }
            setLoading(false);
        };
        fetchApplications();
    }, []);

    if (loading) return <p>Loading...</p>;

    return (
        <div>
            {/* Custom Modal for Alerts */}
            <CustomModal
                isOpen={modal.isOpen}
                title={modal.title}
                message={modal.message}
                type={modal.type}
                onClose={() => setModal({ ...modal, isOpen: false })}
            />
            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1.5rem' }}>My Applications</h2>

            {applications.length > 0 ? (
                <div style={{ overflowX: 'auto', background: 'white', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-gray)', borderBottom: '2px solid var(--border-color)' }}>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Company</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Role</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Files</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Applied At</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applications.map((app) => (
                                <tr key={app.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem' }}>{app.companyName}</td>
                                    <td style={{ padding: '1rem' }}>{app.jobRole}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {app.fileNames && Object.entries(app.fileNames).map(([field, name]) => (
                                            <button
                                                key={field}
                                                onClick={() => handleDownload(app.applicationId, field, name)}
                                                style={{
                                                    background: 'none', border: 'none', color: 'var(--primary-color)',
                                                    cursor: 'pointer', textDecoration: 'underline', padding: 0, fontSize: '0.9rem'
                                                }}
                                            >
                                                {name}
                                            </button>
                                        ))}
                                    </td>
                                    <td style={{ padding: '1rem' }}>{new Date(app.appliedAt).toLocaleDateString()}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem',
                                            background: '#e2e3e5', color: '#383d41'
                                        }}>
                                            {app.applicationStatus === 'PENDING' ? 'Submitted' : app.applicationStatus}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="card" style={{ textAlign: 'center' }}>
                    <p>You haven't applied to any jobs yet.</p>
                </div>
            )}
        </div>
    );
};

export default StudentApplications;

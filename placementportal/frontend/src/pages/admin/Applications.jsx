import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { FaDownload, FaSearch } from 'react-icons/fa';
import CustomModal from '../../components/CustomModal';

const AdminApplications = () => {
    const [jobs, setJobs] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState('');
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterDepartment, setFilterDepartment] = useState('');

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
        // Fetch all jobs for the dropdown
        const fetchJobs = async () => {
            try {
                const response = await api.get('/admin/jobs?size=100'); // Assuming < 100 jobs for now
                setJobs(response.data.content);
            } catch (error) {
                console.error('Error fetching jobs', error);
            }
        };
        fetchJobs();
    }, []);

    useEffect(() => {
        if (selectedJobId) {
            fetchApplications(selectedJobId);
        } else {
            setApplications([]);
        }
    }, [selectedJobId]);

    const fetchApplications = async (jobId) => {
        setLoading(true);
        try {
            let url = `/admin/applications/job/${jobId}`;
            if (filterDepartment) {
                url += `?department=${encodeURIComponent(filterDepartment)}`;
            }
            const response = await api.get(url);
            setApplications(response.data);
        } catch (error) {
            console.error('Error fetching applications', error);
        }
        setLoading(false);
    };

    const handleSearch = () => {
        if (selectedJobId) {
            fetchApplications(selectedJobId);
        }
    };

    const handleExport = async () => {
        if (!selectedJobId) return;
        try {
            const response = await api.get(`/admin/applications/export/${selectedJobId}`, {
                params: { department: filterDepartment || null },
                responseType: 'blob', // Important for file download
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `applications_job_${selectedJobId}${filterDepartment ? '_' + filterDepartment : ''}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            showAlert('Export failed', 'Error');
        }
    };

    const handleExportZip = async () => {
        if (!selectedJobId) return;
        try {
            const response = await api.get(`/admin/applications/export-zip/${selectedJobId}`, {
                params: { department: filterDepartment || null },
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `resumes_job_${selectedJobId}${filterDepartment ? '_' + filterDepartment : ''}.zip`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            showAlert('Zip Export failed', 'Error');
        }
    };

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
            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1.5rem' }}>View Applications</h2>

            <div className="card">
                <div className="form-group">
                    <label className="form-label">Select Job to View Applications</label>
                    <select
                        className="form-control"
                        value={selectedJobId}
                        onChange={(e) => setSelectedJobId(e.target.value)}
                    >
                        <option value="">-- Select Job --</option>
                        {jobs.map(job => (
                            <option key={job.id} value={job.id}>
                                {job.companyName} - {job.jobRole}
                            </option>
                        ))}
                    </select>
                </div>

                {selectedJobId && (
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', alignItems: 'flex-end' }}>
                        <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                            <label className="form-label">Filter by Student Department</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Enter Department (e.g. CSE)"
                                value={filterDepartment}
                                onChange={(e) => setFilterDepartment(e.target.value)}
                            />
                        </div>
                        <button className="btn btn-primary" onClick={handleSearch}>
                            <FaSearch /> Filter
                        </button>
                    </div>
                )}
            </div>

            {selectedJobId && (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3>Applications ({applications.length})</h3>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="btn btn-outline" onClick={handleExport} disabled={applications.length === 0}>
                                <FaDownload /> Export CSV
                            </button>
                            <button className="btn btn-primary" onClick={handleExportZip} disabled={applications.length === 0}>
                                <FaDownload /> Export All (ZIP)
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <p>Loading applications...</p>
                    ) : (
                        <div className="table-container">
                            {applications.length > 0 ? (
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr>
                                            <th>Student Name</th>
                                            <th>Email</th>
                                            <th>Files/Resume</th>
                                            <th>Applied At</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {applications.map((app) => (
                                            <tr key={app.id}>
                                                <td>{app.studentName}</td>
                                                <td>{app.studentEmail}</td>
                                                <td>
                                                    {app.fileNames && Object.entries(app.fileNames).map(([field, name]) => (
                                                        <button
                                                            key={field}
                                                            onClick={() => handleDownload(app.applicationId, field, name)}
                                                            className="btn btn-outline"
                                                            style={{
                                                                padding: '0.25rem 0.5rem', fontSize: '0.8rem', marginRight: '0.5rem'
                                                            }}
                                                        >
                                                            <FaDownload style={{ marginRight: '4px' }} /> {name}
                                                        </button>
                                                    ))}
                                                </td>
                                                <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                                                <td>
                                                    <span style={{
                                                        padding: '0.25rem 0.625rem',
                                                        borderRadius: '20px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '700',
                                                        textTransform: 'uppercase',
                                                        background: app.applicationStatus === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.15)' :
                                                            app.applicationStatus === 'REJECTED' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                                        color: app.applicationStatus === 'ACCEPTED' ? 'var(--success)' :
                                                            app.applicationStatus === 'REJECTED' ? 'var(--danger)' : 'var(--warning)',
                                                        border: `1px solid ${app.applicationStatus === 'ACCEPTED' ? 'var(--success)' :
                                                            app.applicationStatus === 'REJECTED' ? 'var(--danger)' : 'var(--warning)'}33`
                                                    }}>
                                                        {app.applicationStatus}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div style={{ padding: '2rem', textAlign: 'center', color: '#6c757d' }}>
                                    No applications found matching criteria.
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminApplications;

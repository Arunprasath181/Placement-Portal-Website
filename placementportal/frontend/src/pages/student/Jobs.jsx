import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import CustomModal from '../../components/CustomModal';

const StudentJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);

    // Custom Modal State (Alerts)
    const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'alert' });

    const showAlert = (message, title = 'Notice') => {
        setModal({ isOpen: true, title, message, type: 'alert' });
    };

    // Modal & Application State
    const [selectedJob, setSelectedJob] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [applicationData, setApplicationData] = useState({});
    const [applicationFiles, setApplicationFiles] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchJobs();
    }, [page]);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/student/jobs?page=${page}&size=10`);
            setJobs(response.data.content);
        } catch (error) {
            console.error('Error fetching jobs', error);
        }
        setLoading(false);
    };

    const openJobDetails = async (jobId) => {
        try {
            const response = await api.get(`/student/jobs/${jobId}`);
            setSelectedJob(response.data);
            setApplicationData({}); // Reset form
            setShowModal(true);
        } catch (error) {
            showAlert('Failed to load job details', 'Error');
        }
    };

    const handleFieldChange = (fieldName, value, isFile = false) => {
        if (isFile) {
            setApplicationFiles({ ...applicationFiles, [fieldName]: value });
        } else {
            setApplicationData({ ...applicationData, [fieldName]: value });
        }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        console.log('Submitting application for Job ID:', selectedJob.id);

        try {
            // Use FormData for multipart submission
            const formData = new FormData();

            // Construct application object for the backend @RequestPart
            const application = {
                jobId: selectedJob.id,
                fieldValues: applicationData
            };

            formData.append('application', new Blob([JSON.stringify(application)], {
                type: 'application/json'
            }));

            // Append all files with field-specific keys
            selectedJob.customFields
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .forEach(field => {
                    if (field.fieldType === 'FILE' && applicationFiles[field.fieldName]) {
                        formData.append('file_' + field.fieldName, applicationFiles[field.fieldName]);
                    }
                });

            console.log('Submitting with FormData');
            await api.post('/student/applications', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            console.log('Application submitted successfully');

            showAlert('Application Submitted Successfully!', 'Success');
            setShowModal(false);
        } catch (error) {
            console.error('Application submission error:', error);
            showAlert('Application Failed: ' + (error.response?.data?.message || error.message), 'Error');
        }
        setSubmitting(false);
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
            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1.5rem' }}>Browse Jobs</h2>

            {loading ? (
                <p>Loading jobs...</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {jobs.map(job => (
                        <div key={job.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <h3 style={{ marginBottom: '0.5rem' }}>{job.jobRole}</h3>
                                <h5 style={{ color: '#6c757d', marginBottom: '1rem' }}>{job.companyName}</h5>
                                <p><strong>Location:</strong> {job.location}</p>
                                <p><strong>Package:</strong> {job.salaryPackage}</p>
                                <p><strong>Deadline:</strong> {job.applicationDeadline}</p>
                            </div>
                            <button
                                className="btn btn-primary"
                                style={{ marginTop: '1rem', width: '100%' }}
                                onClick={() => openJobDetails(job.id)}
                            >
                                View Details & Apply
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Job Details & Application Modal */}
            {showModal && selectedJob && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="card" style={{ width: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                            <h3>{selectedJob.jobRole} at {selectedJob.companyName}</h3>
                            <p style={{ marginTop: '0.5rem' }}>{selectedJob.description}</p>
                            <p style={{ marginTop: '0.5rem' }}><strong>Eligibility:</strong> {selectedJob.eligibilityCriteria}</p>
                        </div>

                        <form onSubmit={handleApply}>
                            {selectedJob.customFields && selectedJob.customFields.length > 0 && (
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <h4 style={{ marginBottom: '1rem' }}>Application Form</h4>
                                    {selectedJob.customFields.sort((a, b) => a.displayOrder - b.displayOrder).map(field => (
                                        <div key={field.id} className="form-group">
                                            <label className="form-label">
                                                {field.fieldName} {field.isRequired && <span style={{ color: 'red' }}>*</span>}
                                            </label>
                                            {field.fieldType === 'TEXTAREA' ? (
                                                <textarea
                                                    className="form-control"
                                                    required={field.isRequired}
                                                    onChange={(e) => handleFieldChange(field.fieldName, e.target.value)}
                                                />
                                            ) : field.fieldType === 'FILE' ? (
                                                <input
                                                    type="file"
                                                    className="form-control"
                                                    required={field.isRequired}
                                                    onChange={(e) => handleFieldChange(field.fieldName, e.target.files[0], true)}
                                                />
                                            ) : (
                                                <input
                                                    type={
                                                        field.fieldType === 'NUMBER' ? 'number' :
                                                            field.fieldType === 'URL' ? 'url' :
                                                                field.fieldType === 'DATE' ? 'date' :
                                                                    field.fieldType === 'EMAIL' ? 'email' :
                                                                        field.fieldType === 'PHONE' ? 'tel' :
                                                                            'text'
                                                    }
                                                    className="form-control"
                                                    required={field.isRequired}
                                                    onChange={(e) => handleFieldChange(field.fieldName, e.target.value)}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="submit" className="btn btn-primary" disabled={submitting} style={{ flex: 1 }}>
                                    {submitting ? 'Submitting...' : 'Submit Application'}
                                </button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>
                                    Close
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentJobs;

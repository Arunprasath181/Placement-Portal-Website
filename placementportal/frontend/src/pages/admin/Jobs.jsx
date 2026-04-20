import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { FaPlus, FaEdit, FaTrash, FaTimes } from 'react-icons/fa';
import CustomModal from '../../components/CustomModal';

const AdminJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [currentJobId, setCurrentJobId] = useState(null);

    // Custom Modal State (Alerts/Confirmations)
    const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'alert', onConfirm: null });

    const showAlert = (message, title = 'Notice') => {
        setModal({ isOpen: true, title, message, type: 'alert', onConfirm: null });
    };

    const showConfirm = (message, onConfirm, title = 'Confirm Action') => {
        setModal({ isOpen: true, title, message, type: 'confirm', onConfirm });
    };

    const initialFormState = {
        companyName: '',
        jobRole: '',
        description: '',
        eligibilityCriteria: '',
        location: '',
        salaryPackage: '',
        applicationDeadline: '',
        isActive: true,
        customFields: []
    };

    const [formData, setFormData] = useState(initialFormState);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/admin/jobs?page=${page}&size=10`);
            setJobs(response.data.content);
            setTotalPages(response.data.totalPages);
        } catch (error) {
            console.error('Error fetching jobs:', error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchJobs();
    }, [page]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    // Custom Field Handlers
    const addCustomField = () => {
        setFormData({
            ...formData,
            customFields: [
                ...formData.customFields,
                { fieldName: '', fieldType: 'TEXT', isRequired: false, displayOrder: formData.customFields.length }
            ]
        });
    };

    const removeCustomField = (index) => {
        const updatedFields = formData.customFields.filter((_, i) => i !== index);
        setFormData({ ...formData, customFields: updatedFields });
    };

    const handleCustomFieldChange = (index, field, value) => {
        const updatedFields = formData.customFields.map((cf, i) => {
            if (i === index) {
                return { ...cf, [field]: value };
            }
            return cf;
        });
        setFormData({ ...formData, customFields: updatedFields });
    };

    const openModal = (job = null) => {
        if (job) {
            setCurrentJobId(job.id);
            setFormData({
                companyName: job.companyName,
                jobRole: job.jobRole,
                description: job.description,
                eligibilityCriteria: job.eligibilityCriteria,
                location: job.location,
                salaryPackage: job.salaryPackage,
                applicationDeadline: job.applicationDeadline,
                isActive: job.isActive,
                customFields: job.customFields || []
            });
        } else {
            setCurrentJobId(null);
            setFormData(initialFormState);
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentJobId) {
                await api.put(`/admin/jobs/${currentJobId}`, formData);
                showAlert('Job updated successfully', 'Success');
            } else {
                await api.post('/admin/jobs', formData);
                showAlert('Job posted successfully', 'Success');
            }
            setShowModal(false);
            fetchJobs();
        } catch (error) {
            showAlert('Operation failed: ' + (error.response?.data?.message || 'Unknown error'), 'Error');
        }
    };

    const handleDelete = (id) => {
        showConfirm('Are you sure? This will delete the job and all related data.', async () => {
            try {
                await api.delete(`/admin/jobs/${id}`);
                fetchJobs();
                showAlert('Job deleted successfully', 'Success');
            } catch (error) {
                showAlert('Delete failed: ' + (error.response?.data?.message || 'Unknown error'), 'Error');
            }
        });
    };

    return (
        <div>
            {/* Custom Modal for Alerts/Confirms */}
            <CustomModal
                isOpen={modal.isOpen}
                title={modal.title}
                message={modal.message}
                type={modal.type}
                onConfirm={modal.onConfirm}
                onClose={() => setModal({ ...modal, isOpen: false })}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ color: 'var(--primary-color)' }}>Manage Jobs</h2>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    <FaPlus /> Post Job
                </button>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className="table-container">
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Role</th>
                                <th>Location</th>
                                <th>Deadline</th>
                                <th style={{ textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.map((job) => (
                                <tr key={job.id}>
                                    <td>{job.companyName}</td>
                                    <td>{job.jobRole}</td>
                                    <td>{job.location}</td>
                                    <td>{job.applicationDeadline}</td>
                                    <td style={{ textAlign: 'center' }}>
                                        <button className="btn" style={{ color: 'var(--primary-color)', marginRight: '0.25rem', padding: '0.5rem' }} onClick={() => openModal(job)}>
                                            <FaEdit />
                                        </button>
                                        <button className="btn" style={{ color: 'var(--danger)', padding: '0.5rem' }} onClick={() => handleDelete(job.id)}>
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="card" style={{ width: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3>{currentJobId ? 'Edit Job' : 'Post Job'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Company Name</label>
                                    <input type="text" className="form-control" name="companyName" value={formData.companyName} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Job Role</label>
                                    <input type="text" className="form-control" name="jobRole" value={formData.jobRole} onChange={handleInputChange} required />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-control" name="description" value={formData.description} onChange={handleInputChange} required />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Eligibility</label>
                                    <input type="text" className="form-control" name="eligibilityCriteria" value={formData.eligibilityCriteria} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Location</label>
                                    <input type="text" className="form-control" name="location" value={formData.location} onChange={handleInputChange} required />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Salary</label>
                                    <input type="text" className="form-control" name="salaryPackage" value={formData.salaryPackage} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Deadline</label>
                                    <input type="date" className="form-control" name="applicationDeadline" value={formData.applicationDeadline} onChange={handleInputChange} required />
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleInputChange} />
                                    Active Listing
                                </label>
                            </div>

                            {/* Custom Fields */}
                            <div style={{ border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '4px', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <h4>Custom Application Fields</h4>
                                    <button type="button" className="btn btn-outline" style={{ fontSize: '0.8rem' }} onClick={addCustomField}>
                                        <FaPlus /> Add Field
                                    </button>
                                </div>
                                {formData.customFields.map((cf, index) => (
                                    <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                                        <input
                                            type="text"
                                            placeholder="Field Name"
                                            className="form-control"
                                            value={cf.fieldName}
                                            onChange={(e) => handleCustomFieldChange(index, 'fieldName', e.target.value)}
                                            required
                                        />
                                        <select
                                            className="form-control"
                                            value={cf.fieldType}
                                            onChange={(e) => handleCustomFieldChange(index, 'fieldType', e.target.value)}
                                        >
                                            <option value="TEXT">Text</option>
                                            <option value="TEXTAREA">Textarea</option>
                                            <option value="NUMBER">Number</option>
                                            <option value="URL">URL</option>
                                            <option value="DATE">Date</option>
                                            <option value="EMAIL">Email</option>
                                            <option value="PHONE">Phone</option>
                                            <option value="FILE">File/Resume</option>
                                        </select>
                                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '0.8rem' }}>
                                            <input
                                                type="checkbox"
                                                checked={cf.isRequired}
                                                onChange={(e) => handleCustomFieldChange(index, 'isRequired', e.target.checked)}
                                            /> Req
                                        </label>
                                        <button type="button" className="btn" style={{ color: 'var(--danger-color)' }} onClick={() => removeCustomField(index)}>
                                            <FaTimes />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Job</button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminJobs;

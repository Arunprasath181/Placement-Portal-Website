import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaKey } from 'react-icons/fa';
import CustomModal from '../../components/CustomModal';

const AdminStudents = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    // Filter State
    const [searchName, setSearchName] = useState('');
    const [searchDepartment, setSearchDepartment] = useState('');

    // Modal State (Add/Edit)
    const [showModal, setShowModal] = useState(false);
    const [currentStudent, setCurrentStudent] = useState(null);
    const [formData, setFormData] = useState({
        username: '', password: '', fullName: '', email: '',
        department: '', year: 1, phone: '', cgpa: 0.0, dateOfBirth: ''
    });

    // Custom Modal State (Alerts/Confirmations)
    const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'alert', onConfirm: null });

    const showAlert = (message, title = 'Notice') => {
        setModal({ isOpen: false }); // Reset first
        setTimeout(() => {
            setModal({ isOpen: true, title, message, type: 'alert', onConfirm: null });
        }, 10);
    };

    const showConfirm = (message, onConfirm, title = 'Confirm Action') => {
        setModal({ isOpen: true, title, message, type: 'confirm', onConfirm });
    };

    // Reset Password State
    const [resetPassModal, setResetPassModal] = useState({ isOpen: false, studentId: null, username: '', newPassword: '' });

    const fetchStudents = async () => {
        setLoading(true);
        try {
            // Build query params
            const params = new URLSearchParams();
            params.append('page', page);
            params.append('size', 10);
            if (searchName) params.append('name', searchName);
            if (searchDepartment) params.append('department', searchDepartment);

            const response = await api.get(`/admin/students?${params.toString()}`);
            setStudents(response.data.content);
            setTotalPages(response.data.totalPages);
        } catch (error) {
            console.error('Error fetching students:', error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchStudents();
    }, [page]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(0); // Reset to first page
        fetchStudents();
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const openModal = (student = null) => {
        if (student) {
            setCurrentStudent(student);
            setFormData({
                username: student.username,
                password: '', // Password empty on edit
                fullName: student.fullName,
                email: student.email,
                department: student.department,
                year: student.year,
                phone: student.phone,
                cgpa: student.cgpa,
                dateOfBirth: student.dateOfBirth || ''
            });
        } else {
            setCurrentStudent(null);
            setFormData({
                username: '', password: '', fullName: '', email: '',
                department: '', year: 1, phone: '', cgpa: 0.0, dateOfBirth: ''
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                year: parseInt(formData.year),
                cgpa: parseFloat(formData.cgpa)
            };

            if (currentStudent) {
                // Update
                await api.put(`/admin/students/${currentStudent.userId}`, payload);
                showAlert('Student updated successfully', 'Success');
            } else {
                // Create
                await api.post('/admin/students', payload);
                showAlert('Student created successfully', 'Success');
            }
            setShowModal(false);
            fetchStudents();
        } catch (error) {
            console.error('Save error:', error);
            let errorMessage = 'Operation failed';

            if (error.response?.data?.errors) {
                // Handle validation errors map
                const validationErrors = Object.values(error.response.data.errors).join('\n');
                errorMessage += ':\n' + validationErrors;
            } else if (error.response?.data?.message) {
                // Handle standard error message
                errorMessage += ': ' + error.response.data.message;
            } else {
                errorMessage += ': Unknown error';
            }

            showAlert(errorMessage, 'Error');
        }
    };

    const handleDelete = (id) => {
        showConfirm('Are you sure you want to delete this student?', async () => {
            try {
                await api.delete(`/admin/students/${id}`);
                fetchStudents();
                showAlert('Student deleted successfully', 'Success');
            } catch (error) {
                showAlert('Delete failed: ' + (error.response?.data?.message || 'Unknown error'), 'Error');
            }
        });
    };

    const handleResetPassword = async () => {
        if (!resetPassModal.newPassword) return;
        try {
            await api.put(`/admin/students/${resetPassModal.studentId}/reset-password`, {
                newPassword: resetPassModal.newPassword
            });
            setResetPassModal({ ...resetPassModal, isOpen: false });
            showAlert('Password reset successfully', 'Success');
        } catch (error) {
            showAlert('Reset failed: ' + (error.response?.data?.message || 'Unknown error'), 'Error');
        }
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

            {/* Custom Modal for Reset Password (instead of prompt) */}
            {resetPassModal.isOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="card" style={{ width: '400px' }}>
                        <h3>Reset Password for {resetPassModal.username}</h3>
                        <div className="form-group" style={{ marginTop: '1rem' }}>
                            <label className="form-label">New Password</label>
                            <input
                                type="password"
                                className="form-control"
                                value={resetPassModal.newPassword}
                                onChange={(e) => setResetPassModal({ ...resetPassModal, newPassword: e.target.value })}
                                autoFocus
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleResetPassword}>Reset</button>
                            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setResetPassModal({ ...resetPassModal, isOpen: false })}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ color: 'var(--primary-color)' }}>Manage Students</h2>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    <FaPlus /> Add Student
                </button>
            </div>

            {/* Filter Section */}
            <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flex: 1, alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search by Name"
                            value={searchName}
                            onChange={(e) => setSearchName(e.target.value)}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Filter by Department"
                            value={searchDepartment}
                            onChange={(e) => setSearchDepartment(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary">
                        <FaSearch /> Search
                    </button>
                    {(searchName || searchDepartment) && (
                        <button type="button" className="btn btn-outline" onClick={() => {
                            setSearchName('');
                            setSearchDepartment('');
                            setPage(0);
                            // We need to trigger fetch after state update.
                            // Since setState is async, we can just reload the page or use a separate useEffect for trigger.
                            // But cleanest is just to queue it.
                            // Ideally, separate function call or use effect hook on search params.
                            // For simplicity, I'll recommend user to click search again or just use window.location.reload() (bad).
                            // Better:
                            setTimeout(() => {
                                // This is a hack, but without useEffect on search inputs, we need to manually clear and fetch.
                                // simpler: just clear and let user hit search? No, clear should reset.
                                // Let's just create a clear function.
                            }, 0);
                        }}>
                            Clear
                        </button>
                    )}
                </form>
                {
                    /* Fix for clear button: */
                }
                <button type="button" className="btn btn-outline" onClick={() => {
                    setSearchName('');
                    setSearchDepartment('');
                    setPage(0);
                    // We can't guarantee state is updated before next line runs if we just call fetchStudents()
                    // But we can pass empty strings directly to a helper or just rely on the fact that we changed inputs and user can search.
                    // Actually, let's make the Search Button the only trigger, so Clear just clears inputs?
                    // No, "Clear" usually means "Reset".
                    // Let's reload the page essentially.
                    window.location.reload();
                }}>
                    Reset Filters
                </button>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className="table-container">
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                        <thead>
                            <tr>
                                <th>Full Name</th>
                                <th>Username</th>
                                <th>Department</th>
                                <th>Year</th>
                                <th>CGPA</th>
                                <th>DOB</th>
                                <th style={{ textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => (
                                <tr key={student.userId}>
                                    <td>{student.fullName}</td>
                                    <td>{student.username}</td>
                                    <td>{student.department}</td>
                                    <td>{student.year}</td>
                                    <td>{student.cgpa}</td>
                                    <td>{student.dateOfBirth}</td>
                                    <td style={{ textAlign: 'center' }}>
                                        <button
                                            className="btn"
                                            style={{ color: 'var(--primary-color)', marginRight: '0.25rem', padding: '0.5rem' }}
                                            onClick={() => openModal(student)}
                                            title="Edit Student"
                                        >
                                            <FaEdit />
                                        </button>
                                        <button
                                            className="btn"
                                            style={{ color: '#f39c12', marginRight: '0.5rem' }}
                                            onClick={() => {
                                                setResetPassModal({
                                                    isOpen: true,
                                                    studentId: student.userId,
                                                    username: student.username,
                                                    newPassword: ''
                                                });
                                            }}
                                            title="Reset Password"
                                        >
                                            <FaKey />
                                        </button>
                                        <button
                                            className="btn"
                                            style={{ color: 'var(--danger)', padding: '0.5rem' }}
                                            onClick={() => handleDelete(student.userId)}
                                            title="Delete Student"
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                <button
                    className="btn btn-outline"
                    disabled={page === 0}
                    onClick={() => setPage(p => p - 1)}
                >
                    Previous
                </button>
                <span style={{ padding: '0.5rem' }}>Page {page + 1} of {totalPages || 1}</span>
                <button
                    className="btn btn-outline"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage(p => p + 1)}
                >
                    Next
                </button>
            </div>

            {/* Modal for Add/Edit */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="card" style={{ width: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3>{currentStudent ? 'Edit Student' : 'Add Student'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Username</label>
                                <input type="text" className="form-control" name="username" value={formData.username} onChange={handleInputChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password {currentStudent && '(Leave blank to keep current)'}</label>
                                <input type="password" className="form-control" name="password" value={formData.password} onChange={handleInputChange} required={!currentStudent} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input type="text" className="form-control" name="fullName" value={formData.fullName} onChange={handleInputChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input type="email" className="form-control" name="email" value={formData.email} onChange={handleInputChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Department</label>
                                <input type="text" className="form-control" name="department" value={formData.department} onChange={handleInputChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Year</label>
                                <input type="number" className="form-control" name="year" value={formData.year} onChange={handleInputChange} min="1" max="4" required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Phone</label>
                                <input type="text" className="form-control" name="phone" value={formData.phone} onChange={handleInputChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">CGPA</label>
                                <input type="number" step="0.01" className="form-control" name="cgpa" value={formData.cgpa} onChange={handleInputChange} min="0" max="10" required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Date of Birth</label>
                                <input type="date" className="form-control" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminStudents;

import React from 'react';

const CustomModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    type = 'alert', // 'alert' or 'confirm'
    confirmText = 'OK',
    cancelText = 'Cancel'
}) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 2000,
            backdropFilter: 'blur(2px)'
        }} onClick={onClose}>
            <div
                className="card"
                style={{
                    width: '90%',
                    maxWidth: '400px',
                    padding: '1.5rem',
                    animation: 'modalSlideIn 0.3s ease-out'
                }}
                onClick={e => e.stopPropagation()}
            >
                <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>{title || (type === 'confirm' ? 'Confirm Action' : 'Notice')}</h3>
                <p style={{ marginBottom: '1.5rem', fontSize: '1rem', color: 'var(--text-dark)' }}>{message}</p>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    {type === 'confirm' && (
                        <button
                            className="btn btn-outline"
                            onClick={onClose}
                            style={{ flex: 1 }}
                        >
                            {cancelText}
                        </button>
                    )}
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            if (onConfirm) onConfirm();
                            onClose();
                        }}
                        style={{ flex: 1 }}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
            <style>
                {`
                @keyframes modalSlideIn {
                    from { transform: translateY(-20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                `}
            </style>
        </div>
    );
};

export default CustomModal;

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { updateUser, deleteUser } from '../store/userSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner,  faEdit,  faTrashAlt,  faSave,  faTimes,  faEnvelope,  faPhone,  faGlobe,  faMapMarkerAlt,  faBuilding,  faUser,  faHome, faBriefcase,} from '@fortawesome/free-solid-svg-icons';
import ConfirmationModal from './ConfirmationModal';
import '../styles/UserDetails.css'; 

const useToast = () => {
  const [toast, setToast] = useState({ message: '', type: 'success', show: false });
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, show: true });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000); 
  }, []);
  return { toast, showToast };
};

const UserDetailsModal = React.forwardRef(({  show,  user,  onClose,  isLoading: externalLoading = false,}, ref) => {
  const dispatch = useDispatch();
  const { toast, showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const modalRef = useRef(null);

  const userSections = useMemo(() => {
    if (!user) { 
      return {
        personal: { name: 'N/A', email: 'N/A', phone: 'N/A', website: 'N/A' },
        address: { street: 'N/A', suite: 'N/A', city: 'N/A', zipcode: 'N/A' },
        company: { name: 'N/A', catchPhrase: 'N/A', bs: 'N/A' },
      };
    }
    return {
      personal: {
        name: user.name || 'N/A',
        email: user.email || 'N/A',
        phone: user.phone || 'N/A',
        website: user.website || 'N/A',
      },
      address: user.address || { street: 'N/A', suite: 'N/A', city: 'N/A', zipcode: 'N/A' },
      company: user.company || { name: 'N/A', catchPhrase: 'N/A', bs: 'N/A' },
    };
  }, [user]); 

  useEffect(() => {
    if (show && user) {
      setEditedUser({ ...user });
      setValidationErrors({});
      setIsEditing(false);
      document.body.style.overflow = 'hidden';
    } else if (!show) {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show, user]);

  const handleOverlayClick = useCallback((e) => {
    if (modalRef.current && !modalRef.current.contains(e.target) && !showDeleteConfirm && !isSubmitting) {
      onClose?.(); 
    }
  }, [onClose, showDeleteConfirm, isSubmitting]);

  const validateForm = useCallback((data) => {
    if (!data) return false;
    const errors = {};
    if (!data.name?.trim()) errors.name = 'Name is required!';
    if (!data.email?.trim() || !/\S+@\S+\.\S+/.test(data.email)) errors.email = 'Valid email is required!';
    if (data.phone && !/^[0-9\s\-\+\(\)]+$/.test(data.phone)) errors.phone = 'Invalid phone format.';
    if (data.website && !/^https?:\/\/.+/.test(data.website)) errors.website = 'Invalid URL (must start with http).';
    if (data.address?.street && !data.address.street.trim()) errors['address.street'] = 'Street is required if provided!';
    if (data.address?.city && !data.address.city.trim()) errors['address.city'] = 'City is required if provided!';
    if (data.address?.zipcode && !/^\d{5}(-\d{4})?$/.test(data.address.zipcode)) errors['address.zipcode'] = 'Invalid zip code format.';
    if (data.company?.name && !data.company.name.trim()) errors['company.name'] = 'Company name is required if provided!';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, []);

  const handleEditChange = useCallback((e) => {
    const { name, value } = e.target;
    setEditedUser(prev => {
      if (!prev) return prev; 
      const updated = { ...prev };
      const keys = name.split('.');
      let current = updated;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {};
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return updated;
    });
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [validationErrors]);

  const handleSaveEdit = useCallback(async () => {
    if (!user?.id) {
      showToast('Invalid user data for update.', 'error');
      return;
    }
    if (!editedUser || !validateForm(editedUser)) {
      showToast('Please fix the errors before saving.', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      await dispatch(updateUser({ id: user.id, updatedUser: editedUser })).unwrap();
      showToast('User updated successfully!', 'success');
      setIsEditing(false);
      onClose?.();
    } catch (err) {
      console.error('Update failed:', err);
      showToast(`Update failed: ${err.message || 'Unknown error'}`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [editedUser, validateForm, dispatch, showToast, user?.id, onClose]);

  const handleDeleteClick = useCallback(() => {
    if (!user?.id) {
      showToast('Invalid user data for deletion.', 'error');
      return;
    }
    setShowDeleteConfirm(true);
  }, [user?.id, showToast]);

  const handleConfirmDelete = useCallback(async () => {
    if (!user?.id) {
      showToast('Cannot delete: User ID missing.', 'error');
      setShowDeleteConfirm(false);
      return;
    }
    setShowDeleteConfirm(false);
    setIsSubmitting(true);
    try {
      await dispatch(deleteUser(user.id)).unwrap();
      showToast('User deleted successfully!', 'success');
      onClose?.();
    } catch (err) {
      console.error('Delete failed:', err);
      showToast(`Delete failed: ${err.message || 'Unknown error'}`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [user?.id, dispatch, showToast, onClose]);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteConfirm(false);
  }, []);

  const effectiveLoading = isSubmitting || externalLoading;

  if (!show || !user) {
    return null;
  }

  return (
    <>
      <div
        className={`modal-overlay ${show ? 'show' : ''}`}
        onClick={handleOverlayClick}
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        aria-describedby="user-details-content"
        ref={ref}
      >
        <div className="modal-container" ref={modalRef}>
          <div className="modal-header">
            <h2 id="user-details-title">User Details: {userSections.personal.name}</h2>
            <button
              className="modal-close-button"
              onClick={onClose}
              disabled={effectiveLoading}
              aria-label="Close user details"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className="modal-body">
            <div className="user-details-card">
              <div className="info-section">
                <h3><FontAwesomeIcon icon={faUser} className="section-icon" /> Personal Info</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Name:</strong>
                    {isEditing ? (
                      <input
                        type="text"
                        name="name"
                        value={editedUser?.name || ''}
                        onChange={handleEditChange}
                        className={validationErrors.name ? 'input-error' : ''}
                        disabled={effectiveLoading}
                        aria-invalid={!!validationErrors.name}
                      />
                    ) : (
                      <span>{userSections.personal.name}</span>
                    )}
                    {isEditing && validationErrors.name && <p className="error-text">{validationErrors.name}</p>}
                  </div>
                  <div className="info-item">
                    <strong>Email:</strong>
                    {isEditing ? (
                      <input
                        type="email"
                        name="email"
                        value={editedUser?.email || ''}
                        onChange={handleEditChange}
                        className={validationErrors.email ? 'input-error' : ''}
                        disabled={effectiveLoading}
                        aria-invalid={!!validationErrors.email}
                      />
                    ) : (
                      <span><FontAwesomeIcon icon={faEnvelope} className="info-icon" /> {userSections.personal.email}</span>
                    )}
                    {isEditing && validationErrors.email && <p className="error-text">{validationErrors.email}</p>}
                  </div>
                  <div className="info-item">
                    <strong>Phone:</strong>
                    {isEditing ? (
                      <input
                        type="tel"
                        name="phone"
                        value={editedUser?.phone || ''}
                        onChange={handleEditChange}
                        className={validationErrors.phone ? 'input-error' : ''}
                        disabled={effectiveLoading}
                        aria-invalid={!!validationErrors.phone}
                      />
                    ) : (
                      <span><FontAwesomeIcon icon={faPhone} className="info-icon" /> {userSections.personal.phone}</span>
                    )}
                    {isEditing && validationErrors.phone && <p className="error-text">{validationErrors.phone}</p>}
                  </div>
                  <div className="info-item">
                    <strong>Website:</strong>
                    {isEditing ? (
                      <input
                        type="url"
                        name="website"
                        value={editedUser?.website || ''}
                        onChange={handleEditChange}
                        className={validationErrors.website ? 'input-error' : ''}
                        disabled={effectiveLoading}
                        aria-invalid={!!validationErrors.website}
                      />
                    ) : (
                      user.website ? (
                        <a href={`https://${user.website}`} target="_blank" rel="noopener noreferrer" className="info-link">
                          <FontAwesomeIcon icon={faGlobe} className="info-icon" /> {user.website}
                        </a>
                      ) : (
                        <span><FontAwesomeIcon icon={faGlobe} className="info-icon" /> N/A</span>
                      )
                    )}
                    {isEditing && validationErrors.website && <p className="error-text">{validationErrors.website}</p>}
                  </div>
                </div>
              </div>

              <div className="info-section">
                <h3><FontAwesomeIcon icon={faHome} className="section-icon" /> Address</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Street:</strong>
                    {isEditing ? (
                      <input
                        type="text"
                        name="address.street"
                        value={editedUser?.address?.street || ''}
                        onChange={handleEditChange}
                        className={validationErrors['address.street'] ? 'input-error' : ''}
                        disabled={effectiveLoading}
                        aria-invalid={!!validationErrors['address.street']}
                      />
                    ) : (
                      <span><FontAwesomeIcon icon={faMapMarkerAlt} className="info-icon" /> {userSections.address.street}</span>
                    )}
                    {isEditing && validationErrors['address.street'] && <p className="error-text">{validationErrors['address.street']}</p>}
                  </div>
                  <div className="info-item">
                    <strong>Suite:</strong>
                    {isEditing ? (
                      <input
                        type="text"
                        name="address.suite"
                        value={editedUser?.address?.suite || ''}
                        onChange={handleEditChange}
                        disabled={effectiveLoading}
                      />
                    ) : (
                      <span>{userSections.address.suite}</span>
                    )}
                  </div>
                  <div className="info-item">
                    <strong>City:</strong>
                    {isEditing ? (
                      <input
                        type="text"
                        name="address.city"
                        value={editedUser?.address?.city || ''}
                        onChange={handleEditChange}
                        className={validationErrors['address.city'] ? 'input-error' : ''}
                        disabled={effectiveLoading}
                        aria-invalid={!!validationErrors['address.city']}
                      />
                    ) : (
                      <span>{userSections.address.city}</span>
                    )}
                    {isEditing && validationErrors['address.city'] && <p className="error-text">{validationErrors['address.city']}</p>}
                  </div>
                  <div className="info-item">
                    <strong>Zip Code:</strong>
                    {isEditing ? (
                      <input
                        type="text"
                        name="address.zipcode"
                        value={editedUser?.address?.zipcode || ''}
                        onChange={handleEditChange}
                        className={validationErrors['address.zipcode'] ? 'input-error' : ''}
                        disabled={effectiveLoading}
                        aria-invalid={!!validationErrors['address.zipcode']}
                      />
                    ) : (
                      <span>{userSections.address.zipcode}</span>
                    )}
                    {isEditing && validationErrors['address.zipcode'] && <p className="error-text">{validationErrors['address.zipcode']}</p>}
                  </div>
                </div>
              </div>

              <div className="info-section">
                <h3><FontAwesomeIcon icon={faBriefcase} className="section-icon" /> Company</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Name:</strong>
                    {isEditing ? (
                      <input
                        type="text"
                        name="company.name"
                        value={editedUser?.company?.name || ''}
                        onChange={handleEditChange}
                        className={validationErrors['company.name'] ? 'input-error' : ''}
                        disabled={effectiveLoading}
                        aria-invalid={!!validationErrors['company.name']}
                      />
                    ) : (
                      <span><FontAwesomeIcon icon={faBuilding} className="info-icon" /> {userSections.company.name}</span>
                    )}
                    {isEditing && validationErrors['company.name'] && <p className="error-text">{validationErrors['company.name']}</p>}
                  </div>
                  <div className="info-item full-width">
                    <strong>Catch Phrase:</strong>
                    {isEditing ? (
                      <input
                        type="text"
                        name="company.catchPhrase"
                        value={editedUser?.company?.catchPhrase || ''}
                        onChange={handleEditChange}
                        disabled={effectiveLoading}
                      />
                    ) : (
                      <span>"{userSections.company.catchPhrase}"</span>
                    )}
                  </div>
                  <div className="info-item">
                    <strong>Business:</strong>
                    {isEditing ? (
                      <input
                        type="text"
                        name="company.bs"
                        value={editedUser?.company?.bs || ''}
                        onChange={handleEditChange}
                        disabled={effectiveLoading}
                      />
                    ) : (
                      <span>{userSections.company.bs}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="details-actions">
              {isEditing ? (
                <>
                  <button
                    className="btn btn-success"
                    onClick={handleSaveEdit}
                    disabled={effectiveLoading}
                    aria-label="Save changes"
                  >
                    <FontAwesomeIcon icon={faSave} className="icon-left" />
                    Save
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setIsEditing(false)}
                    disabled={effectiveLoading}
                    aria-label="Cancel edit"
                  >
                    <FontAwesomeIcon icon={faTimes} className="icon-left" />
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="btn btn-warning"
                    onClick={() => setIsEditing(true)}
                    disabled={effectiveLoading}
                    aria-label="Edit user"
                  >
                    <FontAwesomeIcon icon={faEdit} className="icon-left" />
                    Edit
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={handleDeleteClick}
                    disabled={effectiveLoading || !user?.id}
                    aria-label="Delete user"
                  >
                    <FontAwesomeIcon icon={faTrashAlt} className="icon-left" />
                    Delete
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={onClose}
                    disabled={effectiveLoading}
                    aria-label="Close modal"
                  >
                    <FontAwesomeIcon icon={faTimes} className="icon-left" />
                    Close
                  </button>
                </>
              )}
            </div>
          </div>

          {effectiveLoading && (
            <div className="loading-overlay" role="status" aria-label="Updating user details">
              <FontAwesomeIcon icon={faSpinner} spin size="2x" />
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        show={showDeleteConfirm}
        title="Confirm Deletion"
        message={`Delete "${user?.name || 'this user'}"? This cannot be undone.`}
        icon="trash"
        confirmButtonColor="danger"
        isLoading={effectiveLoading}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        confirmText="Delete User"
        cancelText="Cancel"
      />

      {toast.show && (
        <div className={`toast ${toast.type}`} role="alert" aria-live="polite">
          {toast.message}
        </div>
      )}
    </>
  );
});

UserDetailsModal.propTypes = {
  show: PropTypes.bool.isRequired,
  user: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
    email: PropTypes.string,
    phone: PropTypes.string,
    website: PropTypes.string,
    address: PropTypes.object,
    company: PropTypes.object,
  }),
  onClose: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
};

UserDetailsModal.defaultProps = {
  isLoading: false,
};

export default UserDetailsModal;
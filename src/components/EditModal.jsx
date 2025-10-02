import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { updateUser } from '../store/userSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {faUser,  faEnvelope,  faBuilding,  faPhone,  faGlobe,  faSpinner,  faTimes,  faCheck,} from '@fortawesome/free-solid-svg-icons';
import '../styles/EditUser.css'; 

const useToast = () => {
  const [toast, setToast] = useState({ message: '', type: 'success', show: false });
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, show: true });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
  }, []);
  return { toast, showToast };
};

const EditModal = React.forwardRef(({
  show,
  user,
  onClose,
  isLoading: externalLoading = false,
}, ref) => {
  const dispatch = useDispatch();
  const { toast, showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    website: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && show) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        company: user.company?.name || '',
        phone: user.phone || '',
        website: user.website || '',
      });
      setErrors({});
    }
  }, [user, show]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required.';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  }, [errors]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const updatedUser = {
        ...user,
        name: formData.name.trim(),
        email: formData.email.trim(),
        company: { ...user.company, name: formData.company.trim() || 'N/A' },
        phone: formData.phone.trim(),
        website: formData.website.trim(),
      };
      await dispatch(updateUser({ id: user.id, updatedUser })).unwrap();
      showToast('User updated successfully!', 'success');
      onClose();
    } catch (err) {
      console.error('Failed to update user:', err);
      showToast(`Failed to update: ${err.message || 'Unknown error'}`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, user, validateForm, dispatch, showToast, onClose]);

  if (!show || !user) return null;

  const effectiveLoading = isSubmitting || externalLoading;

  return (
    <>
      <div className={`modal-overlay ${show ? 'show' : ''}`} role="dialog" aria-modal="true" aria-labelledby="edit-modal-title" ref={ref}>
        <div className="modal-container">
          <div className="modal-header">
            <h2 id="edit-modal-title">Edit User: {user.name}</h2>
            <button className="modal-close-button" onClick={onClose} disabled={effectiveLoading} aria-label="Close">
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className="modal-body">
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="name">
                  <FontAwesomeIcon icon={faUser} className="label-icon" /> Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={errors.name ? 'input-error' : ''}
                  disabled={effectiveLoading}
                  aria-invalid={!!errors.name}
                />
                {errors.name && <p className="error-text">{errors.name}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  <FontAwesomeIcon icon={faEnvelope} className="label-icon" /> Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={errors.email ? 'input-error' : ''}
                  disabled={effectiveLoading}
                  aria-invalid={!!errors.email}
                />
                {errors.email && <p className="error-text">{errors.email}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="company">
                  <FontAwesomeIcon icon={faBuilding} className="label-icon" /> Company (Optional)
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  disabled={effectiveLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">
                  <FontAwesomeIcon icon={faPhone} className="label-icon" /> Phone (Optional)
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  disabled={effectiveLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="website">
                  <FontAwesomeIcon icon={faGlobe} className="label-icon" /> Website (Optional)
                </label>
                <input
                  type="url"
                  id="website"
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  disabled={effectiveLoading}
                />
              </div>
            </form>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn modal-button cancel" onClick={onClose} disabled={effectiveLoading}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn modal-button confirm success"
              onClick={handleSubmit}
              disabled={effectiveLoading}
            >
              {effectiveLoading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin className="icon-left" />
                  Saving...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faCheck} className="icon-left" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {toast.show && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </>
  );
});

EditModal.propTypes = {
  show: PropTypes.bool.isRequired,
  user: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
    email: PropTypes.string,
    company: PropTypes.object,
    phone: PropTypes.string,
    website: PropTypes.string,
  }),
  onClose: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
};

EditModal.defaultProps = {
  isLoading: false,
};

export default EditModal;
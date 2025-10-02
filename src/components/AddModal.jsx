import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { createUser } from '../store/userSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {  faPlus,  faTimes,  faSpinner,  faUser,  faEnvelope,  faBuilding,  faPhone,  faGlobe,  faExclamationCircle,} from '@fortawesome/free-solid-svg-icons';
import '../styles/AddUser.css';
import SuccessErrorModal from './SuccessErrorModal';

const AddModal = ({ show, onClose }) => {
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showResultModal, setShowResultModal] = useState(false);
  const [resultModalTitle, setResultModalTitle] = useState('');
  const [resultModalMessage, setResultModalMessage] = useState('');
  const [resultModalType, setResultModalType] = useState('success');

  const handleCloseResultModal = () => {
    setShowResultModal(false);
    setName('');
    setEmail('');
    setCompany('');
    setPhone('');
    setWebsite('');
    setNameError('');
    setEmailError('');
    onClose(); 
  };

  const validateForm = () => {
    let isValid = true;
    setNameError('');
    setEmailError('');

    if (!name.trim()) {
      setNameError('Name is required.');
      isValid = false;
    }
    if (!email.trim()) {
      setEmailError('Email is required.');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Invalid email format.');
      isValid = false;
    }
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return; 

    setIsSubmitting(true);
    try {
      const newUser = {
        name: name.trim(),
        email: email.trim(),
        username: name.trim().toLowerCase().replace(/\s+/g, ''),
        company: { name: company.trim() || 'N/A' },
        phone: phone.trim() || 'N/A',
        website: website.trim() || 'N/A',
        address: {
          street: 'Default Street',
          suite: 'Apt. 1',
          city: 'Default City',
          zipcode: '00000',
          geo: { lat: '0', lng: '0' }
        },
      };
      await dispatch(createUser(newUser)).unwrap();
      
      setName('');
      setEmail('');
      setCompany('');
      setPhone('');
      setWebsite('');
      setNameError('');
      setEmailError('');
      onClose();
    } catch (err) {
      console.error('Failed to add user:', err);
      setResultModalTitle('Error!');
      setResultModalMessage(`Failed to add user: ${err.message || 'Unknown error'}`);
      setResultModalType('error');
      setShowResultModal(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!show) {
    return null;
  }

  return (
    <>
      <div className={`modal-overlay ${show ? 'show' : ''}`} role="dialog" aria-modal="true" aria-labelledby="add-modal-title">
        <div className="modal-container info">
          

          <div className="modal-header">
            <h2 id="add-modal-title">Add New User</h2>
            <button
              className="modal-close-button"
              onClick={onClose}
              aria-label="Close add user modal"
              disabled={isSubmitting}
            >
              <FontAwesomeIcon icon={faTimes} aria-hidden="true" />
            </button>
          </div>

          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">
                  <FontAwesomeIcon icon={faUser} /> Name:
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={nameError ? 'input-error' : ''}
                  disabled={isSubmitting}
                  aria-invalid={nameError ? "true" : "false"}
                  aria-describedby={nameError ? "name-error" : null}
                />
                {nameError && (
                  <p className="error-text" id="name-error">
                    <FontAwesomeIcon icon={faExclamationCircle} /> {nameError}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  <FontAwesomeIcon icon={faEnvelope} /> Email:
                </label>
                <input
                  type="email" 
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={emailError ? 'input-error' : ''}
                  disabled={isSubmitting}
                  aria-invalid={emailError ? "true" : "false"}
                  aria-describedby={emailError ? "email-error" : null}
                />
                {emailError && (
                  <p className="error-text" id="email-error">
                    <FontAwesomeIcon icon={faExclamationCircle} /> {emailError}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="company">
                  <FontAwesomeIcon icon={faBuilding} /> Company (Optional):
                </label>
                <input
                  type="text"
                  id="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">
                  <FontAwesomeIcon icon={faPhone} /> Phone (Optional):
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="website">
                  <FontAwesomeIcon icon={faGlobe} /> Website (Optional):
                </label>
                <input
                  type="url"
                  id="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </form>
          </div>

          <div className="modal-footer">
            <button
              type="button"  
              className="btn button-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"  
              className="btn button-primary"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin className="icon-left" />
                  Adding...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faPlus} className="icon-left" />
                  Add User
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <SuccessErrorModal
        show={showResultModal}
        handleClose={handleCloseResultModal}
        title={resultModalTitle}
        message={resultModalMessage}
        type={resultModalType}
      />
    </>
  );
};

AddModal.propTypes = {
  show: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default AddModal;
import React from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faExclamationCircle, faTimes } from '@fortawesome/free-solid-svg-icons';
import '../styles/AddUser.css'; 

const SuccessErrorModal = ({ show, handleClose, title, message, type }) => {
  if (!show) {
    return null;
  }

  const isSuccess = type === 'success';
  const icon = isSuccess ? faCheckCircle : faExclamationCircle;
  const modalClass = isSuccess ? 'success' : 'error';

  return (
    <div className={`modal-overlay ${show ? 'show' : ''}`} role="dialog" aria-modal="true">
      <div className={`modal-container ${modalClass}`}>
        <div className="modal-icon-header">
          <FontAwesomeIcon icon={icon} className={`modal-icon ${modalClass}`} aria-hidden="true" />
        </div>

        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close-button" onClick={handleClose} aria-label="Close modal">
            <FontAwesomeIcon icon={faTimes} aria-hidden="true" />
          </button>
        </div>
        <div className="modal-body">
          <p>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn button-primary" onClick={handleClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

SuccessErrorModal.propTypes = {
  show: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['success', 'error']).isRequired,
};

export default SuccessErrorModal;
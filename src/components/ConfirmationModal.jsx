import React from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {

  faCheckCircle,
  faTimesCircle,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import '../styles/ConfirmationModal.css'; 

const ConfirmationModal = React.forwardRef(({
  show,
  title,
  message,
  icon = 'warning', 
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmButtonColor = 'danger',
  isLoading = false,
}, ref) => {
  if (!show) return null;

  const getIconComponent = () => {
    switch (icon) {
      case 'success': return <FontAwesomeIcon icon={faCheckCircle} className="modal-icon success" />;
      case 'error': return <FontAwesomeIcon icon={faTimesCircle} className="modal-icon error" />;
      ;
    }
  };

  const getConfirmButtonClass = () => {
    const base = 'btn modal-button confirm';
    switch (confirmButtonColor) {
      case 'danger': return `${base} danger`;
      case 'success': return `${base} success`;
      case 'warning': return `${base} warning`;
      default: return base;
    }
  };

  return (
    <div className={`modal-overlay ${show ? 'show' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={ref}>
      <div className="modal-container" role="document">
        <div className="modal-icon-header">
          {getIconComponent()}
        </div>

        <div className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button
            className="modal-close-button"
            onClick={onCancel}
            aria-label="Close confirmation modal"
            disabled={isLoading}
          >
            <FontAwesomeIcon icon={faTimesCircle} />
          </button>
        </div>

        <div className="modal-body">
          <p>{message}</p>
        </div>

        <div className="modal-footer">
          <button
            className="btn modal-button cancel"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button
            className={getConfirmButtonClass()}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin className="icon-left" />
                Processing...
              </>
            ) : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
});

ConfirmationModal.propTypes = {
  show: PropTypes.bool.isRequired,
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  icon: PropTypes.oneOf(['success', 'error', 'warning', 'trash']),
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  confirmButtonColor: PropTypes.oneOf(['danger', 'success', 'warning']),
  isLoading: PropTypes.bool,
};

ConfirmationModal.defaultProps = {
  confirmButtonColor: 'danger',
};

export default ConfirmationModal;
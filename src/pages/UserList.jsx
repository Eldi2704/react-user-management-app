import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUsers, deleteUser, updateUser, createUser } from '../store/userSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {  faSearch,  faPlus,  faSortUp,  faSortDown,  faEdit,  faTrashAlt,  faUsers,  faExclamationCircle,  faSpinner,} from '@fortawesome/free-solid-svg-icons';
import ConfirmationModal from '../components/ConfirmationModal';
import EditModal from '../components/EditModal';
import AddModal from '../components/AddModal';
import '../styles/UserList.css';
import UserDetailsModal from '../components/UserDetailsModal';

const UserList = () => {
  const dispatch = useDispatch();
  const { list: users, status: userStatus, error } = useSelector((state) => state.users);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [userToEdit, setUserToEdit] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);

  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (userStatus === 'idle') {
      dispatch(fetchUsers());
    }
  }, [userStatus, dispatch]);

  const handleDeleteClick = useCallback((id, userName) => {
    setUserToDelete({ id, name: userName });
    setShowDeleteModal(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (userToDelete) {
      try {
        await dispatch(deleteUser(String(userToDelete.id))).unwrap();
        console.log(`User ${userToDelete.name} was deleted successfully!`);
      } catch (err) {
        console.error("Failed to delete user:", err);
        alert(`Failed to delete user ${userToDelete.name}: ${err.message || 'Unknown error'}`);
      } finally {
        setShowDeleteModal(false);
        setUserToDelete(null);
      }
    }
  }, [userToDelete, dispatch]);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  }, []);

  const handleEditClick = useCallback((user) => {
    setUserToEdit(user);
    setShowEditModal(true);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setShowEditModal(false);
    setUserToEdit(null);
  }, []);

  const handleAddClick = useCallback(() => {
    setShowAddModal(true);
  }, []);

  const handleCloseAdd = useCallback(() => {
    setShowAddModal(false);
  }, []);

  const handleDetailsClick = useCallback((user) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setShowDetailsModal(false);
    setSelectedUser(null);
  }, []);

  const handleSearchChange = useCallback((event) => {
    setSearchTerm(event.target.value);
  }, []);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    return users.filter((user) => {
      const userName = user.name || '';
      const userEmail = user.email || '';
      const userCompany = user.company?.name || '';
      const userUsername = user.username || '';
      return (
        userName.toLowerCase().includes(lowerCaseSearchTerm) ||
        userEmail.toLowerCase().includes(lowerCaseSearchTerm) ||
        userCompany.toLowerCase().includes(lowerCaseSearchTerm) ||
        userUsername.toLowerCase().includes(lowerCaseSearchTerm)
      );
    });
  }, [users, searchTerm]);

  const sortedUsers = useMemo(() => {
    let sortableUsers = [...filteredUsers];
    if (sortConfig.key !== null) {
      sortableUsers.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        if (sortConfig.key === 'company') {
          aValue = a.company?.name || '';
          bValue = b.company?.name || '';
        }
        const valA = String(aValue || '').toLowerCase();
        const valB = String(bValue || '').toLowerCase();
        if (valA < valB) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (valA > valB) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableUsers;
  }, [filteredUsers, sortConfig]);

  const requestSort = useCallback((key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  }, [sortConfig]);

  const getSortIcon = useCallback((key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === 'ascending' ? faSortUp : faSortDown;
    }
    return null;
  }, [sortConfig]);

  if (userStatus === 'loading') {
    return (
      <div className="user-list-page loading-state">
        <div className="loading-spinner" role="status" aria-label="Loading users">
          <FontAwesomeIcon icon={faSpinner} spin size="2x" />
        </div>
        <p className="loading-text">Loading users...</p>
      </div>
    );
  }

  if (userStatus === 'failed') {
    return (
      <div className="user-list-page error-state">
        <div className="error-message-full">
          <FontAwesomeIcon icon={faExclamationCircle} size="2x" className="error-icon" />
          <h4>An error occurred!</h4>
          <p>Failed to load user list. Please try again later.</p>
          <p className="error-details">Error details: {error || 'Unknown error'}</p>
          <button className="btn btn-primary mt-3" onClick={() => dispatch(fetchUsers())}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-list-page">
      <div className="main-content-area">
        <div className="page-header">
          <div className="page-title">
            <h4>Users</h4>
          </div>
          <div className="page-actions">
            <button
              type="button" 
              onClick={handleAddClick}
              className="btn btn-primary"
              aria-label="Add New User"
              disabled={userStatus === 'loading'}
            >
              <FontAwesomeIcon icon={faPlus} className="icon-left" /> Add New User
            </button>
          </div>
        </div>

        <div className="card user-list-card">
          <div className="card-body">
            <div className="table-controls">
              <div className="search-bar">
                <FontAwesomeIcon icon={faSearch} className="search-icon" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Search by name, email, or company..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  aria-label="Search users"
                  disabled={userStatus === 'loading'}
                />
              </div>
            </div>

            {sortedUsers.length === 0 && (searchTerm === '' || users.length === 0) ? (
              <div className="no-results">
                <FontAwesomeIcon icon={faUsers} size="3x" className="mb-3" />
                <p>No users available.</p>
                <p>Try adding a new user to start managing!</p>
                <button type="button" onClick={handleAddClick} className="btn btn-primary mt-3" disabled={userStatus === 'loading'}>
                  <FontAwesomeIcon icon={faPlus} className="icon-left" /> Add New User
                </button>
              </div>
            ) : sortedUsers.length === 0 && searchTerm !== '' ? (
              <div className="no-results">
                <FontAwesomeIcon icon={faSearch} size="3x" className="mb-3" />
                <p>No users found matching your search criteria:</p>
                <p className="search-term-display">"{searchTerm}"</p>
                <button type="button" className="btn btn-secondary mt-3" onClick={() => setSearchTerm('')} disabled={userStatus === 'loading'}>
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="user-table" role="grid">
                  <thead>
                    <tr>
                      <th onClick={() => requestSort('name')} aria-sort={sortConfig.key === 'name' ? sortConfig.direction : 'none'}>
                        Name{' '}
                        {getSortIcon('name') && <FontAwesomeIcon icon={getSortIcon('name')} className="sort-icon" />}
                      </th>
                      <th onClick={() => requestSort('email')} aria-sort={sortConfig.key === 'email' ? sortConfig.direction : 'none'}>
                        Email{' '}
                        {getSortIcon('email') && <FontAwesomeIcon icon={getSortIcon('email')} className="sort-icon" />}
                      </th>
                      <th onClick={() => requestSort('company')} aria-sort={sortConfig.key === 'company' ? sortConfig.direction : 'none'}>
                        Company{' '}
                        {getSortIcon('company') && <FontAwesomeIcon icon={getSortIcon('company')} className="sort-icon" />}
                      </th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedUsers.map((user) => (
                      <tr key={user.id} className="user-row">
                        <td data-label="Name">
                          <div className="user-cell">
                            {user.name ? (
                              <div className="user-avatar">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                            ) : (
                              <div className="user-avatar">
                                <FontAwesomeIcon icon={faUsers} />
                              </div>
                            )}
                            <div className="user-info">
                              <button 
                                type="button"
                                onClick={() => handleDetailsClick(user)}
                                className="user-name-link" 
                                aria-label={`View details of ${user.name}`}
                                style={{ background: 'none', border: 'none', cursor: 'pointer',  color: 'inherit' }}
                              >
                                {user.name}
                              </button>
                              <span className="user-username">{user.username}</span>
                            </div>
                          </div>
                        </td>
                        <td data-label="Email">{user.email}</td>
                        <td data-label="Company">{user.company?.name || 'N/A'}</td>
                        <td className="actions-cell" data-label="Actions">
                          <button
                            type="button"
                            onClick={() => handleEditClick(user)}
                            className="btn-action btn-edit"
                            title="Edit"
                            aria-label={`Edit user ${user.name}`}
                            disabled={userStatus === 'loading'}
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteClick(user.id, user.name)}
                            className="btn-action btn-delete"
                            title="Delete"
                            aria-label={`Delete user ${user.name}`}
                            disabled={userStatus === 'loading'}
                          >
                            <FontAwesomeIcon icon={faTrashAlt} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <ConfirmationModal
          show={showDeleteModal}
          title="Confirm Deletion"
          message={`Are you sure you want to delete the user "${userToDelete?.name}"? This action cannot be undone.`}
          icon="trash"
          confirmButtonColor="danger"
          isLoading={userStatus === 'loading'}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
          confirmText="Delete User"
          cancelText="Cancel"
        />

        <EditModal
          show={showEditModal}
          user={userToEdit}
          isLoading={userStatus === 'loading'}
          onClose={handleCloseEdit}
        />

        <AddModal
          show={showAddModal}
          onClose={handleCloseAdd}
          isLoading={userStatus === 'loading'}
        />

        <UserDetailsModal
          show={showDetailsModal}
          user={selectedUser}
          onClose={handleCloseDetails}
          isLoading={userStatus === 'loading'}
        />
      </div>
    </div>
  );
};

export default UserList;
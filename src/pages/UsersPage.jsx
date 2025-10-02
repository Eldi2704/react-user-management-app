import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { deleteUser } from "../store/userSlice"; 
import ConfirmationModal from "../components/ConfirmationModal"; 
import "../styles/UsersPage.css"; 
const UsersPage = () => {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.list); 
  const usersStatus = useSelector((state) => state.users.status);
  const usersError = useSelector((state) => state.users.error);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: "name",
    direction: "ascending",
  });
  const [showAddUserForm, setShowAddUserForm] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const filteredUsers = useMemo(() => {
    return users.filter(
      (user) =>
        (user.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (user.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const sortedUsers = useMemo(() => {
    let sortableUsers = [...filteredUsers];
    if (sortConfig.key !== null) {
      sortableUsers.sort((a, b) => {
        const valA = String(a[sortConfig.key] || "").toLowerCase();
        const valB = String(b[sortConfig.key] || "").toLowerCase();

        if (valA < valB) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (valA > valB) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableUsers;
  }, [filteredUsers, sortConfig]);

  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const confirmDelete = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (userToDelete) {
      try {
        await dispatch(deleteUser(String(userToDelete.id))).unwrap();
      } catch (err) {
        console.error("Dështoi fshirja e përdoruesit:", err);
        alert(
          `Dështoi fshirja e përdoruesit ${userToDelete.name}: ${
            err.message || "Gabim i panjohur"
          }`
        );
      } finally {
        setShowDeleteModal(false);
        setUserToDelete(null);
      }
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const AddUserForm = () => (
    <div className="add-user-form-container">
      <h3>Add New User</h3>
      <form onSubmit={(e) => e.preventDefault()} className="modern-form">
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input type="text" id="name" placeholder="Enter user's name" />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input type="email" id="email" placeholder="Enter user's email" />
        </div>
        <div className="form-group">
          <label htmlFor="company">Company</label>
          <input type="text" id="company" placeholder="Enter company name" />
        </div>
        <div className="form-actions">
          <button type="submit" className="button-primary-filled">
            Add User
          </button>
          <button
            type="button"
            onClick={() => setShowAddUserForm(false)}
            className="button-secondary-outlined"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  if (usersStatus === "loading")
    return (
      <div className="users-page-wrapper loading-state">
        <div className="loading-spinner"></div>
        <p>Loading users...</p>
      </div>
    );

  if (usersStatus === "failed")
    return (
      <div className="users-page-wrapper error-state">
        <p className="error-message">Error: {usersError}</p>
      </div>
    );

  return (
    <div className="users-page-wrapper"> 
      <header className="page-header">
        <h1>User Management</h1>
        <p className="page-description">
          Manage your user base efficiently with powerful search, sort, and edit
          features.
        </p>
        <button
          onClick={() => setShowAddUserForm(!showAddUserForm)}
          className="button-primary-filled add-user-button"
        >
          {showAddUserForm ? "Hide Form" : "Add New User"}
        </button>
      </header>

      {showAddUserForm && <AddUserForm />}

      <section className="users-section">
        <div className="section-header">
          <h2>Current Users</h2>
          <div className="search-and-sort-controls">
            <div className="search-bar">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <i className="fas fa-search search-icon"></i>{" "}
            </div>
            <div className="sort-controls">
              <button
                onClick={() => requestSort("name")}
                className={`sort-button ${
                  sortConfig.key === "name" ? "active" : ""
                } ${
                  sortConfig.key === "name" &&
                  sortConfig.direction === "ascending"
                    ? "asc"
                    : sortConfig.key === "name" &&
                      sortConfig.direction === "descending"
                    ? "desc"
                    : ""
                }`}
              >
                Name
                {sortConfig.key === "name" && (
                  <i
                    className={`fas fa-sort-${
                      sortConfig.direction === "ascending" ? "up" : "down"
                    }`}
                  ></i>
                )}
              </button>
              <button
                onClick={() => requestSort("email")}
                className={`sort-button ${
                  sortConfig.key === "email" ? "active" : ""
                } ${
                  sortConfig.key === "email" &&
                  sortConfig.direction === "ascending"
                    ? "asc"
                    : sortConfig.key === "email" &&
                      sortConfig.direction === "descending"
                    ? "desc"
                    : ""
                }`}
              >
                Email
                {sortConfig.key === "email" && (
                  <i
                    className={`fas fa-sort-${
                      sortConfig.direction === "ascending" ? "up" : "down"
                    }`}
                  ></i>
                )}
              </button>
            </div>
          </div>
        </div>

        {sortedUsers.length === 0 && users.length > 0 && searchTerm !== "" ? (
          <p className="no-results">
            No users found matching your search criteria.
          </p>
        ) : sortedUsers.length === 0 && users.length === 0 ? (
          <p className="no-users-message">
            No users available. Click "Add New User" to get started!
          </p>
        ) : (
          <div className="user-cards-grid">
            {sortedUsers.map((user) => (
              <div key={user.id} className="user-card-item">
                <div className="card-avatar">
                  <i className="fas fa-user-circle"></i>
                </div>
                <div className="card-content">
                  <h3>{user.name}</h3>
                  <p className="user-email">{user.email}</p>
                  <p className="user-company">
                    Company: <span>{user.company?.name || "N/A"}</span>
                  </p>
                </div>
                <div className="card-actions">
                  <Link to={`/user/${user.id}`} className="button-icon view">
                    <i className="fas fa-eye"></i>
                    <span className="tooltip">View Details</span>
                  </Link>
                  <Link
                    to={`/edit-user/${user.id}`}
                    className="button-icon edit"
                  >
                    <i className="fas fa-edit"></i>
                    <span className="tooltip">Edit User</span>
                  </Link>
                  <button
                    onClick={() => confirmDelete(user)}
                    className="button-icon delete"
                  >
                    <i className="fas fa-trash-alt"></i>
                    <span className="tooltip">Delete User</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmationModal
  show={showDeleteModal}
  title="Confirm Deletion"
  message={`Are you sure you want to delete user "${userToDelete?.name}"? This action cannot be undone.`}
  icon="trash-alt" 
  confirmButtonColor="danger" 
  isLoading={usersStatus === 'loading'} 
  onConfirm={handleConfirmDelete}
  onCancel={handleCancelDelete}
  confirmText="Delete User"
  cancelText="Cancel"
/>
    </div>
  );
};

export default UsersPage;
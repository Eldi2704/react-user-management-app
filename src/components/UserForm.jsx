import React, { useState } from 'react';
import styled from 'styled-components';
import { FaUserPlus } from 'react-icons/fa';

const FormContainer = styled.div`
  max-width: 600px;
  margin: var(--spacing-lg) auto;
  padding: var(--spacing-lg);
  background-color: var(--text-light);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  flex-grow: 1; /* Allows it to take available space */
`;

const FormHeader = styled.h2`
  color: var(--primary-color);
  text-align: center;
  margin-bottom: var(--spacing-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);

  svg {
    font-size: 1.8rem;
  }
`;

const FormGroup = styled.div`
  margin-bottom: var(--spacing-md);
`;

const Label = styled.label`
  display: block;
  margin-bottom: var(--spacing-sm);
  font-weight: 600;
  color: #555;
`;

const ErrorText = styled.p`
  color: #d32f2f; /* Red */
  font-size: 0.85rem;
  margin-top: 5px;
`;

const SubmitButton = styled.button`
  width: 100%;
  padding: 12px;
  font-size: 1.1rem;
`;

const UserForm = ({ onAddUser }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    companyName: '', // Assuming we'll just take company name for simplicity
    phone: '',
    website: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required!';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required!';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email address!';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    const newUser = {
      id: Date.now(), // Generate a unique local ID
      name: formData.name,
      email: formData.email,
      company: {
        name: formData.companyName || 'N/A',
      },
      phone: formData.phone || 'N/A',
      website: formData.website || 'N/A',
      address: {
        street: 'N/A', suite: 'N/A', city: 'N/A', zipcode: 'N/A'
      }
    };

    onAddUser(newUser);

    setFormData({ // Reset form
      name: '',
      email: '',
      companyName: '',
      phone: '',
      website: '',
    });
    setErrors({});
    setIsSubmitting(false);
    alert("User added successfully!");
  };

  return (
    <FormContainer>
      <FormHeader>
        <FaUserPlus /> Add New User
      </FormHeader>
      <form onSubmit={handleSubmit}>
        <FormGroup>
          <Label htmlFor="name">Name</Label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Full Name"
          />
          {errors.name && <ErrorText>{errors.name}</ErrorText>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="email">Email</Label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="example@email.com"
          />
          {errors.email && <ErrorText>{errors.email}</ErrorText>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="companyName">Company Name (Optional)</Label>
          <input
            type="text"
            id="companyName"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            placeholder="Company Name"
          />
        </FormGroup>

        <FormGroup>
          <Label htmlFor="phone">Phone (Optional)</Label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="04x xxx xxx"
          />
        </FormGroup>

        <FormGroup>
          <Label htmlFor="website">Website (Optional)</Label>
          <input
            type="url"
            id="website"
            name="website"
            value={formData.website}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </FormGroup>

        <SubmitButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add User'}
        </SubmitButton>
      </form>
    </FormContainer>
  );
};

export default UserForm;

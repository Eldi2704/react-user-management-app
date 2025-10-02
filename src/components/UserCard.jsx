import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaBuilding } from 'react-icons/fa';

const CardContainer = styled(Link)`
  background-color: var(--text-light);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease-in-out;
  color: var(--text-dark); /* Ensure text color is readable */

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 6px 10px rgba(0, 0, 0, 0.15);
  }
`;

const UserName = styled.h3`
  color: var(--primary-color);
  margin-bottom: var(--spacing-sm);
  font-size: 1.4rem;
`;

const UserDetail = styled.p`
  display: flex;
  align-items: center;
  margin-bottom: 5px;
  font-size: 0.95rem;

  svg {
    margin-right: var(--spacing-sm);
    color: #777;
  }
`;

const UserCard = ({ user }) => {
  return (
    <CardContainer to={`/user/${user.id}`}>
      <UserName>{user.name}</UserName>
      <UserDetail>
        <FaEnvelope /> {user.email}
      </UserDetail>
      {user.company && (
        <UserDetail>
          <FaBuilding /> {user.company.name}
        </UserDetail>
      )}
    </CardContainer>
  );
};

export default UserCard;
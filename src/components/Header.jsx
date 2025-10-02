import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FaUserFriends } from 'react-icons/fa';


const HeaderContainer = styled.header`
  background: linear-gradient(90deg, #1f2937, #111827);
  color: #f9fafb;
  padding: 1rem 2rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Montserrat', sans-serif;
  position: sticky;
  top: 0;
  z-index: 100;
`;

const AppTitle = styled(Link)`
  color: #f9fafb;
  font-size: 1.8rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  text-decoration: none;
  letter-spacing: 0.5px;
  transition: color 0.3s ease;

  &:hover {
    color: #3b82f6; /* Smooth hover color */
  }

  svg {
    margin-right: 0.75rem;
    font-size: 2rem;
    color: #3b82f6; /* Accent color for icon */
  }
`;

const Nav = styled.nav`
  a {
    color: #f9fafb;
    margin-left: 2rem;
    font-weight: 500;
    text-decoration: none;
    font-size: 1rem;
    position: relative;
    transition: color 0.3s ease;

    &:hover {
      color: #3b82f6;
    }

    /* Underline hover animation */
    &::after {
      content: '';
      position: absolute;
      width: 0;
      height: 2px;
      left: 0;
      bottom: -4px;
      background: #3b82f6;
      transition: width 0.3s ease;
    }

    &:hover::after {
      width: 100%;
    }
  }
`;

const Header = () => {
  return (
    <HeaderContainer>
      <AppTitle to="/">
        <FaUserFriends /> User Management
      </AppTitle>
      <Nav>
        <Link to="/">User List</Link>
        <Link to="/add">Add User</Link>
      </Nav>
    </HeaderContainer>
  );
};

export default Header;

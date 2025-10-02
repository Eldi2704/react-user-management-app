import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchUsers } from './store/userSlice';

import Navbar from './components/Navbar';
import UserList from './pages/UserList';
import NotFound from './pages/NotFound';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<UserList />} />  
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
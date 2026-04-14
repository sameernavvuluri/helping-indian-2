import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BrowseRequests from './pages/BrowseRequests';
import PostRequest from './pages/PostRequest';
import { CallProvider } from './context/CallContext';
import CallOverlay from './components/CallOverlay';

function App() {
  return (
    <CallProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-gray-50">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/browse" element={<BrowseRequests />} />
              <Route path="/post-request" element={<PostRequest />} />
            </Routes>
          </main>
          <CallOverlay />
        </div>
      </Router>
    </CallProvider>
  );
}

export default App;

import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import useAuthStore from './stores/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Otp from './pages/Otp';
import PartnerDashboard from './pages/PartnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const { initializeAuth, isAuthenticated, role, loading, pendingOtp } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      initializeAuth();
      setIsInitialized(true);
    };
    init();
  }, [initializeAuth]);

  // Show loading only while initializing
  if (!isInitialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? (
                role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/partner" replace />
              ) : pendingOtp ? (
                <Navigate to="/otp" replace />
              ) : (
                <Login />
              )
            } 
          />
          <Route 
            path="/register" 
            element={
              isAuthenticated ? (
                role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/partner" replace />
              ) : (
                <Register />
              )
            }
          />
          <Route 
            path="/otp" 
            element={
              isAuthenticated ? (
                role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/partner" replace />
              ) : (
                <Otp />
              )
            }
          />
          <Route 
            path="/partner" 
            element={
              <ProtectedRoute requiredRole="partner">
                <PartnerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/" 
            element={
              isAuthenticated ? (
                role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/partner" replace />
              ) : pendingOtp ? (
                <Navigate to="/otp" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </div>
    </Router>
  );
}

export default App;
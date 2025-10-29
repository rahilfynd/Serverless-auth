import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuthStore from '../stores/authStore';
import BolticLogo from '../assets/Boltic_Dark.svg';

const Otp = () => {
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();
  const { verifyOtp, pendingOtp, isAuthenticated, role } = useAuthStore();

  const handleChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 5);
    setOtp(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 5) {
      toast.error('OTP must be 5 digits');
      return;
    }
    const result = await verifyOtp(otp);
    if (result.success) {
      const nextRole = result?.data?.role;
      toast.success('Logged in successfully');
      navigate(nextRole === 'admin' ? '/admin' : '/partner', { replace: true });
    } else {
      toast.error(result.message || 'Invalid OTP');
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate(role === 'admin' ? '/admin' : '/partner', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center mb-1">
              <img src={BolticLogo} alt="Boltic Logo" className="w-28 h-28" />
          </div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">Enter OTP</h2>
          <p className="mt-2 text-sm text-gray-600">We sent a 5-digit code to your email</p>
        </div>
        {!pendingOtp && (
          <div className="p-3 bg-yellow-50 text-yellow-800 rounded">Start from login to request OTP.</div>
        )}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={otp}
            onChange={handleChange}
            className="appearance-none relative block w-full px-3 py-2 border border-gray-300 text-center tracking-widest text-lg rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="_ _ _ _ _"
            maxLength={5}
          />
          <button
            type="submit"
            disabled={otp.length !== 5}
            className="w-full py-2 px-4 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Verify OTP
          </button>
        </form>
        <button
          type="button"
          onClick={() => navigate('/login', { replace: true })}
          className="w-full py-2 px-4 text-sm font-medium text-orange-600 bg-white border border-orange-300 hover:bg-orange-50 rounded"
        >
          Back to Login
        </button>
      </div>
    </div>
  );
};

export default Otp;



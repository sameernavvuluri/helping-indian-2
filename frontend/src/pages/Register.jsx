import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    name: '', email: '', phone: '', password: '', role: 'SEEKER', location: '' 
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] p-4 bg-gray-50 relative overflow-hidden py-10 page-transition">
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-lg border border-gray-100 relative z-10"
      >
        <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-6">{t('Register')}</h2>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm font-medium">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <button 
              type="button"
              onClick={() => setFormData({...formData, role: 'SEEKER'})}
              className={`py-3 rounded-lg font-bold border-2 transition-all ${formData.role === 'SEEKER' ? 'border-[#FF9933] bg-orange-50 text-[#FF9933]' : 'border-gray-200 text-gray-500'}`}
            >
              {t('I Need Help')}
            </button>
            <button 
              type="button"
              onClick={() => setFormData({...formData, role: 'HELPER'})}
              className={`py-3 rounded-lg font-bold border-2 transition-all ${formData.role === 'HELPER' ? 'border-[#138808] bg-green-50 text-[#138808]' : 'border-gray-200 text-gray-500'}`}
            >
              {t('I Want to Help')}
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('Full Name')}</label>
            <input type="text" name="name" required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#FF9933] outline-none" onChange={handleChange} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('Email')}</label>
              <input type="email" name="email" required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#FF9933] outline-none" onChange={handleChange} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('Phone')}</label>
              <input type="tel" name="phone" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#FF9933] outline-none" onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('Location')}</label>
            <input type="text" name="location" required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#FF9933] outline-none" onChange={handleChange} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('Password')}</label>
            <input type="password" name="password" required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#FF9933] outline-none" onChange={handleChange} />
          </div>

          <button type="submit" className="w-full bg-[#FF9933] text-white py-3.5 rounded-lg font-bold text-lg hover:bg-orange-600 transition-colors shadow-md mt-6">
            {t('Create Account')}
          </button>
        </form>
        <p className="text-center text-sm text-gray-600 mt-6">
          {t('Already have an account? Login here')}
        </p>
      </motion.div>
    </div>
  );
};

export default Register;

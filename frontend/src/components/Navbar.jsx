import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Globe } from 'lucide-react';

const Navbar = () => {
  const { t, i18n } = useTranslation();

  const changeLanguage = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <nav className="bg-white shadow border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-extrabold text-[#FF9933]">Helping Indian</Link>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center text-gray-700 bg-gray-100 px-3 py-1.5 rounded-md">
              <Globe className="w-4 h-4 mr-2 text-gray-500" />
              <select onChange={changeLanguage} value={i18n.language} className="bg-transparent border-none text-sm font-medium outline-none cursor-pointer pr-1">
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="te">తెలుగు</option>
              </select>
            </div>
            <Link to="/login" className="text-gray-700 font-semibold hover:text-[#138808] transition-colors">{t('Login')}</Link>
            <Link to="/register" className="bg-[#FF9933] text-white px-5 py-2 rounded-full font-semibold hover:bg-orange-500 transition-all shadow-md hover:shadow-lg">{t('Register')}</Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

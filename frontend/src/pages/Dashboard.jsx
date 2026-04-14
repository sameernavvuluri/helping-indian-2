import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ChatSidebar from '../components/ChatSidebar';

const Dashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [myRequests, setMyRequests] = useState([]);
  const [chat, setChat] = useState({ open: false, requestId: null, title: '' });

  useEffect(() => {
    const loggedInUser = localStorage.getItem('user');
    if (!loggedInUser) {
      navigate('/login');
    } else {
      const parsedUser = JSON.parse(loggedInUser);
      setUser(parsedUser);
      
      if (parsedUser.role === 'SEEKER') {
        fetchMyRequests();
      }
    }
  }, [navigate]);

  const fetchMyRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/requests/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyRequests(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-transition">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{t('Welcome')}, {user.name}</h1>
        <button onClick={handleLogout} className="text-red-500 hover:text-red-700 font-medium bg-red-50 px-4 py-2 rounded-md">{t('Logout')}</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">{t('Profile')}</h2>
          <p className="text-gray-600">{t('Role')}: <span className="font-bold text-[#FF9933]">{t(user.role)}</span></p>
          <p className="text-gray-600">{t('Language')}: {user.language}</p>
        </div>
        
        {user.role === 'SEEKER' ? (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 col-span-1 md:col-span-2 flex flex-col justify-center items-start">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">{t('Need assistance?')}</h2>
            <p className="text-gray-600 mb-4">{t('Post a new request to get help from our community of volunteers.')}</p>
            <button 
              onClick={() => navigate('/post-request')}
              className="bg-[#138808] text-white px-6 py-2 rounded-md font-bold hover:bg-green-700 transition shadow-sm hover:shadow-md"
            >
              + {t('Create New Request')}
            </button>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 col-span-1 md:col-span-2 flex flex-col justify-center items-start">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">{t('Find People to Help')}</h2>
            <p className="text-gray-600 mb-4">{t('Browse through active requests and make a difference today.')}</p>
            <button 
              onClick={() => navigate('/browse')}
              className="bg-[#FF9933] text-white px-6 py-2 rounded-md font-bold hover:bg-orange-600 transition shadow-sm hover:shadow-md"
            >
              {t('Browse Active Requests')}
            </button>
          </div>
        )}
      </div>

      {user.role === 'SEEKER' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">{t('Your Help Requests')} ({myRequests.length})</h2>
          </div>
          <div className="p-0">
            {myRequests.length === 0 ? (
              <div className="p-8 text-center text-gray-500">{t('You haven\'t posted any requests yet.')}</div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {myRequests.map(req => (
                  <li key={req.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-900">{req.title}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${req.status === 'OPEN' ? 'bg-orange-50 text-orange-700 border-orange-100' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                        {t('Status')}: {req.status === 'OPEN' ? t('ACTIVE') : t(req.status)}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">{req.description}</p>
                    <div className="flex justify-between items-center">
                      <div className="flex gap-4 text-xs font-semibold text-gray-500">
                        <span className="bg-gray-100 px-2 py-1 rounded text-[#138808]">{t(req.category)}</span>
                        <span className="bg-gray-100 px-2 py-1 rounded">{t('Urgency')}: {t(req.urgency)}</span>
                        <span className="bg-gray-100 px-2 py-1 rounded">{t('Posted')}: {new Date(req.createdAt).toLocaleDateString()}</span>
                      </div>
                      <button
                        onClick={() => setChat({ open: true, requestId: req.id, title: req.title })}
                        className="text-sm font-bold text-[#FF9933] hover:text-orange-600 transition-colors bg-orange-50 hover:bg-orange-100 px-4 py-1.5 rounded-lg border border-orange-200 active:scale-95 transition-all"
                      >
                        {t('View Chat')}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
      <ChatSidebar
        isOpen={chat.open}
        onClose={() => setChat(c => ({ ...c, open: false }))}
        requestId={chat.requestId}
        requestTitle={chat.title}
      />
    </div>
  );
};

export default Dashboard;

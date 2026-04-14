import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const PostRequest = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '', description: '', category: 'Medical', urgency: 'MEDIUM'
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/requests', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.details || err.response?.data?.error || 'Failed to post request');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 page-transition">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-bl-full z-0"></div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 relative z-10">{t('Create a Help Request')}</h1>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('Title')}</label>
            <input type="text" name="title" required className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#138808] outline-none" onChange={handleChange} placeholder={t('What do you need help with?')} />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('Description')}</label>
            <textarea name="description" required rows="5" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#138808] outline-none" onChange={handleChange} placeholder={t('Provide details about your situation...')}></textarea>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('Category')}</label>
              <select name="category" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#138808] outline-none" onChange={handleChange}>
                <option value="Medical">{t('Medical')}</option>
                <option value="Financial">{t('Financial')}</option>
                <option value="Education">{t('Education')}</option>
                <option value="Food & Shelter">{t('Food & Shelter')}</option>
                <option value="Legal">{t('Legal')}</option>
                <option value="Other">{t('Other')}</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('Urgency')}</label>
              <select name="urgency" defaultValue="MEDIUM" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#138808] outline-none" onChange={handleChange}>
                <option value="LOW">{t('LOW')}</option>
                <option value="MEDIUM">{t('MEDIUM')}</option>
                <option value="URGENT">{t('URGENT')}</option>
              </select>
            </div>
          </div>
          
          <button type="submit" className="w-full bg-[#138808] text-white py-3.5 rounded-lg font-bold text-lg hover:bg-green-700 transition">
            {t('Post Request')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostRequest;

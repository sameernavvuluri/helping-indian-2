import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { MessageSquare } from 'lucide-react';
import ChatSidebar from '../components/ChatSidebar';

const BrowseRequests = () => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [chat, setChat] = useState({ open: false, requestId: null, title: '', seekerName: '' });
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/requests');
        setRequests(res.data);
      } catch (error) {
        console.error('Failed to fetch requests', error);
      }
    };
    fetchRequests();
  }, []);

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'URGENT': return 'bg-red-100 text-red-800 border-red-200';
      case 'MEDIUM': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const openChat = (request) => {
    setChat({
      open: true,
      requestId: request.id,
      title: request.title,
      seekerName: request.seeker?.name || 'Seeker'
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-transition">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{t('Active Help Requests')}</h1>
      <p className="text-gray-500 mb-8">{t('Browse requests and reach out to someone in need.')}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.map((request) => (
          <div key={request.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col">
            <div className="p-6 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getUrgencyColor(request.urgency)}`}>
                  {t(request.urgency)}
                </span>
                <span className="text-xs font-semibold text-[#138808] bg-green-50 px-2 py-1 rounded border border-green-100">
                  {t(request.category)}
                </span>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{request.title}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed flex-1">{request.description}</p>

              <div className="flex items-center text-sm text-gray-500 mb-5 bg-gray-50 px-3 py-2 rounded-lg">
                <span className="font-semibold text-gray-700 mr-2">{request.seeker?.name}</span>
                {request.seeker?.location && (
                  <><span className="text-gray-400">•</span>
                  <span className="ml-2">{request.seeker?.location}</span></>
                )}
              </div>

              {/* Only Helpers see the Message button; Seekers see their own posts */}
              {user.role === 'HELPER' ? (
                <button
                  onClick={() => openChat(request)}
                  className="w-full flex items-center justify-center gap-2 bg-[#FF9933] text-white py-2.5 rounded-xl font-bold hover:bg-orange-600 active:scale-95 transition-all shadow-sm hover:shadow-md"
                >
                  <MessageSquare className="w-4 h-4" />
                  {t('Message Seeker')}
                </button>
              ) : (
                <div className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-400 py-2.5 rounded-xl font-semibold text-sm cursor-default">
                  {t('Posted by you or another seeker')}
                </div>
              )}
            </div>
          </div>
        ))}

        {requests.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-gray-100 border-dashed">
            <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-lg font-medium">{t('No active requests at the moment.')}</p>
            <p className="text-gray-400 text-sm mt-1">{t('Check back soon!')}</p>
          </div>
        )}
      </div>

      <ChatSidebar
        isOpen={chat.open}
        onClose={() => setChat(c => ({ ...c, open: false }))}
        requestId={chat.requestId}
        requestTitle={chat.title}
        seekerName={chat.seekerName}
      />
    </div>
  );
};

export default BrowseRequests;

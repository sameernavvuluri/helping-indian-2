import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { X, Send, MessageSquare, Loader2, ChevronLeft, User, Phone, Video } from 'lucide-react';
import { useCall } from '../context/CallContext';

const ChatSidebar = ({ isOpen, onClose, requestId, requestTitle, seekerName }) => {
  const { t } = useTranslation();
  const { initiateCall } = useCall();
  const [view, setView] = useState('chat'); // 'list' | 'chat'
  const [chatList, setChatList] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [otherName, setOtherName] = useState('');
  const [targetUserId, setTargetUserId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const socketRef = useRef(null);
  const chatIdRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!isOpen || !requestId) return;

    // Reset on open
    setMessages([]);
    setInput('');
    setChatList([]);
    chatIdRef.current = null;
    setTargetUserId(null);
    setLoading(true);

    if (user.role === 'HELPER') {
      // Helper: create/resume chat directly
      setView('chat');
      initHelperChat();
    } else {
      // Seeker: fetch list of helpers who reached out
      setView('list');
      fetchChatList();
    }

    return () => {
      socketRef.current?.disconnect();
    };
  }, [isOpen, requestId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen && !loading && view === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, loading, view]);

  const connectSocket = (chatId) => {
    if (socketRef.current) socketRef.current.disconnect();
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('join_room', chatId);
    socketRef.current.on('receive_message', (msg) => {
      setMessages(prev => {
        // If we have a temp message with same content and it's from me, we replace it or ignore
        // Safer: Just check if ID already exists
        if (prev.find(m => m.id === msg.id)) return prev;
        
        // Find if there's a temp message from us and remove it
        const filtered = prev.filter(m => !m.id.toString().startsWith('temp-') || m.content !== msg.content);
        return [...filtered, msg];
      });
    });
  };

  const initHelperChat = async () => {
    try {
      const res = await axios.post(
        `http://localhost:5000/api/chats/${requestId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const chat = res.data;
      chatIdRef.current = chat.id;
      setMessages(chat.messages || []);
      const seekerId = chat.seeker?.id || chat.seekerId;
      setTargetUserId(seekerId);
      setOtherName(chat.seeker?.name || seekerName || 'Seeker');
      connectSocket(chat.id);
    } catch (err) {
      console.error('Helper chat init error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchChatList = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/chats/request/${requestId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChatList(res.data);
    } catch (err) {
      console.error('Fetch chat list error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openSeekerChat = (chat) => {
    chatIdRef.current = chat.id;
    setMessages(chat.messages || []);
    setTargetUserId(chat.helper?.id || chat.helperId);
    setOtherName(chat.helper?.name || 'Helper');
    setView('chat');
    connectSocket(chat.id);
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || !chatIdRef.current) return;

    const tempMsg = {
      id: `temp-${Date.now()}`,
      senderId: user.id,
      content: trimmed,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempMsg]);
    setInput('');

    socketRef.current?.emit('send_message', {
      chatId: chatIdRef.current,
      senderId: user.id,
      content: trimmed
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleClose = () => {
    socketRef.current?.disconnect();
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={handleClose}
      />

      {/* Sidebar */}
      <div className={`fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>

        {/* Header */}
        <div className="bg-gradient-to-r from-[#FF9933] to-orange-500 text-white px-5 py-4 flex items-center gap-3">
          {view === 'chat' && user.role === 'SEEKER' && (
            <button onClick={() => { setView('list'); fetchChatList(); }} className="bg-white/20 hover:bg-white/30 p-1.5 rounded-full transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <div className="bg-white/20 p-2 rounded-full">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-base truncate">{requestTitle || t('Help Request')}</p>
            <p className="text-orange-100 text-xs">
              {view === 'list' ? t('Helpers who reached out') : `${t('Chat with')} ${otherName}`}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {view === 'chat' && targetUserId && (
              <>
                <button 
                  onClick={() => initiateCall(targetUserId, 'voice')} 
                  className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors"
                  title={t('Voice Call')}
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => initiateCall(targetUserId, 'video')}
                  className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors"
                  title={t('Video Call')}
                >
                  <Video className="w-4 h-4" />
                </button>
              </>
            )}
            <button onClick={handleClose} className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors ml-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400 bg-gray-50">
            <Loader2 className="w-8 h-8 animate-spin text-[#FF9933]" />
            <p className="text-sm">{t('Loading')}...</p>
          </div>
        )}

        {/* Seeker: Chat List View */}
        {!loading && view === 'list' && (
          <div className="flex-1 overflow-y-auto bg-gray-50">
            {chatList.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 p-8 text-center">
                <div className="bg-orange-50 p-5 rounded-full">
                  <MessageSquare className="w-10 h-10 text-[#FF9933]" />
                </div>
                <p className="font-semibold text-gray-700 text-lg">{t('No messages yet')}</p>
                <p className="text-sm text-gray-400 max-w-xs">{t('No helpers have reached out on this request yet. Keep waiting — help is on the way! 🙏')}</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {chatList.map(chat => {
                  const lastMsg = chat.messages?.[chat.messages.length - 1];
                  return (
                    <li
                      key={chat.id}
                      onClick={() => openSeekerChat(chat)}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-white cursor-pointer transition-colors"
                    >
                      <div className="bg-gradient-to-br from-orange-100 to-orange-200 p-3 rounded-full">
                        <User className="w-5 h-5 text-[#FF9933]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900">{chat.helper?.name || t('Helper')}</p>
                        <p className="text-sm text-gray-500 truncate">
                          {lastMsg ? lastMsg.content : t('No messages yet')}
                        </p>
                      </div>
                      {lastMsg && (
                        <span className="text-xs text-gray-400 shrink-0">{formatTime(lastMsg.createdAt)}</span>
                      )}
                      <ChevronLeft className="w-4 h-4 text-gray-300 rotate-180 shrink-0" />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Chat View (both Helper and Seeker after selecting) */}
        {!loading && view === 'chat' && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400">
                  <div className="bg-orange-50 p-5 rounded-full">
                    <MessageSquare className="w-10 h-10 text-[#FF9933]" />
                  </div>
                  <p className="font-semibold text-gray-600">{t('Start the conversation!')}</p>
                  <p className="text-sm text-center text-gray-400 max-w-xs">{t('Be kind and respectful')} 🙏</p>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMe = msg.senderId === user.id;
                  return (
                    <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl shadow-sm ${isMe ? 'bg-[#FF9933] text-white rounded-br-sm' : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'}`}>
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <p className={`text-[10px] mt-1 ${isMe ? 'text-orange-100 text-right' : 'text-gray-400'}`}>
                          {msg.createdAt ? formatTime(msg.createdAt) : 'now'}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="bg-white border-t border-gray-100 p-4">
              <div className="flex items-end gap-3">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`${t('Type your message')}...`}
                  rows={2}
                  className="flex-1 resize-none bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF9933]/40 focus:border-[#FF9933] transition-all"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="bg-[#FF9933] hover:bg-orange-600 disabled:bg-gray-200 disabled:text-gray-400 text-white p-3 rounded-xl transition-all shadow-sm hover:shadow-md active:scale-95 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">{t('Enter to send • Shift+Enter for new line')}</p>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default ChatSidebar;

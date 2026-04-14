import { Phone, PhoneOff, Video, VideoOff, Mic, MicOff, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCall } from '../context/CallContext';

const CallOverlay = () => {
  const { t } = useTranslation();
  const { 
    isCalling, 
    incomingCall, 
    callActive, 
    respondToCall, 
    endCall, 
    myStream, 
    remoteStream, 
    callType 
  } = useCall();

  const myVideoRef = useRef();
  const remoteVideoRef = useRef();

  useEffect(() => {
    if (myStream && myVideoRef.current) {
      myVideoRef.current.srcObject = myStream;
    }
  }, [myStream]);

  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  if (!isCalling && !incomingCall && !callActive) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-xl"
        />

        {/* Incoming Call Notification */}
        {incomingCall && !callActive && (
          <motion.div 
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            className="relative bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center"
          >
            <div className="w-24 h-24 bg-[#FF9933]/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-12 h-12 text-[#FF9933]" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{incomingCall.fromName}</h2>
            <p className="text-gray-500 mb-8">{t('Incoming Call')} ({incomingCall.type})...</p>
            
            <div className="flex justify-center gap-6">
              <button 
                onClick={() => respondToCall(false)}
                className="bg-red-500 hover:bg-red-600 text-white p-5 rounded-full shadow-lg hover:shadow-red-500/30 transition-all active:scale-95"
                title={t('Reject')}
              >
                <PhoneOff className="w-8 h-8" />
              </button>
              <button 
                onClick={() => respondToCall(true)}
                className="bg-[#138808] hover:bg-green-600 text-white p-5 rounded-full shadow-lg hover:shadow-green-500/30 transition-all animate-bounce active:scale-95"
                title={t('Accept')}
              >
                <Phone className="w-8 h-8" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Outgoing/Active Call Interface */}
        {(isCalling || callActive) && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-5xl aspect-video bg-gray-900 rounded-[32px] overflow-hidden shadow-2xl border border-white/10"
          >
            {/* Remote Video (Main) */}
            <div className="absolute inset-0 flex items-center justify-center">
              {callType === 'video' ? (
                remoteStream ? (
                  <video autoPlay playsInline ref={remoteVideoRef} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center animate-pulse">
                      <User className="w-16 h-16 text-white/20" />
                    </div>
                    <p className="text-white/40 text-lg font-medium">{isCalling ? t('Calling') : t('Connecting')}...</p>
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center gap-6">
                  <div className="w-40 h-40 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                    <motion.div 
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <User className="w-20 h-20 text-[#FF9933]" />
                    </motion.div>
                  </div>
                  <p className="text-white text-2xl font-bold tracking-tight">{t('Audio Call')}</p>
                  <p className="text-white/40">{isCalling ? t('Dialing') : t('Live')}</p>
                </div>
              )}
            </div>

            {/* My Video (Picture-in-Picture) */}
            {callType === 'video' && myStream && (
              <motion.div 
                drag
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                className="absolute top-8 right-8 w-48 aspect-video bg-black rounded-2xl overflow-hidden border-2 border-white/20 shadow-xl cursor-move z-10"
              >
                <video autoPlay playsInline muted ref={myVideoRef} className="w-full h-full object-cover" />
              </motion.div>
            )}

            {/* Controls */}
            <div className="absolute bottom-12 left-0 right-0 flex justify-center items-center gap-6">
              <button className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-4 rounded-2xl transition-all active:scale-95 border border-white/10">
                <Mic className="w-6 h-6" />
              </button>
              <button 
                onClick={endCall}
                className="bg-red-500 hover:bg-red-600 text-white px-10 py-4 rounded-2xl shadow-xl shadow-red-500/20 font-bold flex items-center gap-3 transition-all active:scale-95 hover:scale-105"
              >
                <PhoneOff className="w-6 h-6" />
                {t('End Call')}
              </button>
              {callType === 'video' && (
                <button className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-4 rounded-2xl transition-all active:scale-95 border border-white/10">
                  <Video className="w-6 h-6" />
                </button>
              )}
            </div>
            
            {/* Header / Info Overlay */}
            <div className="absolute top-8 left-8">
              <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-white/80 text-sm font-semibold uppercase tracking-wider">{t('Secure Call')}</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </AnimatePresence>
  );
};

export default CallOverlay;

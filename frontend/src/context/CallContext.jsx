import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import Peer from 'peerjs';

const CallContext = createContext();

export const useCall = () => useContext(CallContext);

export const CallProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [peer, setPeer] = useState(null);
  const [myStream, setMyStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isCalling, setIsCalling] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);
  const [callActive, setCallActive] = useState(false);
  const [callType, setCallType] = useState('video'); // 'video' | 'voice'
  
  const peerRef = useRef(null);
  const callRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!user) return;

    // 1. Initialize Socket.io
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);
    newSocket.emit('register_user', user.id);

    // 2. Initialize PeerJS
    const newPeer = new Peer(user.id);
    setPeer(newPeer);
    peerRef.current = newPeer;

    // Handle incoming PeerJS calls
    newPeer.on('call', (call) => {
      // Note: In this implementation, we handle signaling via Socket.io first
      // to show the "Incoming Call" UI. The actual PeerJS call happens 
      // after the user clicks "Accept".
    });

    // Handle Socket.io signaling
    newSocket.on('incoming_call', ({ from, fromName, type }) => {
      setIncomingCall({ from, fromName, type });
    });

    newSocket.on('call_answered', ({ accepted, peerId }) => {
      if (accepted) {
        startPeerCall(peerId);
      } else {
        resetCall();
        alert('Call rejected');
      }
    });

    return () => {
      newSocket.disconnect();
      newPeer.destroy();
    };
  }, []);

  const initiateCall = async (targetId, type = 'video') => {
    setCallType(type);
    setIsCalling(true);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: type === 'video',
        audio: true
      });
      setMyStream(stream);

      socket.emit('initiate_call', {
        to: targetId,
        callerId: user.id,
        callerName: user.name,
        type
      });
    } catch (err) {
      console.error('Media error:', err);
      alert('Could not access camera/microphone');
      setIsCalling(false);
    }
  };

  const respondToCall = async (accepted) => {
    if (!accepted) {
      socket.emit('call_response', { to: incomingCall.from, accepted: false });
      setIncomingCall(null);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: incomingCall.type === 'video',
        audio: true
      });
      setMyStream(stream);
      setCallType(incomingCall.type);
      setCallActive(true);

      socket.emit('call_response', { 
        to: incomingCall.from, 
        accepted: true, 
        peerId: user.id 
      });

      // PeerJS logic: Wait for the caller to initiate the PeerJS call
      peerRef.current.on('call', (call) => {
        callRef.current = call;
        call.answer(stream);
        call.on('stream', (userRemoteStream) => {
          setRemoteStream(userRemoteStream);
        });
      });
      
      setIncomingCall(null);
    } catch (err) {
      console.error('Media error:', err);
      alert('Could not access camera/microphone');
      respondToCall(false);
    }
  };

  const startPeerCall = (targetPeerId) => {
    const call = peerRef.current.call(targetPeerId, myStream);
    callRef.current = call;
    setCallActive(true);
    setIsCalling(false);

    call.on('stream', (userRemoteStream) => {
      setRemoteStream(userRemoteStream);
    });
  };

  const endCall = () => {
    callRef.current?.close();
    myStream?.getTracks().forEach(track => track.stop());
    resetCall();
  };

  const resetCall = () => {
    setMyStream(null);
    setRemoteStream(null);
    setIsCalling(false);
    setIncomingCall(null);
    setCallActive(false);
    callRef.current = null;
  };

  return (
    <CallContext.Provider value={{
      initiateCall,
      respondToCall,
      endCall,
      isCalling,
      incomingCall,
      callActive,
      myStream,
      remoteStream,
      callType
    }}>
      {children}
    </CallContext.Provider>
  );
};

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  // Use a counter to force re-renders when socket changes
  const [socketReady, setSocketReady] = useState(false);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
        setOnlineUsers([]);
        setSocketReady(false);
      }
      return;
    }

    // Determine server URL: in dev vite proxies '/', in prod use window.location.origin
    const serverUrl = import.meta.env.VITE_SERVER_URL || window.location.origin;

    const socket = io(serverUrl, {
      transports: ['websocket', 'polling'], // fallback to polling if websocket fails
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      timeout: 20000,
    });

    socketRef.current = socket;
    setSocketReady(true);

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('user:online', user._id);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
      setIsConnected(false);
    });

    socket.on('users:online', (users) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setOnlineUsers([]);
      setSocketReady(false);
    };
  }, [user]);

  const isUserOnline = useCallback((userId) => onlineUsers.includes(userId), [onlineUsers]);

  // Provide socket ref getter so consumers always get current socket
  const getSocket = useCallback(() => socketRef.current, []);

  return (
    <SocketContext.Provider value={{
      socket: socketRef.current,
      getSocket,
      onlineUsers,
      isConnected,
      isUserOnline,
      socketReady,
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
};

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../utils/api';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const { getSocket, socketReady } = useSocket();
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [typingUsers, setTypingUsers] = useState({});
  const [loadingMessages, setLoadingMessages] = useState(false);
  // Keep selectedUser in a ref so socket handlers always have fresh value
  const selectedUserRef = useRef(null);

  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  const getChatId = useCallback((userId1, userId2) => [userId1, userId2].sort().join('_'), []);

  // Fetch users list
  const fetchUsers = useCallback(async (search = '') => {
    if (!user) return;
    try {
      const res = await api.get(`/users?search=${encodeURIComponent(search)}`);
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users', err);
    }
  }, [user]);

  // Fetch unread counts
  const fetchUnreadCounts = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get('/messages/unread');
      setUnreadCounts(res.data);
    } catch (err) {
      console.error('Failed to fetch unread counts', err);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchUsers();
      fetchUnreadCounts();
    } else {
      setUsers([]);
      setUnreadCounts({});
      setSelectedUser(null);
      setMessages([]);
    }
  }, [user, fetchUsers, fetchUnreadCounts]);

  // Socket events - re-register whenever socketReady changes
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !user) return;

    const handleReceiveMessage = (message) => {
      const currentSelected = selectedUserRef.current;
      const senderId = (message.sender && message.sender._id) ? message.sender._id : message.sender;
      const receiverId = (message.receiver && message.receiver._id) ? message.receiver._id : message.receiver;

      // If message belongs to currently open chat
      if (
        currentSelected &&
        (senderId === currentSelected._id || receiverId === currentSelected._id)
      ) {
        setMessages((prev) => {
          const exists = prev.some((m) => m._id === message._id);
          return exists ? prev : [...prev, message];
        });
        // Mark as read immediately since chat is open
        api.put(`/messages/read/${senderId}`).catch(() => {});
      } else {
        // Increment unread count for sender
        if (senderId !== user._id) {
          setUnreadCounts((prev) => ({
            ...prev,
            [senderId]: (prev[senderId] || 0) + 1,
          }));
        }
      }
    };

    const handleTypingStart = ({ userId, chatId }) => {
      setTypingUsers((prev) => ({ ...prev, [chatId]: userId }));
    };

    const handleTypingStop = ({ chatId }) => {
      setTypingUsers((prev) => {
        const next = { ...prev };
        delete next[chatId];
        return next;
      });
    };

    const handleMessagesRead = () => {
      setMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
    };

    socket.on('message:receive', handleReceiveMessage);
    socket.on('typing:start', handleTypingStart);
    socket.on('typing:stop', handleTypingStop);
    socket.on('messages:read', handleMessagesRead);

    return () => {
      socket.off('message:receive', handleReceiveMessage);
      socket.off('typing:start', handleTypingStart);
      socket.off('typing:stop', handleTypingStop);
      socket.off('messages:read', handleMessagesRead);
    };
  }, [socketReady, user, getSocket]);

  // Load messages for selected user
  const loadMessages = useCallback(async (userId) => {
    setLoadingMessages(true);
    try {
      const res = await api.get(`/messages/${userId}`);
      setMessages(res.data);

      // Mark as read
      await api.put(`/messages/read/${userId}`);
      setUnreadCounts((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    } catch (err) {
      console.error('Failed to load messages', err);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const selectUser = useCallback((chatUser) => {
    if (!user) return;
    const socket = getSocket();

    // Leave old chat room
    if (socket && selectedUserRef.current) {
      const oldChatId = getChatId(user._id, selectedUserRef.current._id);
      socket.emit('chat:leave', oldChatId);
    }

    setSelectedUser(chatUser);
    setMessages([]);

    if (chatUser) {
      const chatId = getChatId(user._id, chatUser._id);
      if (socket) socket.emit('chat:join', chatId);
      loadMessages(chatUser._id);
    }
  }, [user, getSocket, getChatId, loadMessages]);

  const sendMessage = useCallback(async (content) => {
    if (!selectedUserRef.current || !content.trim()) return;
    try {
      const res = await api.post('/messages', {
        receiverId: selectedUserRef.current._id,
        content: content.trim(),
      });
      // Add message to state (server also emits via socket but we add directly to avoid duplicate handling)
      setMessages((prev) => {
        const exists = prev.some((m) => m._id === res.data._id);
        return exists ? prev : [...prev, res.data];
      });
    } catch (err) {
      console.error('Failed to send message', err);
      throw err;
    }
  }, []);

  const isTyping = useCallback((userId) => {
    if (!user || !selectedUserRef.current) return false;
    const chatId = getChatId(user._id, userId);
    return !!typingUsers[chatId];
  }, [user, typingUsers, getChatId]);

  return (
    <ChatContext.Provider value={{
      selectedUser,
      selectUser,
      messages,
      users,
      fetchUsers,
      unreadCounts,
      typingUsers,
      loadingMessages,
      sendMessage,
      isTyping,
      getChatId,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};

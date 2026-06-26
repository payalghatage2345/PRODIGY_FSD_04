import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Send, ArrowLeft, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import Avatar from '../common/Avatar';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { isSameDay } from 'date-fns';

export default function ChatWindow({ onBack }) {
  const { user } = useAuth();
  const { selectedUser, messages, loadingMessages, sendMessage, isTyping, getChatId } = useChat();
  const { getSocket, isUserOnline } = useSocket();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);

  const online = selectedUser ? isUserOnline(selectedUser._id) : false;
  const typing = selectedUser ? isTyping(selectedUser._id) : false;

  // Auto scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, typing]);

  // Focus input when user selected
  useEffect(() => {
    if (selectedUser && inputRef.current) {
      inputRef.current.focus();
    }
    // Reset input when switching users
    setInput('');
    isTypingRef.current = false;
  }, [selectedUser]);

  const stopTyping = useCallback(() => {
    if (!isTypingRef.current) return;
    const socket = getSocket();
    if (socket && selectedUser && user) {
      const chatId = getChatId(user._id, selectedUser._id);
      socket.emit('typing:stop', { chatId, userId: user._id });
      isTypingRef.current = false;
    }
  }, [getSocket, selectedUser, user, getChatId]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    // Clear input immediately for better UX
    setInput('');
    setSending(true);
    stopTyping();
    clearTimeout(typingTimerRef.current);

    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

    try {
      await sendMessage(trimmed);
    } catch (err) {
      // Restore input on failure
      setInput(trimmed);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);

    // Auto-resize textarea
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';

    const socket = getSocket();
    if (!socket || !selectedUser || !user) return;

    const chatId = getChatId(user._id, selectedUser._id);

    if (!isTypingRef.current) {
      socket.emit('typing:start', { chatId, userId: user._id });
      isTypingRef.current = true;
    }

    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      stopTyping();
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  // Empty state
  if (!selectedUser) {
    return (
      <div className="flex-1 flex-col items-center justify-center bg-gray-50 hidden lg:flex">
        <div className="text-center px-6">
          <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none">
              <path
                d="M32 8C18.8 8 8 17.8 8 30c0 6.4 2.8 12.2 7.4 16.4L13 54l8-4c3.2 1.2 6.6 2 10 2 13.2 0 24-9.8 24-22S45.2 8 32 8z"
                stroke="#6366f1"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="#e0e7ff"
              />
              <circle cx="22" cy="30" r="2.5" fill="#6366f1" />
              <circle cx="32" cy="30" r="2.5" fill="#6366f1" />
              <circle cx="42" cy="30" r="2.5" fill="#6366f1" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">ProdigyChat</h2>
          <p className="text-gray-400 text-sm max-w-xs mx-auto leading-relaxed">
            Select a user from the sidebar to start a real-time conversation
          </p>
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-gray-300">
            <span>⚡ Real-time</span>
            <span>🔒 JWT Secured</span>
            <span>💾 MongoDB</span>
          </div>
        </div>
      </div>
    );
  }

  // Group messages by date for dividers
  const groupedMessages = messages.reduce((acc, msg, i) => {
    const showDate =
      i === 0 ||
      !isSameDay(new Date(messages[i - 1].createdAt), new Date(msg.createdAt));
    acc.push({ ...msg, showDate });
    return acc;
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50 min-h-0">
      {/* Chat Header */}
      <div className="px-4 py-3 bg-white border-b border-gray-100 flex items-center gap-3 shadow-sm flex-shrink-0">
        <button
          onClick={onBack}
          className="lg:hidden p-2 hover:bg-gray-100 rounded-full transition-colors -ml-1"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>

        <Avatar src={selectedUser.avatar} name={selectedUser.name} size="md" online={online} />

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 leading-tight truncate">{selectedUser.name}</p>
          <p className={`text-xs ${online ? 'text-green-500 font-medium' : 'text-gray-400'}`}>
            {typing ? (
              <span className="text-indigo-500 font-medium animate-pulse">typing...</span>
            ) : online ? '● Online' : 'Offline'}
          </p>
        </div>

        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600">
          <Info className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Area */}
      <div
        className="flex-1 overflow-y-auto px-4 py-4 min-h-0"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #e8e4f8 1px, transparent 0)`,
          backgroundSize: '32px 32px',
          backgroundColor: '#f8f7ff',
        }}
      >
        {loadingMessages ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-400">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <Avatar src={selectedUser.avatar} name={selectedUser.name} size="xl" />
            <p className="font-semibold text-gray-800 mt-4 text-lg">{selectedUser.name}</p>
            <p className="text-gray-400 text-sm mt-1 max-w-xs">
              No messages yet. Say hello! 👋
            </p>
          </div>
        ) : (
          <>
            {groupedMessages.map((msg) => (
              <MessageBubble
                key={msg._id}
                message={msg}
                isSent={
                  (msg.sender && msg.sender._id ? msg.sender._id : msg.sender) === user._id
                }
                showDate={msg.showDate}
              />
            ))}
          </>
        )}

        {typing && !loadingMessages && <TypingIndicator user={selectedUser} />}
        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Input Area */}
      <div className="px-4 py-3 bg-white border-t border-gray-100 flex-shrink-0">
        <form onSubmit={handleSend} className="flex items-end gap-2">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${selectedUser.name}...`}
              rows={1}
              className="w-full px-4 py-3 bg-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white resize-none leading-5 transition-all"
              style={{ minHeight: '44px', maxHeight: '128px' }}
              disabled={sending}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-11 h-11 flex-shrink-0 bg-indigo-500 hover:bg-indigo-600 active:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-full flex items-center justify-center transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            {sending ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4 ml-0.5" />
            )}
          </button>
        </form>
        <p className="text-xs text-gray-300 text-center mt-1.5">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}

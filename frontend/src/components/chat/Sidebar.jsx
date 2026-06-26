import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MessageSquare, LogOut, User, Shield, X, MoreVertical } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import Avatar from '../common/Avatar';
import { formatDistanceToNow } from 'date-fns';

export default function Sidebar({ onSelectUser }) {
  const { user, logout } = useAuth();
  const { users, selectedUser, selectUser, fetchUsers, unreadCounts } = useChat();
  const { isUserOnline } = useSocket();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  const searchTimerRef = useRef(null);

  useEffect(() => {
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      fetchUsers(search);
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search, fetchUsers]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectUser = (u) => {
    selectUser(u);
    // Notify parent to switch to chat view on mobile
    if (onSelectUser) onSelectUser();
  };

  const handleLogout = () => {
    selectUser(null);
    logout();
    navigate('/login');
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-100">
      {/* Header */}
      <div className="px-4 py-4 bg-indigo-500 text-white flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={user?.avatar} name={user?.name} size="sm" online={true} />
            <div className="min-w-0">
              <p className="font-semibold text-sm leading-tight truncate">{user?.name}</p>
              <p className="text-indigo-200 text-xs">{user?.role === 'admin' ? '⚡ Admin' : 'Online'}</p>
            </div>
          </div>
          <div className="relative flex-shrink-0" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-indigo-600 rounded-full transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
            {showMenu && (
              <div className="absolute top-10 right-0 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 min-w-[160px]">
                <button
                  onClick={() => { navigate('/profile'); setShowMenu(false); }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <User className="w-4 h-4 text-gray-500" /> Profile
                </button>
                {user?.role === 'admin' && (
                  <button
                    onClick={() => { navigate('/admin'); setShowMenu(false); }}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <Shield className="w-4 h-4 text-indigo-500" /> Admin Panel
                  </button>
                )}
                <hr className="my-1 border-gray-100" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-300 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="w-full pl-9 pr-8 py-2 bg-indigo-600 text-white placeholder-indigo-300 rounded-xl text-sm focus:outline-none focus:bg-indigo-700 transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-300 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Section label */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex-shrink-0">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {search ? `Results for "${search}"` : `All Users (${users.length})`}
        </p>
      </div>

      {/* User List */}
      <div className="flex-1 overflow-y-auto">
        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400">
            <MessageSquare className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">{search ? 'No users found' : 'No other users yet'}</p>
          </div>
        ) : (
          <div>
            {users.map((u) => {
              const online = isUserOnline(u._id);
              const unread = unreadCounts[u._id] || 0;
              const isSelected = selectedUser?._id === u._id;

              return (
                <button
                  key={u._id}
                  onClick={() => handleSelectUser(u)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-all border-b border-gray-50 ${
                    isSelected ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : 'border-l-4 border-l-transparent'
                  }`}
                >
                  <Avatar src={u.avatar} name={u.name} size="md" online={online} />
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-semibold truncate ${isSelected ? 'text-indigo-700' : 'text-gray-800'}`}>
                        {u.name}
                      </p>
                      {unread > 0 && (
                        <span className="flex-shrink-0 bg-indigo-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                          {unread > 9 ? '9+' : unread}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs truncate mt-0.5 ${online ? 'text-green-500 font-medium' : 'text-gray-400'}`}>
                      {online
                        ? '● Online'
                        : u.lastSeen
                          ? `Last seen ${formatDistanceToNow(new Date(u.lastSeen), { addSuffix: true })}`
                          : 'Offline'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex-shrink-0">
        <p className="text-xs text-center text-gray-400">
          ProdigyChat · Prodigy InfoTech Task 04
        </p>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Users, MessageSquare, Shield, Trash2,
  Lock, Unlock, Search, RefreshCw, TrendingUp,
  AlertTriangle, CheckCircle, XCircle, Activity, X
} from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Avatar from '../components/common/Avatar';
import { formatDistanceToNow, format } from 'date-fns';

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, sub }) {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    green:  'bg-green-50  text-green-600  border-green-100',
    red:    'bg-red-50    text-red-600    border-red-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  };
  return (
    <div className={`rounded-2xl border p-5 flex items-center gap-4 ${colors[color]}`}>
      <div className="w-12 h-12 rounded-xl bg-white/70 flex items-center justify-center flex-shrink-0 shadow-sm">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold leading-tight">{value ?? '—'}</p>
        <p className="text-sm font-medium opacity-80">{label}</p>
        {sub && <p className="text-xs opacity-60 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
function ConfirmDialog({ open, title, message, onConfirm, onCancel, danger }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${danger ? 'bg-red-100' : 'bg-yellow-100'}`}>
          <AlertTriangle className={`w-6 h-6 ${danger ? 'text-red-600' : 'text-yellow-600'}`} />
        </div>
        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">{title}</h3>
        <p className="text-sm text-gray-500 text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 py-2.5 rounded-xl font-semibold text-white transition-colors ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-yellow-500 hover:bg-yellow-600'}`}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main AdminPage ────────────────────────────────────────────────────────────
export default function AdminPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [confirm, setConfirm] = useState(null);

  // ── Fetch Stats ──
  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      toast.error('Failed to load statistics');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // ── Fetch Users ──
  const fetchUsers = useCallback(async (q = '') => {
    setLoadingUsers(true);
    try {
      const res = await api.get(`/admin/users?search=${encodeURIComponent(q)}`);
      setUsers(res.data);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (tab === 'users') fetchUsers(search);
  }, [tab, fetchUsers]);

  // Debounced search
  useEffect(() => {
    if (tab !== 'users') return;
    const t = setTimeout(() => fetchUsers(search), 350);
    return () => clearTimeout(t);
  }, [search, tab, fetchUsers]);

  // ── Delete User ──
  const handleDelete = (user) => {
    setConfirm({
      title: 'Delete User',
      message: `Permanently delete "${user.name}"? All their messages will also be deleted.`,
      danger: true,
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading((p) => ({ ...p, [user._id]: 'delete' }));
        try {
          await api.delete(`/admin/users/${user._id}`);
          setUsers((prev) => prev.filter((u) => u._id !== user._id));
          toast.success('User deleted');
          fetchStats();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Delete failed');
        } finally {
          setActionLoading((p) => { const n = { ...p }; delete n[user._id]; return n; });
        }
      },
    });
  };

  // ── Block / Unblock ──
  const handleToggleBlock = (user) => {
    const action = user.isBlocked ? 'Unblock' : 'Block';
    setConfirm({
      title: `${action} User`,
      message: `${action} "${user.name}"? ${user.isBlocked ? 'They will be able to login again.' : 'They will be signed out and cannot login.'}`,
      danger: !user.isBlocked,
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading((p) => ({ ...p, [user._id]: 'block' }));
        try {
          const res = await api.put(`/admin/users/${user._id}/block`);
          setUsers((prev) =>
            prev.map((u) => u._id === user._id ? { ...u, isBlocked: res.data.isBlocked } : u)
          );
          toast.success(res.data.message);
        } catch (err) {
          toast.error(err.response?.data?.message || 'Action failed');
        } finally {
          setActionLoading((p) => { const n = { ...p }; delete n[user._id]; return n; });
        }
      },
    });
  };

  // ── Tabs ──
  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'users',    label: 'Users',    icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-indigo-600 text-white px-4 py-4 shadow-md">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-indigo-700 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Shield className="w-6 h-6 text-indigo-200" />
          <div>
            <h1 className="text-lg font-bold leading-tight">Admin Dashboard</h1>
            <p className="text-indigo-300 text-xs">ProdigyChat · Management Panel</p>
          </div>
          <div className="ml-auto">
            <button
              onClick={() => { fetchStats(); if (tab === 'users') fetchUsers(search); }}
              className="flex items-center gap-2 px-3 py-2 bg-indigo-700 hover:bg-indigo-800 rounded-xl text-sm transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto flex">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-6 py-3.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-indigo-500 text-indigo-600 bg-indigo-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto p-4 md:p-6">

        {/* ── Overview Tab ── */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {loadingStats ? (
              <div className="flex items-center justify-center h-48">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : stats ? (
              <>
                {/* Stat Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard icon={Users}        label="Total Users"    value={stats.totalUsers}    color="indigo" />
                  <StatCard icon={MessageSquare} label="Total Messages" value={stats.totalMessages} color="purple" />
                  <StatCard icon={Activity}      label="Active Today"   value={stats.activeToday}   color="green"  />
                  <StatCard icon={Shield}        label="Blocked Users"  value={stats.blockedUsers}  color="red"    />
                </div>

                {/* Messages per Day Chart */}
                {stats.messagesPerDay && stats.messagesPerDay.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-indigo-500" />
                      Messages – Last 7 Days
                    </h2>
                    <div className="flex items-end gap-2 h-32">
                      {stats.messagesPerDay.map((d) => {
                        const max = Math.max(...stats.messagesPerDay.map((x) => x.count), 1);
                        const pct = Math.max((d.count / max) * 100, 4);
                        return (
                          <div key={d._id} className="flex-1 flex flex-col items-center gap-1 group">
                            <span className="text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                              {d.count}
                            </span>
                            <div
                              className="w-full bg-indigo-500 rounded-t-md transition-all duration-300 hover:bg-indigo-600 min-h-[4px]"
                              style={{ height: `${pct}%` }}
                            />
                            <span className="text-xs text-gray-400 truncate w-full text-center">
                              {format(new Date(d._id), 'MMM d')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Top Users */}
                {stats.topUsers && stats.topUsers.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-500" />
                      Most Active Users
                    </h2>
                    <div className="space-y-3">
                      {stats.topUsers.map((u, i) => (
                        <div key={u._id || i} className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                            i === 0 ? 'bg-yellow-100 text-yellow-700' :
                            i === 1 ? 'bg-gray-100 text-gray-600' :
                            i === 2 ? 'bg-orange-100 text-orange-600' :
                                      'bg-indigo-50 text-indigo-500'
                          }`}>
                            {i + 1}
                          </span>
                          <Avatar name={u.name} size="xs" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800 truncate">{u.name}</p>
                            <p className="text-xs text-gray-400 truncate">{u.email}</p>
                          </div>
                          <span className="text-sm font-bold text-indigo-600 flex-shrink-0">
                            {u.count} msgs
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 text-gray-400">No statistics available</div>
            )}
          </div>
        )}

        {/* ── Users Tab ── */}
        {tab === 'users' && (
          <div className="space-y-4">
            {/* Search */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
                <h2 className="font-bold text-gray-800">
                  All Users
                  <span className="ml-2 text-sm font-normal text-gray-400">({users.length})</span>
                </h2>
              </div>

              {loadingUsers ? (
                <div className="flex items-center justify-center h-40">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : users.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                  <Users className="w-10 h-10 mb-2 opacity-30" />
                  <p className="text-sm">{search ? 'No users match your search' : 'No users found'}</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {users.map((u) => (
                    <div key={u._id} className={`px-5 py-4 flex items-center gap-3 hover:bg-gray-50 transition-colors ${u.isBlocked ? 'opacity-60' : ''}`}>
                      <Avatar src={u.avatar} name={u.name} size="md" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-gray-800 truncate">{u.name}</p>
                          {u.role === 'admin' && (
                            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full">ADMIN</span>
                          )}
                          {u.isBlocked && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full flex items-center gap-1">
                              <XCircle className="w-3 h-3" /> Blocked
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 truncate">{u.email}</p>
                        <p className="text-xs text-gray-300 mt-0.5">
                          Joined {u.createdAt ? formatDistanceToNow(new Date(u.createdAt), { addSuffix: true }) : '—'}
                          {u.lastSeen && ` · Last seen ${formatDistanceToNow(new Date(u.lastSeen), { addSuffix: true })}`}
                        </p>
                      </div>

                      {/* Actions - hide for admin users */}
                      {u.role !== 'admin' && (
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => handleToggleBlock(u)}
                            disabled={!!actionLoading[u._id]}
                            title={u.isBlocked ? 'Unblock user' : 'Block user'}
                            className={`p-2 rounded-xl transition-colors disabled:opacity-50 ${
                              u.isBlocked
                                ? 'bg-green-100 text-green-600 hover:bg-green-200'
                                : 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
                            }`}
                          >
                            {actionLoading[u._id] === 'block' ? (
                              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin block" />
                            ) : u.isBlocked ? (
                              <Unlock className="w-4 h-4" />
                            ) : (
                              <Lock className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(u)}
                            disabled={!!actionLoading[u._id]}
                            title="Delete user"
                            className="p-2 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 transition-colors disabled:opacity-50"
                          >
                            {actionLoading[u._id] === 'delete' ? (
                              <span className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin block" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={!!confirm}
        title={confirm?.title}
        message={confirm?.message}
        danger={confirm?.danger}
        onConfirm={confirm?.onConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}

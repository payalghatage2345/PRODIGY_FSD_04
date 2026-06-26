import React from 'react';

export default function Avatar({ src, name, size = 'md', online = false }) {
  const sizes = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-9 h-9 text-sm',
    md: 'w-11 h-11 text-base',
    lg: 'w-14 h-14 text-xl',
    xl: 'w-20 h-20 text-3xl',
  };

  const dotSizes = {
    xs: 'w-2 h-2 border',
    sm: 'w-2.5 h-2.5 border',
    md: 'w-3 h-3 border-2',
    lg: 'w-3.5 h-3.5 border-2',
    xl: 'w-4 h-4 border-2',
  };

  const initials = name
    ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const avatarUrl = src || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || '?')}&background=6366f1&color=fff&size=128`;

  return (
    <div className={`relative flex-shrink-0 ${sizes[size]}`}>
      <img
        src={avatarUrl}
        alt={name || 'User'}
        className={`${sizes[size]} rounded-full object-cover`}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=6366f1&color=fff&size=128`;
        }}
      />
      {online && (
        <span
          className={`absolute bottom-0 right-0 ${dotSizes[size]} bg-green-500 rounded-full border-white`}
        />
      )}
    </div>
  );
}

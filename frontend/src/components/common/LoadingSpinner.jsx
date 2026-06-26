import React from 'react';

export default function LoadingSpinner({ size = 'lg', text = '' }) {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <div
        className={`${sizeClasses[size]} border-indigo-500 border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="mt-3 text-gray-500 text-sm">{text}</p>}
    </div>
  );
}

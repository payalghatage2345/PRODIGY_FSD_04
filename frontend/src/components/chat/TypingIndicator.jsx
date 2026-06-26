import React from 'react';
import Avatar from '../common/Avatar';

export default function TypingIndicator({ user }) {
  return (
    <div className="flex items-end gap-2 mb-2 fade-in">
      <Avatar src={user?.avatar} name={user?.name} size="xs" />
      <div className="message-bubble-received py-3 px-4">
        <div className="flex gap-1 items-center h-4">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
        </div>
      </div>
    </div>
  );
}

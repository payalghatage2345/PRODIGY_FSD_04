import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';

export function formatMessageTime(date) {
  const d = new Date(date);
  if (isToday(d)) return format(d, 'HH:mm');
  if (isYesterday(d)) return `Yesterday ${format(d, 'HH:mm')}`;
  return format(d, 'MMM d, HH:mm');
}

export function MessageDateDivider({ date }) {
  const d = new Date(date);
  let label;
  if (isToday(d)) label = 'Today';
  else if (isYesterday(d)) label = 'Yesterday';
  else label = format(d, 'MMMM d, yyyy');

  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-gray-200" />
      <span className="text-xs text-gray-400 font-medium px-2">{label}</span>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  );
}

export default function MessageBubble({ message, isSent, showDate }) {
  const time = formatMessageTime(message.createdAt);

  return (
    <div>
      {showDate && <MessageDateDivider date={message.createdAt} />}
      <div className={`flex ${isSent ? 'justify-end' : 'justify-start'} mb-1 fade-in`}>
        <div className={isSent ? 'message-bubble-sent' : 'message-bubble-received'}>
          <p className="text-sm leading-relaxed">{message.content}</p>
          <div className={`flex items-center gap-1 mt-1 ${isSent ? 'justify-end' : 'justify-start'}`}>
            <span className={`text-xs ${isSent ? 'text-indigo-200' : 'text-gray-400'}`}>
              {time}
            </span>
            {isSent && (
              message.isRead
                ? <CheckCheck className="w-3.5 h-3.5 text-indigo-200" />
                : <Check className="w-3.5 h-3.5 text-indigo-200" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

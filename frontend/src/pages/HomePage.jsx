import React, { useState } from 'react';
import Sidebar from '../components/chat/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import { useChat } from '../context/ChatContext';

export default function HomePage() {
  const { selectedUser } = useChat();
  // Mobile: true = show sidebar, false = show chat
  const [showSidebar, setShowSidebar] = useState(true);

  const handleUserSelect = () => {
    // On mobile, switch to chat view after selecting a user
    setShowSidebar(false);
  };

  const handleBackToSidebar = () => {
    setShowSidebar(true);
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      {/* Sidebar */}
      <div
        className={`
          flex-shrink-0
          w-full lg:w-80 xl:w-96
          h-full
          ${showSidebar ? 'flex' : 'hidden'} lg:flex
          flex-col
        `}
      >
        <Sidebar onSelectUser={handleUserSelect} />
      </div>

      {/* Chat Window */}
      <div
        className={`
          flex-1
          h-full
          min-w-0
          ${!showSidebar || selectedUser ? 'flex' : 'hidden'} lg:flex
          flex-col
        `}
      >
        <ChatWindow onBack={handleBackToSidebar} />
      </div>
    </div>
  );
}

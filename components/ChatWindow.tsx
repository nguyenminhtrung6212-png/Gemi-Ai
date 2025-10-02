
import React, { useRef, useEffect } from 'react';
import { type ChatMessage, MessageRole } from '../types';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

interface ChatWindowProps {
  messages: ChatMessage[];
  isLoading: boolean;
  totalMessages: number;
  displayLimit: number;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, totalMessages, displayLimit }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    // While waiting for a new response, scroll to the bottom to see the typing indicator.
    if (isLoading) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
      return;
    }

    const lastMessage = messages[messages.length - 1];
    const lastMessageEl = lastMessageRef.current;

    // Check if the last message exists, is from the model, and its element is available.
    if (lastMessage && lastMessage.role === MessageRole.MODEL && lastMessageEl) {
      const messageHeight = lastMessageEl.offsetHeight;
      const containerHeight = scrollContainer.clientHeight;
      const PADDING_BUFFER = 30; // Add a small buffer for padding/margins

      // If the message is taller than the visible area, scroll to its top.
      if (messageHeight > (containerHeight - PADDING_BUFFER)) {
        lastMessageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        // For short model messages, scroll to the bottom of the container.
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    } else {
      // For user messages or on initial load, scroll to the bottom.
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <main
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-4 md:p-6"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {totalMessages > displayLimit && (
          <div className="text-center text-xs text-slate-400 bg-slate-800 rounded-full py-1 px-3 max-w-md mx-auto">
            Chỉ hiển thị {displayLimit} tin nhắn gần nhất. Gemi vẫn nhớ toàn bộ cuộc trò chuyện.
          </div>
        )}
        {messages.map((message, index) => (
          <MessageBubble
            key={message.id}
            message={message}
            ref={index === messages.length - 1 ? lastMessageRef : null}
          />
        ))}
        {isLoading && messages[messages.length - 1]?.role === 'user' && <TypingIndicator />}
      </div>
    </main>
  );
};

export default ChatWindow;
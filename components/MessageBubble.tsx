
import React, { forwardRef } from 'react';
import { type ChatMessage, MessageRole } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface MessageBubbleProps {
  message: ChatMessage;
}

const UserIcon = () => (
    <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-sm flex-shrink-0">
        Bạn
    </div>
);

const ModelIcon = () => (
    <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-sm flex-shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
        </svg>
    </div>
);

const MessageBubble = forwardRef<HTMLDivElement, MessageBubbleProps>(({ message }, ref) => {
  const isUser = message.role === MessageRole.USER;

  const bubbleClasses = isUser
    ? 'bg-indigo-600 rounded-br-none'
    : 'bg-slate-700 rounded-bl-none';
  
  const containerClasses = isUser ? 'justify-end' : 'justify-start';

  return (
    <div ref={ref} className={`flex items-end gap-3 ${containerClasses}`}>
      {!isUser && <ModelIcon />}
      <div
        className={`max-w-lg lg:max-w-2xl px-4 py-3 rounded-2xl shadow-md transition-all duration-300 ${bubbleClasses}`}
      >
        {isUser ? (
          <p className="text-slate-50 leading-relaxed whitespace-pre-wrap">{message.text}</p>
        ) : (
          <MarkdownRenderer text={message.text} />
        )}
      </div>
      {isUser && <UserIcon />}
    </div>
  );
});

export default MessageBubble;
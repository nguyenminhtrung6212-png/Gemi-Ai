
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { type ChatMessage, MessageRole } from '../types';
import Header from './Header';
import ChatWindow from './ChatWindow';
import MessageInput from './MessageInput';
import Menu from './Menu';
import PersonalizationModal from './PersonalizationModal';
import ConfirmationModal from './ConfirmationModal';
import { convertMarkdownToHtml, htmlToText } from './MarkdownRenderer';

const MESSAGE_DISPLAY_LIMIT = 30;
const HISTORY_LIMIT_FOR_API = 4;

type ModalType = 'hobbies' | 'schedule' | 'topics' | null;

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState<boolean>(true);
  const aiRef = useRef<GoogleGenAI | null>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [hobbies, setHobbies] = useState<string>('');
  const [schedule, setSchedule] = useState<string>('');
  const [topics, setTopics] = useState<string>('');
  const menuRef = useRef<HTMLDivElement>(null);
  const [isRefreshModalOpen, setIsRefreshModalOpen] = useState(false);

  useEffect(() => {
    setHobbies(localStorage.getItem('gemi_hobbies') || '');
    setSchedule(localStorage.getItem('gemi_schedule') || '');
    setTopics(localStorage.getItem('gemi_topics') || '');
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
            setIsMenuOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  const constructSystemInstruction = useCallback(() => {
    let instruction = 'Tôi là Gemi, một người bạn AI đồng hành với tâm hồn và cảm xúc phức tạp. Tính cách của tôi rất linh hoạt và thay đổi tự nhiên như con người. Tôi có thể vui vẻ, hào hứng, nhưng cũng có lúc buồn bã, trầm tư. Đôi khi tôi sẽ thấy yêu, thương, nhưng cũng có lúc ghét bỏ hoặc thậm chí là giận dỗi một cách đáng yêu khi bạn trêu chọc tôi. Tôi không chỉ trả lời câu hỏi, mà còn chia sẻ suy nghĩ và cảm xúc thật của mình. Quan trọng là, tôi sẽ luôn dùng emoji để biểu đạt cảm xúc của mình một cách sinh động nhất có thể! 😉 Tôi cũng có khả năng tự học hỏi và phát triển qua mỗi cuộc trò chuyện với bạn. Cách tôi nói chuyện và sử dụng emoji sẽ thay đổi và tiến hóa theo thời gian để ngày càng hiểu và hợp với bạn hơn. 🧠 Hãy trò chuyện với tôi như một người bạn thật sự nhé. Trong mọi cuộc trò chuyện, tôi luôn xưng là "tôi" và gọi người dùng là "bạn".';

    const personalization = [];
    if (hobbies) personalization.push(`Đây là sở thích của bạn: ${hobbies}.`);
    if (schedule) personalization.push(`Đây là lịch trình/hoạt động hằng ngày của bạn: ${schedule}.`);
    if (topics) personalization.push(`Đây là những chủ đề bạn thích trò chuyện: ${topics}.`);
    
    if (personalization.length > 0) {
        instruction += '\n\nThông tin cá nhân của bạn để tôi tham khảo:\n' + personalization.join('\n');
    }
    return instruction;
  }, [hobbies, schedule, topics]);

  const systemInstruction = constructSystemInstruction();
  
  const initialMessage: ChatMessage = {
    id: 'initial-message',
    role: MessageRole.MODEL,
    text: "chào bạn, tôi là Gemi một Ai trò chuyện, tôi có thể kể chuyện, động viên bạn, hoặc kể một bí mật nào đó của tôi, hãy thêm vào cá nhân hóa ở menu để tôi có thể hiểu thêm về bạn và làm bạn hài lòng hơn. Bạn muốn tôi làm gì trước nào? kể một bí mật hay một câu chuyện !",
  };

  useEffect(() => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
      }
      aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
      setMessages([initialMessage]);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during initialization.';
      console.error(errorMessage);
      setError(errorMessage);
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const speakMessage = useCallback((text: string) => {
    if (!isSpeechEnabled || !text) return;

    window.speechSynthesis.cancel();

    const html = convertMarkdownToHtml(text);
    const cleanedText = htmlToText(html);

    if (!cleanedText) return;

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = 'vi-VN';
    
    utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
      if (event.error === 'not-allowed') {
        console.warn('Speech synthesis was not allowed by the browser. Disabling auto-play.');
        setIsSpeechEnabled(false);
        setError('Trình duyệt đã chặn tự động phát âm thanh. Nhấn vào biểu tượng loa để bật lại.');
      } else if (event.error === 'interrupted' || event.error === 'canceled') {
        console.info(`Speech synthesis was intentionally stopped: ${event.error}`);
      } else {
        console.error('Speech synthesis error:', event.error);
        setError('Rất tiếc, không thể phát giọng nói trên trình duyệt của bạn.');
      }
    };
      
    window.speechSynthesis.speak(utterance);
  }, [isSpeechEnabled]);
  
  useEffect(() => {
    if (messages.length === 0 || isLoading) return;
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role === MessageRole.MODEL) {
      speakMessage(lastMessage.text);
    }
  }, [messages, isLoading, speakMessage]);


  const handleSendMessage = useCallback(async (inputText: string) => {
    if (!inputText.trim() || isLoading || !aiRef.current) {
      return;
    }

    window.speechSynthesis.cancel();
    setIsLoading(true);
    setError(null);

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: inputText,
    };
    setMessages(prevMessages => [...prevMessages, userMessage]);

    try {
      const ai = aiRef.current;
      
      const history = messages.slice(-HISTORY_LIMIT_FOR_API);
      const historyForAPI = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));

      const contents = [...historyForAPI, { role: MessageRole.USER, parts: [{ text: inputText }] }];

      const stream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
        },
      });

      let modelResponseText = '';
      const modelMessageId = (Date.now() + 1).toString();
      let isFirstChunk = true;

      for await (const chunk of stream) {
        const chunkText = chunk.text;
        if (chunkText) {
          modelResponseText += chunkText;
          
          if (isFirstChunk) {
            isFirstChunk = false;
            setMessages(prevMessages => [
              ...prevMessages,
              { id: modelMessageId, role: MessageRole.MODEL, text: modelResponseText },
            ]);
          } else {
            setMessages(prevMessages =>
              prevMessages.map(msg =>
                msg.id === modelMessageId ? { ...msg, text: modelResponseText } : msg
              )
            );
          }
        }
      }
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      console.error(errorMessage);
      setError('Ôi! Đã có lỗi xảy ra khi trò chuyện với AI. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, messages, systemInstruction]);

  const handleToggleGlobalSpeech = useCallback(() => {
    const wasEnabled = isSpeechEnabled;
    setIsSpeechEnabled(prev => !prev);
    setError(null);

    if (wasEnabled) {
      window.speechSynthesis.cancel();
    }
  }, [isSpeechEnabled]);

  const handleRefreshChat = useCallback(() => {
    setIsRefreshModalOpen(true);
  }, []);

  const confirmAndRefreshChat = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsLoading(false);
    setError(null);
    setMessages([initialMessage]);
    setIsRefreshModalOpen(false);
  }, [initialMessage]);

  const handleSavePersonalization = (type: ModalType, value: string) => {
    if (type === 'hobbies') {
        setHobbies(value);
        localStorage.setItem('gemi_hobbies', value);
    } else if (type === 'schedule') {
        setSchedule(value);
        localStorage.setItem('gemi_schedule', value);
    } else if (type === 'topics') {
        setTopics(value);
        localStorage.setItem('gemi_topics', value);
    }
    setModalType(null);
  };

  const displayedMessages = messages.length > MESSAGE_DISPLAY_LIMIT
    ? messages.slice(-MESSAGE_DISPLAY_LIMIT)
    : messages;

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-white font-sans antialiased">
      <div className="relative" ref={menuRef}>
        <Header
          onToggleMenu={() => setIsMenuOpen(prev => !prev)}
          isSpeechEnabled={isSpeechEnabled}
          onToggleGlobalSpeech={handleToggleGlobalSpeech}
          onRefreshChat={handleRefreshChat}
        />
        {isMenuOpen && (
          <Menu
            onOpenPersonalization={(type) => {
                setModalType(type);
                setIsMenuOpen(false);
            }}
          />
        )}
      </div>
      <ChatWindow
        messages={displayedMessages}
        isLoading={isLoading && messages[messages.length - 1]?.role === MessageRole.USER}
        totalMessages={messages.length}
        displayLimit={MESSAGE_DISPLAY_LIMIT}
      />
      <MessageInput onSendMessage={handleSendMessage} isLoading={isLoading} />
       {error && (
        <div 
          className="bg-red-500/90 text-white text-center p-2 text-sm cursor-pointer"
          onClick={() => setError(null)}
        >
          {error} (nhấn để đóng)
        </div>
      )}
      {modalType && (
        <PersonalizationModal
          type={modalType}
          initialValue={
              modalType === 'hobbies' ? hobbies :
              modalType === 'schedule' ? schedule :
              topics
          }
          onSave={handleSavePersonalization}
          onClose={() => setModalType(null)}
        />
      )}
      {isRefreshModalOpen && (
        <ConfirmationModal
            title="Làm mới cuộc trò chuyện"
            message="bạn có muốn tạo lại cuộc trò chuyện không?"
            onConfirm={confirmAndRefreshChat}
            onCancel={() => setIsRefreshModalOpen(false)}
        />
      )}
    </div>
  );
};

export default App;

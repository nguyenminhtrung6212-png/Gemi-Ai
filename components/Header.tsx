
import React from 'react';

interface HeaderProps {
  onToggleMenu: () => void;
  isSpeechEnabled: boolean;
  onToggleGlobalSpeech: () => void;
  onRefreshChat: () => void;
}

const MenuIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
);

const SpeakerOnIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
    </svg>
);

const SpeakerOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2 2m2-2l2 2" />
    </svg>
);

const RefreshIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0 0v-4.992" />
    </svg>
);


const Header: React.FC<HeaderProps> = ({ onToggleMenu, isSpeechEnabled, onToggleGlobalSpeech, onRefreshChat }) => {
  return (
    <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 p-4 shadow-lg z-10">
      <div className="max-w-4xl mx-auto flex justify-between items-center">
        <button
          onClick={onToggleMenu}
          className="p-1 rounded-full hover:bg-slate-700 transition-colors text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500 border border-slate-700 hover:border-slate-600"
          aria-label="Mở menu cá nhân hóa"
        >
          <MenuIcon />
        </button>
        <h1 className="text-xl font-bold text-center bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
          Gemi
        </h1>
        <div className="flex items-center gap-2">
            <button
                onClick={onRefreshChat}
                className="p-1 rounded-full hover:bg-slate-700 transition-colors text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500 border border-slate-700 hover:border-slate-600"
                aria-label="Làm mới cuộc trò chuyện"
            >
                <RefreshIcon />
            </button>
            <button
            onClick={onToggleGlobalSpeech}
            className="p-1 rounded-full hover:bg-slate-700 transition-colors text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500 border border-slate-700 hover:border-slate-600"
            aria-label={isSpeechEnabled ? "Tắt tự động phát giọng nói" : "Bật tự động phát giọng nói"}
            >
            {isSpeechEnabled ? <SpeakerOnIcon /> : <SpeakerOffIcon />}
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
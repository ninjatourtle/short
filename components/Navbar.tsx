
import React from 'react';
import { AppTab, User } from '../types';

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  user: User;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, user, onLogout }) => {
  const tabs = [
    { id: AppTab.VIDEO_CLIPPER, label: 'Видеоклипер', icon: '🎬' },
    { id: AppTab.IMAGE_EDITOR, label: 'Редактор фото', icon: '🎨' },
    { id: AppTab.VOICE_CHAT, label: 'ИИ Помощник', icon: '🎙️' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/20">
            C
          </div>
          <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            ClipGen AI
          </span>
        </div>
        
        <nav className="hidden md:flex gap-1 bg-slate-800/50 p-1 rounded-full border border-slate-700">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex flex-col items-end">
            <span className="text-sm font-bold text-slate-200">{user.name}</span>
            <button 
              onClick={onLogout}
              className="text-[10px] text-slate-500 hover:text-red-400 uppercase tracking-widest font-bold transition-colors"
            >
              Выйти
            </button>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-sm font-bold">
            {user.name[0].toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

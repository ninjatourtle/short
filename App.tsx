
import React, { useState, useEffect } from 'react';
import { AppTab, User } from './types';
import VideoClipper from './components/VideoClipper';
import ImageEditor from './components/ImageEditor';
import VoiceChat from './components/VoiceChat';
import Navbar from './components/Navbar';
import Auth from './components/Auth';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.VIDEO_CLIPPER);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('clipgen_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('clipgen_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('clipgen_user');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col">
        <Auth onLogin={handleLogin} />
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.VIDEO_CLIPPER:
        return <VideoClipper />;
      case AppTab.IMAGE_EDITOR:
        return <ImageEditor />;
      case AppTab.VOICE_CHAT:
        return <VoiceChat />;
      default:
        return <VideoClipper />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans antialiased text-slate-200">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={handleLogout} />
      <main className="flex-1 flex flex-col">
        {renderContent()}
      </main>
      <footer className="py-4 text-center text-[10px] text-slate-700 uppercase tracking-widest border-t border-white/5 bg-slate-950">
        &copy; {new Date().getFullYear()} CLIPGEN AI STUDIO • POWERED BY GEMINI 3 PRO
      </footer>
    </div>
  );
};

export default App;

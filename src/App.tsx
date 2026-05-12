/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, History as HistoryIcon, Settings as SettingsIcon } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { SessionHistory } from './components/History';
import { Settings } from './components/Settings';
import { useTracking } from './hooks/useTracking';

type View = 'dashboard' | 'history' | 'settings';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const { isActive, stats, startTracking, stopTracking } = useTracking();
  const [showSummary, setShowSummary] = useState(false);
  const [lastStats, setLastStats] = useState<any>(null);

  // Voice feedback logic
  useEffect(() => {
    if (!isActive) return;
    
    // Announce every 1km
    const km = Math.floor(stats.distance / 1000);
    if (km > 0 && stats.distance % 1000 < 10) { // Small window around the milestone
       const speech = new SpeechSynthesisUtterance(`${km} kilometer completed. Current speed ${(stats.speed * 3.6).toFixed(1)} kilometers per hour.`);
       window.speechSynthesis.speak(speech);
    }
  }, [stats.distance, isActive]);

  const handleStop = async () => {
    setLastStats({ ...stats });
    await stopTracking();
    setShowSummary(true);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-green-500/30 font-sans">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-green-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px]" />
      </div>

      <main className="relative z-10 pb-20">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Dashboard 
                isActive={isActive} 
                stats={stats} 
                onStart={startTracking} 
                onStop={handleStop}
              />
            </motion.div>
          )}
          {currentView === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <SessionHistory />
            </motion.div>
          )}
          {currentView === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Settings />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-black/50 backdrop-blur-3xl border-t border-white/5 pb-safe">
        <div className="max-w-md mx-auto flex justify-around p-3">
          <NavItem 
            active={currentView === 'dashboard'} 
            onClick={() => setCurrentView('dashboard')}
            icon={<LayoutDashboard className="w-5 h-5" />}
            label="Dash"
          />
          <NavItem 
            active={currentView === 'history'} 
            onClick={() => setCurrentView('history')}
            icon={<HistoryIcon className="w-5 h-5" />}
            label="History"
          />
          <NavItem 
            active={currentView === 'settings'} 
            onClick={() => setCurrentView('settings')}
            icon={<SettingsIcon className="w-5 h-5" />}
            label="Settings"
          />
        </div>
      </nav>

      {/* Summary Modal */}
      <AnimatePresence>
        {showSummary && lastStats && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#151619] border border-white/10 p-8 rounded-3xl max-w-sm w-full shadow-3xl text-center"
            >
              <h2 className="text-2xl font-black mb-2 uppercase tracking-tight">Great Walk!</h2>
              <p className="text-gray-500 text-sm mb-6Small font-bold">You've just crushed another session.</p>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white/5 p-4 rounded-2xl">
                   <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">Distance</p>
                   <p className="text-xl font-bold">{(lastStats.distance / 1000).toFixed(2)} km</p>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl">
                   <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">Duration</p>
                   <p className="text-xl font-bold">{Math.floor(lastStats.duration / 60)}m</p>
                </div>
              </div>

              <button 
                onClick={() => setShowSummary(false)}
                className="w-full py-4 bg-green-500 hover:bg-green-600 rounded-2xl font-bold text-black transition-transform active:scale-95"
              >
                DONE
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-green-500' : 'text-gray-500'}`}
    >
      <div className={`p-2 rounded-xl transition-colors ${active ? 'bg-green-500/10' : ''}`}>
        {icon}
      </div>
      <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}

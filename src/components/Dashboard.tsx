import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Square, Timer, MapPin, Footprints, Zap, Signal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TrackingStats } from '@/src/hooks/useTracking';
import { format } from 'date-fns';

interface DashboardProps {
  isActive: boolean;
  stats: TrackingStats;
  onStart: () => void;
  onStop: () => void;
}

export function Dashboard({ isActive, stats, onStart, onStop }: DashboardProps) {
  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
  };

  const getGpsStatus = (accuracy: number) => {
    if (accuracy === 0) return { label: 'Searching...', color: 'text-gray-400', level: 0 };
    if (accuracy < 8) return { label: 'Excellent', color: 'text-green-500', level: 3 };
    if (accuracy < 20) return { label: 'Good', color: 'text-yellow-500', level: 2 };
    return { label: 'Weak', color: 'text-red-500', level: 1 };
  };

  const gpsStatus = getGpsStatus(stats.gpsAccuracy);
  const pedometerOnly = localStorage.getItem('pedometerOnly') === 'true';

  return (
    <div className="flex flex-col gap-6 p-6 max-w-2xl mx-auto w-full pb-24">
      {/* Principal Stat */}
      <motion.div 
        layout
        className="text-center py-12 flex flex-col items-center"
      >
        <span className="text-sm font-medium uppercase tracking-[0.2em] text-gray-500 mb-2">
          {pedometerOnly ? 'Pedometer Distance' : 'GPS Distance'}
        </span>
        <div className="flex items-baseline gap-2">
          <motion.h1 
            key={stats.distance}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-8xl font-black tracking-tighter tabular-nums"
          >
            {(stats.distance / 1000).toFixed(2)}
          </motion.h1>
          <span className="text-2xl font-bold text-gray-400">KM</span>
        </div>
      </motion.div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          icon={<Timer className="w-4 h-4" />} 
          label="Duration" 
          value={formatDuration(stats.duration)} 
        />
        <StatCard 
          icon={<Footprints className="w-4 h-4" />} 
          label="Steps" 
          value={stats.steps.toLocaleString()} 
        />
        <StatCard 
          icon={<Zap className="w-4 h-4" />} 
          label="Speed" 
          value={`${(stats.speed * 3.6).toFixed(1)}`} 
          unit="km/h"
        />
        <Card className="p-4 bg-white/5 border-white/10 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2 text-gray-500">
            {pedometerOnly ? <Footprints className="w-4 h-4" /> : <Signal className="w-4 h-4" />}
            <span className="text-[10px] font-bold uppercase tracking-widest">
              {pedometerOnly ? 'Pedometer' : 'GPS Signal'}
            </span>
          </div>
          {pedometerOnly ? (
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
               <span className="text-xl font-bold text-blue-500">ACTIVE</span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-end gap-0.5 h-6">
                {[1, 2, 3].map((step) => (
                  <div 
                    key={step} 
                    className={`w-1 rounded-sm transition-all duration-300 ${
                      gpsStatus.level >= step 
                        ? gpsStatus.color.replace('text-', 'bg-') 
                        : 'bg-white/10 h-1/3'
                    }`}
                    style={{ height: `${step * 33}%` }}
                  />
                ))}
              </div>
              <span className={`text-xl font-bold ${gpsStatus.color}`}>{gpsStatus.label}</span>
            </div>
          )}
        </Card>
      </div>


      {/* Controls */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-white/10 backdrop-blur-xl p-4 rounded-full border border-white/20 shadow-2xl z-50">
        <AnimatePresence mode="wait">
          {!isActive ? (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Button 
                onClick={onStart}
                className="w-20 h-20 rounded-full bg-green-500 hover:bg-green-600 shadow-lg shadow-green-500/20"
              >
                <Play className="w-8 h-8 fill-white" />
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="stop"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Button 
                onClick={onStop}
                variant="destructive"
                className="w-20 h-20 rounded-full shadow-lg shadow-red-500/20"
              >
                <Square className="w-8 h-8 fill-white" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, unit, valueClassName }: { icon: React.ReactNode, label: string, value: string, unit?: string, valueClassName?: string }) {
  return (
    <Card className="p-4 bg-white/5 border-white/10 backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-2 text-gray-500">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`text-2xl font-bold tabular-nums ${valueClassName || ''}`}>{value}</span>
        {unit && <span className="text-xs font-medium text-gray-400 uppercase">{unit}</span>}
      </div>
    </Card>
  );
}

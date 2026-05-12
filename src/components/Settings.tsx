import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Volume2, Moon, Ruler, Info, ShieldCheck, Zap } from 'lucide-react';
import React, { useState } from 'react';

export function Settings() {
  const [voice, setVoice] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [pedometerOnly, setPedometerOnly] = useState(localStorage.getItem('pedometerOnly') === 'true');
  const [stride, setStride] = useState(localStorage.getItem('strideLength') || '0.78');

  const handlePedometerToggle = (val: boolean) => {
    setPedometerOnly(val);
    localStorage.setItem('pedometerOnly', val.toString());
  };

  const handleStrideChange = () => {
    const val = prompt('Enter stride length in meters (e.g. 0.78):', stride);
    if (val && !isNaN(parseFloat(val))) {
      setStride(val);
      localStorage.setItem('strideLength', val);
    }
  };

  return (
    <div className="p-6 flex flex-col gap-6 max-w-2xl mx-auto w-full pb-24">
      <h2 className="text-xl font-bold">Preferences</h2>
      
      <section className="space-y-4">
        <SettingItem 
          icon={<Volume2 className="w-5 h-5" />} 
          title="Voice Feedback" 
          description="Announce interval distance and speed"
          checked={voice}
          onChange={setVoice}
        />
        <SettingItem 
          icon={<Zap className="w-5 h-5" />} 
          title="Pedometer-Only Mode" 
          description="Track without GPS (for indoors)"
          checked={pedometerOnly}
          onChange={handlePedometerToggle}
        />
        <SettingItem 
          icon={<Moon className="w-5 h-5" />} 
          title="Dark Mode" 
          description="High contrast theme for readability"
          checked={darkMode}
          onChange={setDarkMode}
        />
      </section>

      <section className="space-y-4 pt-4">
         <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Body Stats</h3>
         <Card 
            onClick={handleStrideChange}
            className="p-4 bg-white/5 border-white/10 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-transform"
         >
            <div className="flex items-center gap-3">
              <Ruler className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-bold">Stride Length</p>
                <p className="text-[10px] text-gray-500 italic">Used for distance calculation in Pedometer mode</p>
              </div>
            </div>
            <div className="text-lg font-bold">{stride}m</div>
         </Card>
      </section>

      <section className="space-y-4 pt-4 text-center opacity-50">
        <div className="flex flex-col items-center gap-2">
          <Info className="w-5 h-5" />
          <p className="text-xs">WalkMeter Offline v1.0.0</p>
          <p className="text-[10px]">Fully Offline | Safe & Private</p>
        </div>
      </section>
    </div>
  );
}

function SettingItem({ icon, title, description, checked, onChange }: any) {
  return (
    <Card className="p-4 bg-white/5 border-white/10 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white/5 rounded-lg">
          {icon}
        </div>
        <div>
          <p className="text-sm font-bold">{title}</p>
          <p className="text-[10px] text-gray-500">{description}</p>
        </div>
      </div>
      <div 
        onClick={() => onChange(!checked)}
        className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 cursor-pointer ${checked ? 'bg-green-500' : 'bg-gray-700'}`}
      >
        <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${checked ? 'translate-x-6' : 'translate-x-0'}`} />
      </div>
    </Card>
  );
}

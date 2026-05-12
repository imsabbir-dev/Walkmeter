import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/src/lib/db';
import { Card } from '@/components/ui/card';
import { format } from 'date-fns';
import { Footprints, MapPin, Calendar, Clock, Zap } from 'lucide-react';
import { motion } from 'motion/react';

export function SessionHistory() {
  const sessions = useLiveQuery(
    () => db.sessions.orderBy('startTime').reverse().toArray()
  );

  if (!sessions) return null;

  return (
    <div className="p-6 flex flex-col gap-4 max-w-2xl mx-auto w-full pb-24">
      <h2 className="text-xl font-bold mb-2">Activities</h2>
      {sessions.length === 0 ? (
        <div className="py-20 text-center text-gray-500">
          <Footprints className="w-12 h-12 mx-auto mb-4 opacity-10" />
          <p>No walks recorded yet. Start moving!</p>
        </div>
      ) : (
        sessions.map((session, index) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="p-4 bg-white/5 border-white/10 overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                    <Calendar className="w-3 h-3" />
                    {format(session.startTime, 'PPP')}
                  </div>
                  <h3 className="text-lg font-bold">
                    {(session.distance / 1000).toFixed(2)} <span className="text-sm font-medium text-gray-400">km</span>
                  </h3>
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-2 text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                    <Clock className="w-3 h-3" />
                    {Math.floor(session.duration / 60)}m {session.duration % 60}s
                  </div>
                  <div className="text-xs font-bold text-green-500 uppercase tracking-tighter">
                    {session.calories} kcal
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Footprints className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Steps</div>
                    <div className="text-sm font-bold">{session.steps.toLocaleString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/10 rounded-lg">
                    <Zap className="w-4 h-4 text-orange-500" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Avg Speed</div>
                    <div className="text-sm font-bold">{(session.avgSpeed * 3.6).toFixed(1)} km/h</div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))
      )}
    </div>
  );
}

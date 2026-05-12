import { useState, useEffect, useRef, useCallback } from 'react';
import { db, WalkingSession } from '@/src/lib/db';

const HAVERSINE_R = 6371e3; // Earth radius in meters

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return HAVERSINE_R * c;
}

export interface TrackingStats {
  distance: number;
  steps: number;
  duration: number;
  speed: number;
  avgSpeed: number;
  gpsAccuracy: number;
}

export function useTracking() {
  const [isActive, setIsActive] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [stats, setStats] = useState<TrackingStats>({
    distance: 0,
    steps: 0,
    duration: 0,
    speed: 0,
    avgSpeed: 0,
    gpsAccuracy: 0,
  });

  const pedometerOnly = localStorage.getItem('pedometerOnly') === 'true';
  const strideLength = parseFloat(localStorage.getItem('strideLength') || '0.78');

  const lastPosition = useRef<GeolocationCoordinates | null>(null);
  const watchId = useRef<number | null>(null);
  const startTime = useRef<number | null>(null);
  const timerInterval = useRef<NodeJS.Timeout | null>(null);
  
  // Step Counter logic
  const threshold = 12.5; 
  const lastStepTime = useRef(0);

  const startTracking = useCallback(async () => {
    const sessionId = await db.sessions.add({
      startTime: Date.now(),
      duration: 0,
      distance: 0,
      steps: 0,
      avgSpeed: 0,
      calories: 0,
      isActive: true,
    });

    setCurrentSessionId(sessionId as number);
    setIsActive(true);
    startTime.current = Date.now();

    // Start Location Tracking (Only if not in pedometer mode)
    if ("geolocation" in navigator && !pedometerOnly) {
      watchId.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy, speed } = position.coords;
          
          setStats(prev => {
            let newDistance = prev.distance;
            if (lastPosition.current && accuracy < 30) {
                const stepDist = calculateDistance(
                  lastPosition.current.latitude,
                  lastPosition.current.longitude,
                  latitude,
                  longitude
                );
                if (stepDist > (accuracy / 2)) {
                  newDistance += stepDist;
                }
            }
            lastPosition.current = position.coords;
            
            db.locationPoints.add({
              sessionId: sessionId as number,
              latitude,
              longitude,
              accuracy,
              timestamp: Date.now()
            });

            return {
              ...prev,
              distance: newDistance,
              gpsAccuracy: accuracy,
              speed: speed || 0,
              avgSpeed: newDistance / ((Date.now() - (startTime.current || Date.now())) / 1000)
            };
          });
        },
        (error) => console.error(error),
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 5000 }
      );
    }

    // Start Step Counting
    const handleMotion = (event: DeviceMotionEvent) => {
      const accel = event.accelerationIncludingGravity;
      if (!accel) return;

      const total = Math.sqrt(
        (accel.x || 0) ** 2 + 
        (accel.y || 0) ** 2 + 
        (accel.z || 0) ** 2
      );

      const now = Date.now();
      if (total > threshold && now - lastStepTime.current > 320) {
        setStats(prev => {
          const newSteps = prev.steps + 1;
          // If pedometer only, calculate distance from steps
          let newDistance = prev.distance;
          if (pedometerOnly) {
            newDistance = newSteps * strideLength;
          }
          
          return { 
            ...prev, 
            steps: newSteps,
            distance: newDistance,
            avgSpeed: newDistance / ((Date.now() - (startTime.current || Date.now())) / 1000)
          };
        });
        lastStepTime.current = now;
      }
    };

    window.addEventListener('devicemotion', handleMotion);

    // Timer
    timerInterval.current = setInterval(() => {
      setStats(prev => ({ ...prev, duration: Math.floor((Date.now() - (startTime.current || Date.now())) / 1000) }));
    }, 1000);

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, []);

  const stopTracking = useCallback(async () => {
    if (watchId.current) navigator.geolocation.clearWatch(watchId.current);
    if (timerInterval.current) clearInterval(timerInterval.current);
    
    if (currentSessionId) {
      await db.sessions.update(currentSessionId, {
        endTime: Date.now(),
        isActive: false,
        distance: stats.distance,
        steps: stats.steps,
        duration: stats.duration,
        avgSpeed: stats.avgSpeed,
        calories: Math.floor(stats.distance * 0.05) // Rough estimate
      });
    }

    setIsActive(false);
    setCurrentSessionId(null);
    setStats({
      distance: 0,
      steps: 0,
      duration: 0,
      speed: 0,
      avgSpeed: 0,
      gpsAccuracy: 0,
    });
    lastPosition.current = null;
  }, [currentSessionId, stats]);

  return {
    isActive,
    stats,
    startTracking,
    stopTracking
  };
}

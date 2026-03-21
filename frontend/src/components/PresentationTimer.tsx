import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Clock, Settings } from 'lucide-react';

export default function PresentationTimer({ 
  isRunning, 
  onStart, 
  onPause, 
  onReset, 
  initialTime = 0,
  targetTime = 0 
}) {
  const [time, setTime] = useState(initialTime);
  const [running, setRunning] = useState(isRunning);

  useEffect(() => {
    let interval;
    if (running && time < 36000) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    setTime(initialTime);
  }, [initialTime]);

  useEffect(() => {
    setRunning(isRunning);
  }, [isRunning]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (targetTime > 0 && time > targetTime) {
      return 'text-red-400';
    }
    if (targetTime > 0 && time > targetTime * 0.9) {
      return 'text-yellow-400';
    }
    return 'text-white';
  };

  const getProgressPercentage = () => {
    if (targetTime === 0) return 0;
    return Math.min((time / targetTime) * 100, 100);
  };

  const handleStart = () => {
    setRunning(true);
    onStart?.();
  };

  const handlePause = () => {
    setRunning(false);
    onPause?.();
  };

  const handleReset = () => {
    setTime(0);
    setRunning(false);
    onReset?.();
  };

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-gray-900/90 backdrop-blur-sm rounded-2xl p-4 border border-white/10 shadow-xl"
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <svg className="w-20 h-20 -rotate-90">
            <circle
              cx="40"
              cy="40"
              r="35"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="6"
            />
            <circle
              cx="40"
              cy="40"
              r="35"
              fill="none"
              stroke={targetTime > 0 && time > targetTime ? '#ef4444' : '#6366f1'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 35}`}
              strokeDashoffset={`${2 * Math.PI * 35 * (1 - getProgressPercentage() / 100)}`}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <Clock className="w-6 h-6 text-white/40" />
          </div>
        </div>

        <div className="flex-1">
          <div className={`text-3xl font-mono font-bold ${getTimeColor()}`}>
            {formatTime(time)}
          </div>
          {targetTime > 0 && (
            <div className="text-sm text-white/60 mt-1">
              Target: {formatTime(targetTime)}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {running ? (
            <button
              onClick={handlePause}
              className="p-2 bg-yellow-500 rounded-lg hover:bg-yellow-600 transition-colors"
              title="Pause"
            >
              <Pause className="w-5 h-5 text-black" />
            </button>
          ) : (
            <button
              onClick={handleStart}
              className="p-2 bg-green-500 rounded-lg hover:bg-green-600 transition-colors"
              title="Start"
            >
              <Play className="w-5 h-5 text-black" />
            </button>
          )}
          <button
            onClick={handleReset}
            className="p-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            title="Reset"
          >
            <RotateCcw className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {time > 0 && (
        <div className="mt-4 flex items-center justify-between text-xs text-white/60">
          <span>Elapsed</span>
          <div className="flex-1 mx-3 h-1 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${
                targetTime > 0 && time > targetTime ? 'bg-red-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${getProgressPercentage()}%` }}
            />
          </div>
          {targetTime > 0 && <span>Target</span>}
        </div>
      )}
    </motion.div>
  );
}

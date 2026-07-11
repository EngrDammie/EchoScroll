import { useEffect, useState } from 'react';
import { X, Mic, Gauge, Music } from 'lucide-react';

export default function SettingsModal({
  open,
  onClose,
  voices,
  voiceURI,
  onVoiceChange,
  rate,
  onRateChange,
  pitch,
  onPitchChange,
}) {
  const [localRate, setLocalRate] = useState(rate);
  const [localPitch, setLocalPitch] = useState(pitch);

  useEffect(() => {
    setLocalRate(rate);
    setLocalPitch(pitch);
  }, [rate, pitch, open]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onRateChange(localRate);
    }, 150);
    return () => clearTimeout(timer);
  }, [localRate, onRateChange]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onPitchChange(localPitch);
    }, 150);
    return () => clearTimeout(timer);
  }, [localPitch, onPitchChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md glass rounded-2xl p-6 shadow-2xl border border-zinc-700/30 max-h-[80vh] overflow-y-auto scrollbar-thin">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-zinc-100">Settings</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/60 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Mic className="w-4 h-4 text-violet-400" />
              <span className="text-sm font-medium text-zinc-300">Voice</span>
            </div>
            <select
              value={voiceURI}
              onChange={(e) => onVoiceChange(e.target.value)}
              className="w-full bg-zinc-800/80 border border-zinc-700/50 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 appearance-none cursor-pointer"
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-violet-400" />
                <span className="text-sm font-medium text-zinc-300">Speed</span>
              </div>
              <span className="text-xs text-zinc-500 tabular-nums">{localRate.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={localRate}
              onChange={(e) => setLocalRate(parseFloat(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-zinc-600 mt-1">
              <span>0.5x</span>
              <span>2x</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-violet-400" />
                <span className="text-sm font-medium text-zinc-300">Pitch</span>
              </div>
              <span className="text-xs text-zinc-500 tabular-nums">{localPitch.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={localPitch}
              onChange={(e) => setLocalPitch(parseFloat(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-zinc-600 mt-1">
              <span>0.5</span>
              <span>2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

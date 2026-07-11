import { Play, Pause, Square, SkipBack, SkipForward, Settings } from 'lucide-react';

export default function PlayerBar({
  playbackState,
  progress,
  fileName,
  currentIndex,
  sentences,
  onPlay,
  onPause,
  onStop,
  onNext,
  onPrev,
  onOpenSettings,
}) {
  const isStopped = playbackState === 'stopped';
  const hasDoc = sentences.length > 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div className="mx-auto max-w-5xl px-4 pb-4">
        <div className="glass rounded-2xl px-5 py-4 shadow-2xl shadow-violet-500/5">

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="hidden sm:block w-10 h-10 rounded-xl bg-zinc-800/80 border border-zinc-700/40 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-violet-400">
                  {hasDoc ? (currentIndex + 1).toString().padStart(2, '0') : '--'}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-200 truncate">
                  {fileName || 'No document loaded'}
                </p>
                <p className="text-xs text-zinc-500">
                  {hasDoc
                    ? `${Math.min(currentIndex + 1, sentences.length)} / ${sentences.length} sentences`
                    : 'Upload a file to begin'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={onPrev}
                disabled={!hasDoc}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 disabled:opacity-30 disabled:pointer-events-none transition-all"
                title="Previous sentence"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              {playbackState === 'playing' ? (
                <button
                  onClick={onPause}
                  className="p-3 rounded-xl bg-violet-600/90 text-white hover:bg-violet-500 transition-all shadow-lg shadow-violet-500/20"
                  title="Pause"
                >
                  <Pause className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={onPlay}
                  disabled={!hasDoc}
                  className="p-3 rounded-xl bg-violet-600/90 text-white hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 transition-all shadow-lg shadow-violet-500/20 disabled:shadow-none"
                  title={playbackState === 'paused' ? 'Resume' : 'Play'}
                >
                  <Play className="w-5 h-5" />
                </button>
              )}

              <button
                onClick={onStop}
                disabled={isStopped || !hasDoc}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 disabled:opacity-30 disabled:pointer-events-none transition-all"
                title="Stop"
              >
                <Square className="w-4 h-4" />
              </button>

              <button
                onClick={onNext}
                disabled={!hasDoc}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 disabled:opacity-30 disabled:pointer-events-none transition-all"
                title="Next sentence"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={onOpenSettings}
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/60 transition-all"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { BookOpen } from 'lucide-react';

export default function Teleprompter({ sentences, currentIndex }) {
  const containerRef = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      const container = containerRef.current;
      const el = activeRef.current;
      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const offset = elRect.top - containerRect.top - containerRect.height / 2 + elRect.height / 2;
      container.scrollBy({ top: offset, behavior: 'smooth' });
    }
  }, [currentIndex]);

  if (!sentences || sentences.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-zinc-600 gap-3">
        <BookOpen className="w-10 h-10" />
        <p className="text-sm">No document loaded</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative mx-auto max-w-3xl h-[60vh] overflow-y-auto px-6 py-8 scrollbar-thin"
    >
      <div className="space-y-3">
        {sentences.map((sentence, idx) => {
          if (!sentence || sentence.trim().length === 0) {
            return (
              <div key={idx} className="h-3" />
            );
          }

          const isActive = idx === currentIndex;
          const isPast = idx < currentIndex;
          const isFuture = idx > currentIndex;

          let className = 'transition-all duration-500 ease-out leading-relaxed text-lg';

          if (isActive) {
            className += ' text-zinc-100 neon-glow scale-[1.02]';
          } else if (isPast) {
            className += ' text-zinc-600';
          } else {
            className += ' text-zinc-600/40';
          }

          return (
            <p
              key={idx}
              ref={isActive ? activeRef : null}
              className={className}
            >
              {sentence}
            </p>
          );
        })}
      </div>
    </div>
  );
}

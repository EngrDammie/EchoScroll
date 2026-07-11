import { useState, useCallback, useEffect, useRef } from 'react';
import useTTS from './hooks/useTTS';
import DropZone from './components/DropZone';
import Teleprompter from './components/Teleprompter';
import PlayerBar from './components/PlayerBar';
import SettingsModal from './components/SettingsModal';
import { useLocalStorage } from './hooks/useLocalStorage';

function computeFileHash(text) {
  let hash = 0;
  for (let i = 0; i < Math.min(text.length, 1000); i++) {
    const chr = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return hash.toString(36);
}

export default function App() {
  const tts = useTTS();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [bookmark, setBookmark] = useLocalStorage('echoscroll_bookmark', null);
  const docTextRef = useRef('');

  const hasRestored = useRef(false);

  useEffect(() => {
    if (hasRestored.current) return;
    if (!bookmark) return;

    const tryRestore = () => {
      const text = bookmark.text;
      if (!text) return;
      const restore = window.confirm(
        `Resume reading "${bookmark.fileName}" from where you left off?`
      );
      if (restore) {
        docTextRef.current = text;
        tts.loadDocument(text, bookmark.fileName);
        setTimeout(() => {
          tts.setCurrentIndex(bookmark.currentIndex);
        }, 50);
      }
    };

    if (document.readyState === 'complete') {
      tryRestore();
    } else {
      window.addEventListener('load', tryRestore);
    }

    hasRestored.current = true;
  }, []);

  useEffect(() => {
    if (tts.sentences.length > 0 && tts.currentIndex > 0) {
      const current = bookmark;
      setBookmark({
        text: docTextRef.current || (current ? current.text : ''),
        fileName: tts.fileName,
        currentIndex: tts.currentIndex,
      });
    }
  }, [tts.currentIndex, tts.sentences.length, tts.fileName, setBookmark]);

  const handleFileLoad = useCallback(
    (text, name) => {
      docTextRef.current = text;
      setBookmark({
        text,
        fileName: name,
        currentIndex: 0,
      });
      tts.loadDocument(text, name);
    },
    [tts, setBookmark]
  );

  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100 pb-28">
      <header className="sticky top-0 z-40 glass-light border-b border-zinc-800/40">
        <div className="mx-auto max-w-5xl px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <span className="text-sm font-bold text-white">E</span>
            </div>
            <span className="text-base font-semibold tracking-tight text-zinc-100">
              EchoScroll
            </span>
          </div>
          <span className="text-[11px] text-zinc-600 tracking-widest uppercase">
            Document &rarr; Speech
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-8">
        {tts.sentences.length === 0 ? (
          <DropZone onFileLoad={handleFileLoad} />
        ) : (
          <Teleprompter
            sentences={tts.sentences}
            currentIndex={tts.currentIndex}
          />
        )}
      </main>

      <PlayerBar
        playbackState={tts.playbackState}
        progress={tts.progress}
        fileName={tts.fileName}
        currentIndex={tts.currentIndex}
        sentences={tts.sentences}
        onPlay={tts.play}
        onPause={tts.pause}
        onStop={tts.stop}
        onNext={tts.nextSentence}
        onPrev={tts.prevSentence}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        voices={tts.voices}
        voiceURI={tts.voiceURI}
        onVoiceChange={tts.setVoiceURI}
        rate={tts.rate}
        onRateChange={tts.setRate}
        pitch={tts.pitch}
        onPitchChange={tts.setPitch}
      />
    </div>
  );
}

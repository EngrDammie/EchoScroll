import { useState, useCallback, useRef } from 'react';
import { Upload, FileText, File } from 'lucide-react';

export default function DropZone({ onFileLoad }) {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const handleFile = useCallback(async (file) => {
    setError(null);
    setLoading(true);
    try {
      const { parseFile } = await import('../utils/documentParser');
      const text = await parseFile(file);
      onFileLoad(text, file.name);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [onFileLoad]);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setDragging(false), []);

  const onClick = useCallback(() => inputRef.current?.click(), []);

  const onInputChange = useCallback(
    (e) => {
      const file = e.target.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={onClick}
        className={`
          relative w-full max-w-2xl cursor-pointer rounded-3xl border-2 border-dashed
          transition-all duration-300 ease-out
          ${
            dragging
              ? 'border-violet-400 bg-violet-500/10 scale-[1.02]'
              : 'border-zinc-700/60 bg-zinc-900/40 hover:border-zinc-500/60 hover:bg-zinc-800/40'
          }
          ${loading ? 'pointer-events-none opacity-60' : ''}
          p-16 text-center
        `}
      >
        <div className="flex flex-col items-center gap-5">
          {loading ? (
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-2 border-zinc-600 border-t-violet-400 animate-spin" />
            </div>
          ) : (
            <>
              <div className="relative">
                <div className="absolute inset-0 bg-violet-500/20 blur-2xl rounded-full" />
                <div className="relative w-16 h-16 rounded-2xl bg-zinc-800/80 border border-zinc-700/50 flex items-center justify-center">
                  <Upload className="w-7 h-7 text-violet-400" />
                </div>
              </div>

              <div>
                <p className="text-xl font-semibold text-zinc-100">
                  Drop your document here
                </p>
                <p className="mt-1.5 text-sm text-zinc-500">
                  or click to browse &mdash; .txt or .pdf
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs text-zinc-600">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> TXT
                </span>
                <span className="w-px h-3 bg-zinc-700" />
                <span className="flex items-center gap-1.5">
                  <File className="w-3.5 h-3.5" /> PDF
                </span>
              </div>
            </>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".txt,.pdf"
          className="hidden"
          onChange={onInputChange}
        />
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}

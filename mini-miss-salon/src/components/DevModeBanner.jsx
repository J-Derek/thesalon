import { useState } from 'react';
import { Info, X } from 'lucide-react';
import { runtimeEnv } from '../config/env';

const DevModeBanner = () => {
  const [dismissed, setDismissed] = useState(false);

  // Only surface on local dev server when Firebase keys are absent
  if (!import.meta.env.DEV || runtimeEnv.mode !== 'local-fallback' || dismissed) {
    return null;
  }

  return (
    <div
      role="status"
      className="fixed bottom-6 left-5 z-[9990] max-w-xs sm:max-w-sm bg-ink-surface text-white px-4 py-3 rounded-2xl shadow-xl border border-gold-light/25 flex items-start gap-3 text-xs leading-relaxed"
    >
      <Info className="w-4 h-4 text-gold-light shrink-0 mt-0.5" aria-hidden="true" />
      <p className="flex-1 text-white/90">
        <strong className="text-gold-light font-semibold">Local preview mode:</strong> Bookings &amp;
        edits persist in this browser until Firebase keys are added (see{' '}
        <code className="text-white font-mono">CONNECT_KEYS.md</code>).
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss local preview notice"
        className="text-white/70 hover:text-white p-0.5 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default DevModeBanner;

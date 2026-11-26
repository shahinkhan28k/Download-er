import React, { useEffect, useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import { isNativeCapacitorApp } from '../config/apiBase';
import {
  ADMOB_TEST_BANNER_ID,
  hideExperimentalBanner,
  showExperimentalBanner,
} from '../services/admobService';

export const AdMobTestBanner: React.FC = () => {
  const isNative = isNativeCapacitorApp();
  const [dismissed, setDismissed] = useState(false);
  const [nativeActive, setNativeActive] = useState(false);

  useEffect(() => {
    if (!isNative || dismissed) return;
    let mounted = true;
    void showExperimentalBanner().then((ok) => {
      if (mounted) setNativeActive(ok);
    });
    return () => {
      mounted = false;
      void hideExperimentalBanner();
    };
  }, [dismissed, isNative]);

  if (dismissed) return null;

  if (isNative) {
    return nativeActive ? <div aria-hidden="true" className="h-[64px]" /> : null;
  }

  return (
    <aside
      aria-label="AdMob experimental test advertisement"
      className="relative z-10 rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] px-4 py-3 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-[#FFD21F]/15 text-[#B45309] dark:text-[#FFD21F] flex items-center justify-center shrink-0">
          <Megaphone className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-[#FFD21F] text-[#121212] text-[10px] font-bold uppercase tracking-wide">
              Ad · Test
            </span>
            <p className="text-xs font-semibold text-stone-900 dark:text-white truncate">
              Google AdMob Experimental Banner
            </p>
          </div>
          <p className="text-[11px] font-mono-nums text-stone-500 dark:text-[#999999] truncate mt-0.5">
            Test Unit: {ADMOB_TEST_BANNER_ID}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-white shrink-0"
        aria-label="Hide test ad banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </aside>
  );
};

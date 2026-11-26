import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
} from '@capacitor-community/admob';
import { isNativeCapacitorApp } from '../config/apiBase';

// Official Google AdMob Test Ad Unit IDs (safe for experimental testing)
export const ADMOB_TEST_BANNER_ID = 'ca-app-pub-3940256099942544/6300978111';
export const ADMOB_TEST_INTERSTITIAL_ID = 'ca-app-pub-3940256099942544/1033173712';

let initialized = false;

export async function ensureAdMobInitialized(): Promise<boolean> {
  if (!isNativeCapacitorApp()) return false;
  if (initialized) return true;
  try {
    await AdMob.initialize({
      initializeForTesting: true,
    });
    initialized = true;
    return true;
  } catch {
    return false;
  }
}

export async function showExperimentalBanner(): Promise<boolean> {
  const ready = await ensureAdMobInitialized();
  if (!ready) return false;
  try {
    await AdMob.showBanner({
      adId: ADMOB_TEST_BANNER_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 68,
      isTesting: true,
    });
    return true;
  } catch {
    return false;
  }
}

export async function hideExperimentalBanner(): Promise<void> {
  if (!isNativeCapacitorApp() || !initialized) return;
  try {
    await AdMob.hideBanner();
  } catch {
    // Ignore cleanup errors
  }
}

export async function showExperimentalInterstitial(): Promise<boolean> {
  const ready = await ensureAdMobInitialized();
  if (!ready) return false;
  try {
    await AdMob.prepareInterstitial({
      adId: ADMOB_TEST_INTERSTITIAL_ID,
      isTesting: true,
    });
    await AdMob.showInterstitial();
    return true;
  } catch {
    return false;
  }
}

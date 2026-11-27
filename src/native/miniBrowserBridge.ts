import { registerPlugin } from '@capacitor/core';
import { isNativeCapacitorApp } from '../config/apiBase';

export interface MiniBrowserResult {
  action: 'inspect' | 'closed';
  pageUrl?: string;
  pageTitle?: string;
  detectedMediaUrls?: string[];
}

interface MiniBrowserPlugin {
  open(options: { url: string }): Promise<MiniBrowserResult>;
}

const MiniBrowserNative = registerPlugin<MiniBrowserPlugin>('MiniBrowser');

export function supportsNativeMiniBrowser(): boolean {
  return isNativeCapacitorApp();
}

export async function openNativeMiniBrowser(url: string): Promise<MiniBrowserResult> {
  if (!isNativeCapacitorApp()) {
    return { action: 'closed' };
  }
  return MiniBrowserNative.open({ url });
}

import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.flashdown.app',
  appName: 'FlashDown',
  webDir: 'dist',
  backgroundColor: '#121212',
  server: {
    androidScheme: 'https',
    hostname: 'localhost',
    allowNavigation: [
      '*.run.app',
      '*.a.run.app',
      '*.web.app',
      '*.firebaseapp.com',
      'accounts.google.com',
      '*.googleapis.com',
      '*',
    ],
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;

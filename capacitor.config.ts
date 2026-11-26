import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.flashdown.app',
  appName: 'FlashDown',
  webDir: 'dist',
  backgroundColor: '#121212',
  server: {
    url: 'https://ais-pre-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app',
    cleartext: false,
    androidScheme: 'https',
    hostname: 'localhost',
    allowNavigation: [
      'ais-pre-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app',
      'ais-dev-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app',
      'accounts.google.com',
      '*.firebaseapp.com',
      '*.googleapis.com',
    ],
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;

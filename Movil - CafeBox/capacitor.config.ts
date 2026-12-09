import type { CapacitorConfig } from '@capacitor/cli';

const configuracion: CapacitorConfig = {
  appId: 'mx.cafebox.repartidor',
  appName: 'CafeBox Repartidor',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
  },
  server: {
    androidScheme: 'http',
    cleartext: true,
  },
};

export default configuracion;

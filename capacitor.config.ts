import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.fitnessdiet.app',
  appName: '练了吗',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#FF6B35',
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#171717'
    }
  }
}

export default config

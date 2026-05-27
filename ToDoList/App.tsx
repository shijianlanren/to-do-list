/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import { storage, StoredUser } from './src/utils/storage';
import dailyNotificationService from './src/services/dailyNotificationService';
import notificationService from './src/services/notificationService';

// Android emulator: 10.0.2.2 = host machine localhost
const backendBaseUrl = 'http://10.0.2.2:8080';

type Screen = 'login' | 'register' | 'home';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loading: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const hasPermission = await notificationService.checkPermissions();
        if (!hasPermission) {
          await notificationService.requestPermissions();
        }

        const storedUser = await storage.getUser();
        if (storedUser) {
          setCurrentUser(storedUser);
          setScreen('home');
          dailyNotificationService.initialize(backendBaseUrl);
        }
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsLoading(false);
      }
    };
    initializeApp();
  }, []);

  const handleLoginSuccess = async (user: StoredUser) => {
    setCurrentUser(user);
    setScreen('home');
    await storage.saveUser(user);
    dailyNotificationService.initialize(backendBaseUrl);
  };

  const handleLogout = async () => {
    await storage.removeUser();
    setCurrentUser(null);
    setScreen('login');
  };

  const goToRegister = () => setScreen('register');
  const goToLogin = () => setScreen('login');

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loading]}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      {screen === 'login' && (
        <LoginScreen
          backendBaseUrl={backendBaseUrl}
          onLoginSuccess={handleLoginSuccess}
          onGoRegister={goToRegister}
        />
      )}
      {screen === 'register' && (
        <RegisterScreen
          backendBaseUrl={backendBaseUrl}
          onGoLogin={goToLogin}
        />
      )}
      {screen === 'home' && (
        <HomeScreen
          user={currentUser}
          backendBaseUrl={backendBaseUrl}
          onLogout={handleLogout}
          onUserUpdate={setCurrentUser}
        />
      )}
    </SafeAreaView>
  );
}

export default App;

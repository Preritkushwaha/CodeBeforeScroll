/**
 * CodeBeforeScroll
 * Block social media until you solve a LeetCode problem.
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppNavigator } from './src/navigation';
import { OnboardingScreen } from './src/screens';
import { LeetCodeProvider } from './src/store';
import { ErrorBoundary } from './src/components';
import { Colors } from './src/theme';

function App(): React.JSX.Element {
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      const completed = await AsyncStorage.getItem('onboarding_complete');
      setShowOnboarding(completed !== 'true');
    } catch {
      setShowOnboarding(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
  };

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor={Colors.background}
        />
      </SafeAreaProvider>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <LeetCodeProvider>
          <StatusBar
            barStyle="light-content"
            backgroundColor={Colors.background}
          />
          {showOnboarding ? (
            <OnboardingScreen onComplete={handleOnboardingComplete} />
          ) : (
            <AppNavigator />
          )}
        </LeetCodeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

export default App;

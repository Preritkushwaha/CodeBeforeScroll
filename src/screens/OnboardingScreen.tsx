/**
 * OnboardingScreen - Multi-step onboarding with premium UI
 */

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Animated,
  StatusBar,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ListRenderItem,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Typography } from '../theme';

const { width, height } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
}

const slides: OnboardingSlide[] = [
  {
    id: '1',
    emoji: '🧠',
    title: 'Code First,\nScroll Later',
    subtitle: 'BUILD THE HABIT',
    description:
      'CodeBeforeScroll blocks distracting apps until you solve a coding challenge. Build discipline, one problem at a time.',
  },
  {
    id: '2',
    emoji: '🔒',
    title: 'Smart App\nBlocking',
    subtitle: 'FOCUS MODE',
    description:
      'Instagram, YouTube, WhatsApp — locked until you prove your skills. Solve a LeetCode problem to unlock access.',
  },
  {
    id: '3',
    emoji: '⏱️',
    title: 'Timed\nAccess',
    subtitle: 'CONTROLLED USAGE',
    description:
      'After solving, choose how long to unlock: 5, 10, or 20 minutes. When time expires, apps lock again.',
  },
  {
    id: '4',
    emoji: '📊',
    title: 'Track Your\nProgress',
    subtitle: 'ANALYTICS',
    description:
      'See your daily streaks, problems solved, difficulty distribution, and more on your personal dashboard.',
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const goToNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      completeOnboarding();
    }
  };

  const completeOnboarding = async () => {
    await AsyncStorage.setItem('onboarding_complete', 'true');
    onComplete();
  };

  const renderSlide: ListRenderItem<OnboardingSlide> = ({ item, index }) => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];
    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.7, 1, 0.7],
      extrapolate: 'clamp',
    });
    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0, 1, 0],
      extrapolate: 'clamp',
    });
    const translateY = scrollX.interpolate({
      inputRange,
      outputRange: [40, 0, 40],
      extrapolate: 'clamp',
    });

    return (
      <View style={styles.slide}>
        <Animated.View
          style={[
            styles.emojiContainer,
            { transform: [{ scale }], opacity },
          ]}>
          <Text style={styles.emoji}>{item.emoji}</Text>
        </Animated.View>
        <Animated.View
          style={[
            styles.textContainer,
            { opacity, transform: [{ translateY }] },
          ]}>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </Animated.View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Skip button */}
      {currentIndex < slides.length - 1 && (
        <TouchableOpacity
          style={styles.skipButton}
          onPress={completeOnboarding}
          activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onMomentumScrollEnd={onMomentumScrollEnd}
        scrollEventThrottle={16}
        bounces={false}
      />

      {/* Bottom area */}
      <View style={styles.bottomArea}>
        {/* Dots */}
        <View style={styles.dotsContainer}>
          {slides.map((_, index) => {
            const dotWidth = scrollX.interpolate({
              inputRange: [
                (index - 1) * width,
                index * width,
                (index + 1) * width,
              ],
              outputRange: [8, 28, 8],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange: [
                (index - 1) * width,
                index * width,
                (index + 1) * width,
              ],
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={index}
                style={[
                  styles.dot,
                  {
                    width: dotWidth,
                    opacity: dotOpacity,
                    backgroundColor:
                      index === currentIndex
                        ? Colors.primary
                        : Colors.textMuted,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Next / Get Started button */}
        <TouchableOpacity
          style={[
            styles.nextButton,
            currentIndex === slides.length - 1 && styles.getStartedButton,
          ]}
          onPress={goToNext}
          activeOpacity={0.8}>
          <Text
            style={[
              styles.nextButtonText,
              currentIndex === slides.length - 1 && styles.getStartedText,
            ]}>
            {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          </Text>
          {currentIndex < slides.length - 1 && (
            <Text style={styles.nextArrow}>→</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 24,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surfaceLight,
  },
  skipText: {
    ...Typography.buttonSmall,
    color: Colors.textMuted,
  },
  slide: {
    width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emojiContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  emoji: {
    fontSize: 64,
  },
  textContainer: {
    alignItems: 'center',
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.primary,
    marginBottom: 12,
    letterSpacing: 2,
  },
  title: {
    ...Typography.hero,
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    ...Typography.body,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 26,
  },
  bottomArea: {
    paddingHorizontal: 32,
    paddingBottom: 50,
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceLight,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    width: '100%',
  },
  getStartedButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  nextButtonText: {
    ...Typography.button,
    color: Colors.textPrimary,
  },
  getStartedText: {
    color: '#FFFFFF',
  },
  nextArrow: {
    fontSize: 20,
    color: Colors.primary,
    marginLeft: 8,
  },
});

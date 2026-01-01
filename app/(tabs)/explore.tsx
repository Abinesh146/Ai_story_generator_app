import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View, Easing } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// --- COLORS & CONFIG ---
const COLORS = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];
const CONFETTI_COLORS = ['#f87171', '#60a5fa', '#fbbf24', '#34d399', '#a78bfa', '#fff'];

// --- SUB-COMPONENTS ---

// 1. FALLING CONFETTI COMPONENT
const ConfettiPiece = ({ startX, delay, color }: { startX: number; delay: number; color: string }) => {
  const animatedY = useRef(new Animated.Value(-50)).current;
  const animatedRotate = useRef(new Animated.Value(0)).current;
  const animatedSway = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Falling Animation
    const fall = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(animatedY, {
          toValue: SCREEN_HEIGHT + 50,
          duration: 4000 + Math.random() * 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(animatedY, { toValue: -50, duration: 0, useNativeDriver: true }), // Reset instantly
      ])
    );

    // Rotation Animation
    const rotate = Animated.loop(
      Animated.timing(animatedRotate, {
        toValue: 1,
        duration: 2000 + Math.random() * 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // Sway (Side to Side) Animation
    const sway = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedSway, {
          toValue: 10 + Math.random() * 20,
          duration: 1500,
          easing: Easing.sin,
          useNativeDriver: true,
        }),
        Animated.timing(animatedSway, {
          toValue: -10 - Math.random() * 20,
          duration: 1500,
          easing: Easing.sin,
          useNativeDriver: true,
        }),
      ])
    );

    fall.start();
    rotate.start();
    sway.start();
  }, []);

  const rotateStr = animatedRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: startX,
        width: 8,
        height: 12,
        backgroundColor: color,
        borderRadius: 2,
        transform: [
          { translateY: animatedY },
          { rotate: rotateStr },
          { translateX: animatedSway },
        ],
      }}
    />
  );
};

// 2. WOBBLY BALLOON COMPONENT
const Balloon = ({ startX, delay, color }: { startX: number; delay: number; color: string }) => {
  const animatedY = useRef(new Animated.Value(SCREEN_HEIGHT + 100)).current;
  const animatedWobble = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Floating Up
    const float = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(animatedY, {
          toValue: -150,
          duration: 8000 + Math.random() * 4000,
          easing: Easing.out(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(animatedY, { toValue: SCREEN_HEIGHT + 100, duration: 0, useNativeDriver: true }),
      ])
    );

    // Wobble Effect
    const wobble = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedWobble, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(animatedWobble, { toValue: -1, duration: 1000, useNativeDriver: true }),
      ])
    );

    float.start();
    wobble.start();
  }, []);

  const wobbleStr = animatedWobble.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-10deg', '10deg'],
  });

  return (
    <Animated.View
      style={[
        styles.balloonContainer,
        { left: startX, transform: [{ translateY: animatedY }, { rotate: wobbleStr }] },
      ]}
    >
      <View style={[styles.balloon, { backgroundColor: color }]}>
        <View style={styles.balloonHighlight} />
      </View>
      <View style={styles.balloonString} />
    </Animated.View>
  );
};

// 3. FIREWORK COMPONENT
const Firework = ({ x, y }: { x: number; y: number }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(Math.random() * 2000), // Random start time
        Animated.timing(anim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 2.5] });
  const opacity = anim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 0.8, 0] });

  return (
    <Animated.View
      style={[
        styles.fireworkRing,
        {
          left: x,
          top: y,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
};

// --- MAIN SCREEN ---
export default function HappyNewYearScreen(): React.ReactElement {
  // Entrance Animations for Text
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textSlide = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
        delay: 500,
      }),
      Animated.spring(textSlide, {
        toValue: 0,
        friction: 6,
        useNativeDriver: true,
        delay: 500,
      }),
    ]).start();
  }, []);

  // Generate Items
  const balloons = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    x: Math.random() * (SCREEN_WIDTH - 60),
    delay: Math.random() * 5000,
    color: COLORS[i % COLORS.length],
  }));

  const confetti = Array.from({ length: 50 }).map((_, i) => ({
    id: i,
    x: Math.random() * SCREEN_WIDTH,
    delay: Math.random() * 3000,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  }));

  return (
    <View style={styles.container}>
      {/* 1. Deep Night Sky Background */}
      <LinearGradient
        colors={['#0f172a', '#1e1b4b', '#312e81']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* 2. Fireworks Background Layer */}
      <Firework x={SCREEN_WIDTH * 0.2} y={SCREEN_HEIGHT * 0.2} />
      <Firework x={SCREEN_WIDTH * 0.8} y={SCREEN_HEIGHT * 0.25} />
      <Firework x={SCREEN_WIDTH * 0.5} y={SCREEN_HEIGHT * 0.15} />

      {/* 3. Confetti Layer */}
      {confetti.map((c) => (
        <ConfettiPiece key={c.id} startX={c.x} delay={c.delay} color={c.color} />
      ))}

      {/* 4. Balloons Layer */}
      {balloons.map((b) => (
        <Balloon key={b.id} startX={b.x} delay={b.delay} color={b.color} />
      ))}

      {/* 5. Main Content with Entrance Animation */}
      <View style={styles.centerContent} pointerEvents="none">
        <Animated.View style={{ opacity: textOpacity, transform: [{ translateY: textSlide }] }}>
          
          <View style={styles.iconsRow}>
            <MaterialCommunityIcons name="star-four-points" size={32} color="#fbbf24" style={styles.starIcon} />
            <Text style={styles.year}>2026</Text>
            <MaterialCommunityIcons name="star-four-points" size={32} color="#fbbf24" style={styles.starIcon} />
          </View>

          <Text style={styles.heading}>Happy New Year!</Text>
          
          <View style={styles.glassContainer}>
            <Text style={styles.sub}>
              May this year bring you code that compiles, {'\n'}
              tests that pass, and endless joy!
            </Text>
          </View>

        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1226', // Fallback color
  },
  centerContent: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  iconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  starIcon: {
    marginHorizontal: 15,
    opacity: 0.8,
  },
  year: {
    fontSize: 84,
    color: '#fbbf24', // Gold
    fontWeight: '900',
    textShadowColor: 'rgba(251, 191, 36, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  heading: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: '800',
    marginBottom: 24,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    textAlign: 'center',
  },
  glassContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  sub: {
    fontSize: 16,
    color: '#e2e8f0',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '500',
  },
  // Balloon Styles
  balloonContainer: {
    position: 'absolute',
    width: 50,
    height: 80,
    alignItems: 'center',
  },
  balloon: {
    width: 50,
    height: 65,
    borderRadius: 25,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  balloonHighlight: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginTop: 10,
    marginLeft: 8,
  },
  balloonString: {
    width: 2,
    height: 35,
    backgroundColor: 'rgba(255,255,255,0.6)',
    marginTop: -4,
  },
  // Firework Styles
  fireworkRing: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 4,
    borderColor: '#fbbf24', // Gold sparks
    shadowColor: '#fbbf24',
    shadowOpacity: 1,
    shadowRadius: 10,
    zIndex: 1,
  },
});
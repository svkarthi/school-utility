import { useEffect, type ReactNode } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const SPRING_BOUNCE = { damping: 12, stiffness: 220, mass: 0.7 };
const SPRING_PRESS = { damping: 14, stiffness: 320, mass: 0.5 };

type StaggerInProps = {
  /** Index controls entrance stagger delay (60ms per step). */
  index?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Smooth springy fade + slide-up + subtle pop-in when a screen appears. */
export function StaggerIn({ index = 0, style, children }: StaggerInProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(18);
  const scale = useSharedValue(0.96);

  useEffect(() => {
    const delay = Math.min(index * 65, 360);
    opacity.value = withDelay(delay, withTiming(1, { duration: 280 }));
    translateY.value = withDelay(delay, withSpring(0, SPRING_BOUNCE));
    scale.value = withDelay(delay, withSpring(1, SPRING_BOUNCE));
  }, [index, opacity, translateY, scale]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
}

type BouncyPressableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** Scale when pressed down (default 0.94). */
  activeScale?: number;
  children: ReactNode;
};

/** Playful spring-bounce button/card wrapper. */
export function BouncyPressable({
  style,
  activeScale = 0.94,
  onPressIn,
  onPressOut,
  children,
  ...rest
}: BouncyPressableProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPressIn={(e) => {
        scale.value = withSpring(activeScale, SPRING_PRESS);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, SPRING_BOUNCE);
        onPressOut?.(e);
      }}
      {...rest}
    >
      <Animated.View style={[style, animStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

/** Gentle continuous vertical bobbing for hero artwork. */
export function FloatingIcon({
  style,
  amplitude = 6,
  duration = 1800,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  amplitude?: number;
  duration?: number;
  children: ReactNode;
}) {
  const y = useSharedValue(0);
  const rotate = useSharedValue(-3);

  useEffect(() => {
    y.value = withRepeat(
      withSequence(
        withTiming(-amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
        withTiming(amplitude * 0.5, { duration, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    rotate.value = withRepeat(
      withSequence(
        withTiming(4, { duration: duration * 1.1, easing: Easing.inOut(Easing.sin) }),
        withTiming(-4, { duration: duration * 1.1, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
  }, [amplitude, duration, y, rotate]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${rotate.value}deg` }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
}

/** Soft breathing pulse for cheerful badges and stars. */
export function SparklePulse({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.18, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.95, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, [scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
}

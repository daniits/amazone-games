import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONT, THEME } from '../constants/theme';
import { darken, lighten } from '../utils/colors';

/**
 * In-tree modal (absolute overlay) instead of RN <Modal>, so the mock ad overlay rendered at the
 * app root can always sit on top of it. `ribbon` = { text, color } draws a title banner.
 * `behind` renders decorations (e.g. confetti) between the backdrop and the card.
 */
export default function Overlay({ children, width, s = 1, ribbon, behind }) {
  const anim = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 12 }).start();
  }, [anim]);

  const ribbonH = 46 * s;
  const outline = Math.max(2.5, 3.5 * s);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: anim }]}>
      {behind}
      <Animated.View
        style={{
          width,
          marginTop: ribbon ? ribbonH / 2 : 0,
          transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }],
        }}
      >
        <View
          style={[
            styles.card,
            {
              borderRadius: 28 * s,
              borderWidth: outline,
              borderBottomWidth: outline * 2.5,
              padding: 20 * s,
              paddingTop: ribbon ? ribbonH * 0.8 : 20 * s,
            },
          ]}
        >
          {children}
        </View>
        {ribbon ? (
          <View style={[styles.ribbonWrap, { top: -ribbonH / 2, height: ribbonH }]}>
            <View style={{ borderRadius: 16 * s, backgroundColor: darken(ribbon.color, 0.2), borderWidth: outline, borderColor: THEME.ink }}>
              <LinearGradient
                colors={[lighten(ribbon.color, 0.3), ribbon.color]}
                style={[styles.ribbon, { height: ribbonH - outline * 2 - 4 * s, marginBottom: 4 * s, borderRadius: 13 * s, paddingHorizontal: 24 * s }]}
              >
                <Text allowFontScaling={false}
                  style={[
                    styles.ribbonText,
                    { fontSize: 21 * s, textShadowOffset: { width: 0, height: 2.5 * s } },
                  ]}
                  numberOfLines={1}
                >
                  {ribbon.text}
                </Text>
              </LinearGradient>
            </View>
          </View>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: THEME.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    elevation: 50,
  },
  card: {
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
    alignItems: 'stretch',
  },
  ribbonWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  ribbon: {
    justifyContent: 'center',
  },
  ribbonText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
    textShadowColor: THEME.ink,
    textShadowRadius: 0,
  },
});

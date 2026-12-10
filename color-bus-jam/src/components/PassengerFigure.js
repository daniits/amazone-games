import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FONT, getColor, HIDDEN_COLOR, THEME } from '../constants/theme';

/**
 * Cartoon passenger drawn purely with Views: ink outline, big sparkly eyes, rosy cheeks, a smile,
 * a rounded body with a shine, and an optional ground shadow.
 */
function PassengerFigure({ color, size, hidden = false, dimmed = false, shadow = true }) {
  const pal = hidden ? HIDDEN_COLOR : getColor(color);
  const headD = size * 0.54;
  const bodyW = size * 0.74;
  const bodyH = size * 0.42;
  const outline = Math.max(1.5, size * 0.055);
  const eye = headD * 0.3;
  const pupil = eye * 0.62;
  const detailed = size >= 24;

  return (
    <View pointerEvents="none" style={{ width: size, height: size, alignItems: 'center', opacity: dimmed ? 0.82 : 1 }}>
      {shadow ? (
        <View
          style={{
            position: 'absolute',
            bottom: -size * 0.03,
            width: bodyW * 0.9,
            height: size * 0.1,
            borderRadius: size * 0.05,
            backgroundColor: 'rgba(46, 36, 89, 0.22)',
          }}
        />
      ) : null}

      {/* body */}
      <View
        style={{
          position: 'absolute',
          bottom: size * 0.01,
          width: bodyW,
          height: bodyH,
          borderTopLeftRadius: bodyW * 0.46,
          borderTopRightRadius: bodyW * 0.46,
          borderBottomLeftRadius: size * 0.16,
          borderBottomRightRadius: size * 0.16,
          backgroundColor: pal.main,
          borderWidth: outline,
          borderColor: THEME.ink,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: bodyW * 0.14,
            top: bodyH * 0.16,
            width: bodyW * 0.14,
            height: bodyH * 0.36,
            borderRadius: bodyW * 0.07,
            backgroundColor: 'rgba(255,255,255,0.55)',
          }}
        />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bodyH * 0.26, backgroundColor: pal.dark, opacity: 0.45 }} />
      </View>

      {/* head */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          width: headD,
          height: headD,
          borderRadius: headD / 2,
          backgroundColor: pal.main,
          borderWidth: outline,
          borderColor: THEME.ink,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: headD * 0.08,
            left: headD * 0.14,
            width: headD * 0.22,
            height: headD * 0.14,
            borderRadius: headD * 0.1,
            backgroundColor: 'rgba(255,255,255,0.6)',
            transform: [{ rotate: '-25deg' }],
          }}
        />
        {hidden ? (
          <Text allowFontScaling={false} style={[styles.question, { fontSize: headD * 0.62, lineHeight: headD * 0.74 }]}>?</Text>
        ) : (
          <>
            <View style={{ flexDirection: 'row', marginTop: headD * 0.04 }}>
              {[0, 1].map((i) => (
                <View
                  key={i}
                  style={{
                    width: eye,
                    height: eye * 1.1,
                    borderRadius: eye / 2,
                    backgroundColor: '#FFFFFF',
                    marginHorizontal: headD * 0.025,
                    borderWidth: Math.max(1, outline * 0.5),
                    borderColor: THEME.ink,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <View style={{ width: pupil, height: pupil, borderRadius: pupil / 2, backgroundColor: THEME.ink, marginTop: pupil * 0.3 }}>
                    <View
                      style={{
                        position: 'absolute',
                        top: pupil * 0.12,
                        left: pupil * 0.16,
                        width: pupil * 0.38,
                        height: pupil * 0.38,
                        borderRadius: pupil * 0.19,
                        backgroundColor: '#FFFFFF',
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>
            {detailed ? (
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: headD * 0.01 }}>
                <View style={{ width: headD * 0.14, height: headD * 0.08, borderRadius: headD * 0.05, backgroundColor: '#FF8FB1', opacity: 0.8, marginTop: headD * 0.01 }} />
                <View
                  style={{
                    width: headD * 0.2,
                    height: headD * 0.11,
                    marginHorizontal: headD * 0.05,
                    borderBottomLeftRadius: headD * 0.12,
                    borderBottomRightRadius: headD * 0.12,
                    borderWidth: Math.max(1, outline * 0.6),
                    borderTopWidth: 0,
                    borderColor: THEME.ink,
                  }}
                />
                <View style={{ width: headD * 0.14, height: headD * 0.08, borderRadius: headD * 0.05, backgroundColor: '#FF8FB1', opacity: 0.8, marginTop: headD * 0.01 }} />
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  question: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
    includeFontPadding: false,
    textAlign: 'center',
    textShadowColor: THEME.ink,
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 0,
  },
});

export default memo(PassengerFigure);

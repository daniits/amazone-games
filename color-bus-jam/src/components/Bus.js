import React, { memo } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getColor, THEME } from '../constants/theme';
import { lighten } from '../utils/colors';
import { SkinBehind, SkinPaint, SkinTop, skinHub } from './BusSkinParts';
import PassengerFigure from './PassengerFigure';

/**
 * Cartoon bus facing right, with a face on the front. `geo` comes from busGeometry() (it decides
 * how many seat windows are drawn); `skin` is the cosmetic style bought in the shop (see SKINS in
 * constants/shop.js and BusSkinParts.js). `hiddenIds` hides passengers still flying to their seat.
 */
function Bus({ bus, geo, hiddenIds, skin = 'classic' }) {
  if (!bus) return null;
  const pal = getColor(bus.color);
  const { w, h, bodyH, radius, winY, winH, winW, windowXs, shieldX, shieldW, seatFig, seatTop, wheel, wheelXs } = geo;
  const outline = Math.max(2, Math.round(h * 0.045));
  const glassBorder = Math.max(1.5, outline * 0.8);
  const eye = Math.min(shieldW * 0.32, winH * 0.42);
  const pupil = eye * 0.55;
  const big = windowXs.length > 3;
  const hub = skinHub(skin);

  return (
    <View style={{ width: w, height: h }} pointerEvents="none">
      {/* ground shadow */}
      <View
        style={{
          position: 'absolute',
          left: w * 0.08,
          right: w * 0.05,
          top: h - wheel * 0.24,
          height: wheel * 0.3,
          borderRadius: wheel,
          backgroundColor: 'rgba(46, 36, 89, 0.25)',
        }}
      />
      <SkinBehind skin={skin} w={w} h={h} bodyH={bodyH} wheel={wheel} pal={pal} outline={outline} />

      {/* body */}
      <LinearGradient
        colors={[lighten(pal.main, 0.3), pal.main]}
        locations={[0, 0.55]}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: w,
          height: bodyH,
          borderRadius: radius * 1.1,
          borderTopRightRadius: radius * 2.4,
          borderWidth: outline,
          borderColor: THEME.ink,
          overflow: 'hidden',
        }}
      >
        <View style={{ position: 'absolute', left: w * 0.05, right: w * 0.14, top: bodyH * 0.04, height: bodyH * 0.06, borderRadius: bodyH, backgroundColor: 'rgba(255,255,255,0.6)' }} />
        <SkinPaint skin={skin} w={w} bodyH={bodyH} winY={winY} winH={winH} />
      </LinearGradient>
      <SkinTop skin={skin} w={w} h={h} bodyH={bodyH} outline={outline} />
      {big ? (
        <View style={{ position: 'absolute', right: shieldW * 0.05, top: -h * 0.1, paddingHorizontal: w * 0.02, borderRadius: h * 0.08, backgroundColor: THEME.accent, borderWidth: Math.max(1.5, outline * 0.7), borderColor: THEME.ink }}>
          <View style={{ flexDirection: 'row', paddingVertical: h * 0.012 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <View key={i} style={{ width: h * 0.045, height: h * 0.045, borderRadius: h, marginHorizontal: h * 0.006, backgroundColor: THEME.ink }} />
            ))}
          </View>
        </View>
      ) : null}

      {/* passenger windows */}
      {windowXs.map((x, i) => {
        const passenger = bus.passengers[i];
        const show = passenger && !(hiddenIds && hiddenIds.has(passenger.id));
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: winY,
              width: winW,
              height: winH,
              borderRadius: winW * 0.3,
              backgroundColor: '#E8F7FF',
              borderWidth: glassBorder,
              borderColor: THEME.ink,
              overflow: 'hidden',
            }}
          >
            {show ? (
              <View style={{ position: 'absolute', left: (winW - seatFig) / 2 - glassBorder, top: seatTop - glassBorder }}>
                <PassengerFigure color={passenger.color} size={seatFig} shadow={false} />
              </View>
            ) : (
              <View
                style={{
                  position: 'absolute',
                  left: winW * 0.24,
                  right: winW * 0.24,
                  bottom: -winH * 0.05,
                  height: winH * 0.4,
                  borderTopLeftRadius: winW * 0.2,
                  borderTopRightRadius: winW * 0.2,
                  backgroundColor: pal.light,
                  opacity: 0.8,
                }}
              />
            )}
            <View
              style={{
                position: 'absolute',
                right: winW * 0.12,
                top: winH * 0.08,
                width: winW * 0.14,
                height: winH * 0.3,
                borderRadius: winW,
                backgroundColor: 'rgba(255,255,255,0.8)',
              }}
            />
          </View>
        );
      })}

      {/* windshield with cartoon eyes */}
      <View
        style={{
          position: 'absolute',
          left: shieldX,
          top: winY,
          width: shieldW,
          height: winH * 1.08,
          borderRadius: winW * 0.25,
          borderTopRightRadius: shieldW * 0.7,
          backgroundColor: '#DFF4FF',
          borderWidth: glassBorder,
          borderColor: THEME.ink,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: winH * 0.1,
        }}
      >
        {[0, 1].map((i) => (
          <View
            key={i}
            style={{
              width: eye,
              height: eye * 1.15,
              borderRadius: eye / 2,
              marginHorizontal: eye * 0.06,
              backgroundColor: '#FFFFFF',
              borderWidth: Math.max(1, outline * 0.6),
              borderColor: THEME.ink,
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingRight: eye * 0.06,
            }}
          >
            <View style={{ width: pupil, height: pupil, borderRadius: pupil / 2, backgroundColor: THEME.ink }}>
              <View style={{ position: 'absolute', top: pupil * 0.14, left: pupil * 0.18, width: pupil * 0.36, height: pupil * 0.36, borderRadius: pupil, backgroundColor: '#FFFFFF' }} />
            </View>
          </View>
        ))}
      </View>

      {/* smile + headlight */}
      <View
        style={{
          position: 'absolute',
          left: shieldX + shieldW * 0.25,
          top: bodyH * 0.72,
          width: shieldW * 0.45,
          height: bodyH * 0.12,
          borderBottomLeftRadius: shieldW * 0.3,
          borderBottomRightRadius: shieldW * 0.3,
          borderWidth: Math.max(1.5, outline * 0.8),
          borderTopWidth: 0,
          borderColor: THEME.ink,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: w * 0.008,
          top: bodyH * 0.6,
          width: w * 0.045,
          height: bodyH * 0.16,
          borderRadius: w * 0.025,
          backgroundColor: '#FFF27A',
          borderWidth: Math.max(1, outline * 0.6),
          borderColor: THEME.ink,
        }}
      />

      {/* wheels */}
      {wheelXs.map((x, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: h - wheel,
            width: wheel,
            height: wheel,
            borderRadius: wheel / 2,
            backgroundColor: '#3A3550',
            borderWidth: outline,
            borderColor: THEME.ink,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: wheel * hub.size,
              height: wheel * hub.size,
              borderRadius: wheel * hub.size * 0.5,
              backgroundColor: hub.color,
              borderWidth: Math.max(1, outline * 0.5),
              borderColor: hub.border,
            }}
          />
        </View>
      ))}
    </View>
  );
}

export default memo(Bus);

import React, { useCallback, useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Background from '../components/Background';
import { RoundButton } from '../components/GameHeader';
import { cityForLevel } from '../constants/cities';
import { LEVELS_PER_CITY } from '../constants/gameConfig';
import { COLOR_ORDER, FONT, getColor, inkShadow, THEME } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { isHardLevel } from '../game/levels';
import SoundManager from '../services/SoundManager';
import { lighten } from '../utils/colors';
import { uiScale } from '../utils/layout';

/** Locked levels shown ahead of the player's best level; the list keeps growing as they win, so it never ends. */
const LOCKED_PREVIEW = 12;

function LevelTile({ n, tile, s, outline, unlocked, current, stars, hard, onSelect }) {
  const pal = getColor(COLOR_ORDER[(n - 1) % COLOR_ORDER.length]);
  return (
    <Pressable
      disabled={!unlocked}
      onPress={() => {
        SoundManager.play('click');
        onSelect(n);
      }}
      accessibilityRole="button"
      accessibilityLabel={`Level ${n}${hard ? ', hard' : ''}, ${unlocked ? `${stars} stars` : 'locked'}`}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.92 : current ? 1.04 : 1 }] })}
    >
      <View
        style={[
          styles.tile,
          {
            width: tile,
            height: tile,
            borderRadius: 20 * s,
            borderWidth: current ? outline * 1.4 : outline,
            borderColor: current ? '#FFFFFF' : THEME.ink,
            backgroundColor: unlocked ? pal.dark : '#9A93B8',
          },
        ]}
      >
        <LinearGradient
          colors={unlocked ? [lighten(pal.main, 0.3), pal.main] : ['#D6D1EA', '#BDB6D8']}
          style={[styles.tileFace, { borderRadius: 17 * s, marginBottom: 5 * s }]}
        >
          <View style={[styles.gloss, { borderRadius: 12 * s, top: 3 * s, left: 8 * s, right: 8 * s }]} />
          {unlocked ? (
            <>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.number, { fontSize: n >= 1000 ? tile * 0.26 : tile * 0.36, lineHeight: tile * 0.44, maxWidth: tile * 0.9 }, inkShadow(tile * 0.3)]}
              >
                {n}
              </Text>
              <View style={styles.starRow}>
                {[0, 1, 2].map((i) => (
                  <Text
                    allowFontScaling={false}
                    key={i}
                    style={{
                      fontSize: tile * 0.16,
                      color: i < stars ? THEME.accent : 'rgba(255,255,255,0.55)',
                      textShadowColor: THEME.ink,
                      textShadowOffset: { width: 0, height: 1.5 },
                      textShadowRadius: 0,
                    }}
                  >
                    ★
                  </Text>
                ))}
              </View>
            </>
          ) : (
            <>
              <Text allowFontScaling={false} style={{ fontSize: tile * 0.28 }}>🔒</Text>
              <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={[styles.lockedNumber, { fontSize: tile * 0.16, maxWidth: tile * 0.9 }]}>
                {n}
              </Text>
            </>
          )}
        </LinearGradient>
      </View>
      {hard ? (
        <View style={[styles.hardBadge, { top: -6 * s, right: -6 * s, width: tile * 0.34, height: tile * 0.34, borderRadius: tile * 0.17, borderWidth: Math.max(1.5, outline * 0.7) }]}>
          <Text allowFontScaling={false} style={{ fontSize: tile * 0.17 }}>🔥</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function CityHeader({ city, unlocked, done, s, outline, height }) {
  return (
    <View style={{ height, justifyContent: 'center' }}>
      <View style={[styles.cityCard, { borderRadius: 16 * s, borderWidth: outline, paddingHorizontal: 12 * s, height: height - 16 * s, backgroundColor: unlocked ? city.color : '#9A93B8' }]}>
        <Text allowFontScaling={false} style={{ fontSize: 24 * s, marginRight: 8 * s }}>
          {unlocked ? city.icon : '🔒'}
        </Text>
        <View style={{ flex: 1 }}>
          <Text allowFontScaling={false} numberOfLines={1} style={[styles.cityTitle, { fontSize: 17 * s }, inkShadow(17 * s)]}>
            City {city.number} · {city.name}
          </Text>
          <Text allowFontScaling={false} numberOfLines={1} style={[styles.citySub, { fontSize: 12 * s }]}>
            Levels {city.firstLevel}-{city.lastLevel}
          </Text>
        </View>
        <Text allowFontScaling={false} style={[styles.cityTitle, { fontSize: 15 * s }, inkShadow(15 * s)]}>
          {done}/{LEVELS_PER_CITY}
        </Text>
      </View>
    </View>
  );
}

export default function LevelSelectScreen({ onBack, onSelect }) {
  const { progress } = useApp();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const s = uiScale(width, height);

  const contentW = Math.min(width, height * 0.72, 860);
  const columns = contentW > 600 ? 5 : 4;
  const gap = Math.round(12 * s);
  const pad = Math.round(16 * s);
  const tile = Math.floor((contentW - pad * 2 - gap * (columns - 1)) / columns);
  const outline = Math.max(2, 3 * s);
  const rowH = tile + gap;
  const headerH = Math.round(70 * s);
  const topPad = 8 * s;
  const { highestUnlocked, currentLevel, stars } = progress;

  // Cities (chapters) of LEVELS_PER_CITY levels, each with a header row and rows of tiles. The list
  // runs to the end of the city holding the last locked preview level, so it grows as the player wins.
  const { rows, offsets, currentRow } = useMemo(() => {
    const lastLevel = cityForLevel(highestUnlocked + LOCKED_PREVIEW).lastLevel;
    const list = [];
    const offs = [];
    let y = topPad;
    let cur = 0;
    for (let first = 1; first <= lastLevel; first += LEVELS_PER_CITY) {
      const city = cityForLevel(first);
      let done = 0;
      for (let n = city.firstLevel; n <= city.lastLevel; n++) if (n < highestUnlocked) done++;
      list.push({ key: `c${city.number}`, type: 'city', city, unlocked: city.firstLevel <= highestUnlocked, done });
      offs.push(y);
      y += headerH;
      for (let n = city.firstLevel; n <= city.lastLevel; n += columns) {
        const levels = [];
        for (let k = n; k < n + columns && k <= city.lastLevel; k++) levels.push(k);
        if (levels.includes(currentLevel)) cur = list.length;
        list.push({ key: `r${n}`, type: 'tiles', levels });
        offs.push(y);
        y += rowH;
      }
    }
    offs.push(y);
    return { rows: list, offsets: offs, currentRow: cur };
  }, [highestUnlocked, currentLevel, columns, headerH, rowH, topPad]);

  // Open with the current level near the top, but never scroll past the end (that would leave a gap above).
  const listH = height - insets.top - insets.bottom - 64 * s;
  const contentH = offsets[offsets.length - 1] + 160 * s;
  let startRow = Math.max(0, currentRow - 1);
  while (startRow > 0 && contentH - offsets[startRow] < listH) startRow--;

  const renderItem = useCallback(
    ({ item }) => {
      if (item.type === 'city') {
        return <CityHeader city={item.city} unlocked={item.unlocked} done={item.done} s={s} outline={outline} height={headerH} />;
      }
      return (
        <View style={{ flexDirection: 'row', gap, height: rowH }}>
          {item.levels.map((n) => (
            <LevelTile
              key={n}
              n={n}
              tile={tile}
              s={s}
              outline={outline}
              unlocked={n <= highestUnlocked}
              current={n === currentLevel}
              stars={stars[String(n)] || 0}
              hard={isHardLevel(n)}
              onSelect={onSelect}
            />
          ))}
        </View>
      );
    },
    [tile, s, outline, gap, rowH, headerH, highestUnlocked, currentLevel, stars, onSelect]
  );

  const getItemLayout = useCallback((_, index) => ({ length: offsets[index + 1] - offsets[index], offset: offsets[index], index }), [offsets]);
  const city = cityForLevel(currentLevel);

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Background city={city} />
      <View style={[styles.header, { height: 64 * s, width: contentW, paddingHorizontal: pad }]}>
        <RoundButton label="⬅️" onPress={onBack} size={46 * s} color={THEME.orange} shade={THEME.orangeDark} accessibilityLabel="Back" />
        <Text allowFontScaling={false} style={[styles.title, { fontSize: 28 * s }, inkShadow(28 * s)]}>
          Pick a Level!
        </Text>
        <View style={{ width: 46 * s }} />
      </View>
      <FlatList
        key={columns}
        style={{ width: contentW }}
        data={rows}
        keyExtractor={(row) => row.key}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialScrollIndex={startRow}
        initialNumToRender={12}
        windowSize={7}
        contentContainerStyle={{ paddingHorizontal: pad, paddingTop: topPad, paddingBottom: 30 * s }}
        ListFooterComponent={
          <View style={[styles.note, { marginTop: 18 * s, borderRadius: 16 * s, padding: 12 * s, borderWidth: outline }]}>
            <Text allowFontScaling={false} style={[styles.noteBig, { fontSize: 34 * s, lineHeight: 40 * s }]}>
              ∞
            </Text>
            <Text allowFontScaling={false} style={[styles.noteText, { fontSize: 14 * s, lineHeight: 19 * s }]}>
              Levels never end! A new city every {LEVELS_PER_CITY} levels. 🔥 levels are extra hard and pay double coins.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: THEME.skyTop, alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#FFFFFF', fontFamily: FONT.bold },
  tile: { overflow: 'hidden' },
  tileFace: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  gloss: { position: 'absolute', height: '28%', backgroundColor: 'rgba(255,255,255,0.3)' },
  number: { color: '#FFFFFF', fontFamily: FONT.bold, textAlign: 'center' },
  starRow: { flexDirection: 'row' },
  lockedNumber: { color: '#6F6894', fontFamily: FONT.bold, textAlign: 'center' },
  note: { alignItems: 'center', backgroundColor: THEME.cream, borderColor: THEME.ink },
  noteBig: { color: THEME.purple, fontFamily: FONT.bold },
  noteText: { color: THEME.textInk, fontFamily: FONT.semi, textAlign: 'center' },
  hardBadge: { position: 'absolute', backgroundColor: THEME.danger, borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center' },
  cityCard: { flexDirection: 'row', alignItems: 'center', borderColor: THEME.ink },
  cityTitle: { color: '#FFFFFF', fontFamily: FONT.bold },
  citySub: { color: '#FFFFFF', fontFamily: FONT.semi, opacity: 0.9 },
});

import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Background from '../components/Background';
import Bus from '../components/Bus';
import GameButton from '../components/GameButton';
import { RoundButton } from '../components/GameHeader';
import Toast from '../components/Toast';
import { MONETIZATION_ENABLED } from '../constants/gameConfig';
import { COIN_PACKS, FREE_COINS_AD_REWARD, FREE_COINS_ADS_PER_DAY, SKINS, THEMES } from '../constants/shop';
import { FONT, getColor, inkShadow, THEME } from '../constants/theme';
import { useApp } from '../context/AppContext';
import AdManager from '../services/AdManager';
import PurchaseManager from '../services/PurchaseManager';
import SoundManager from '../services/SoundManager';
import { dateKey } from '../utils/dates';
import { busGeometry, uiScale } from '../utils/layout';

const EMPTY = new Set();
// 'coins' (coin packs, free coins) and 'ads' (Remove Ads) only exist when monetization is on.
const SECTIONS = [
  { id: 'coins', label: '🪙 Coins', paid: true },
  { id: 'skins', label: '🚌 Buses' },
  { id: 'themes', label: '🎨 Themes' },
  { id: 'ads', label: '🚫 Ads', paid: true },
].filter((sec) => MONETIZATION_ENABLED || !sec.paid);
const formatCoins = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function previewBus(color) {
  return { id: `shop-${color}`, color, capacity: 3, passengers: [{ id: 's1', color }, { id: 's2', color }] };
}

function ItemButton({ owned, equipped, price, coins, s, onBuy, onEquip }) {
  if (equipped) return <GameButton title="Equipped" icon="✓" onPress={() => {}} color={THEME.success} shade={THEME.successDark} s={s} fontSize={14} />;
  if (owned) return <GameButton title="Equip" onPress={onEquip} color={THEME.info} shade={THEME.infoDark} s={s} fontSize={14} />;
  return <GameButton title={formatCoins(price)} icon="🪙" onPress={onBuy} disabled={coins < price} color={THEME.accent} shade={THEME.accentDark} s={s} fontSize={14} />;
}

function Card({ width, s, children, highlight }) {
  const outline = Math.max(2, 3 * s);
  return (
    <View
      style={[
        styles.card,
        { width, borderRadius: 18 * s, borderWidth: outline, borderBottomWidth: outline * 2, padding: 10 * s, gap: 8 * s },
        highlight ? { borderColor: THEME.ink, backgroundColor: '#FFF6C8' } : null,
      ]}
    >
      {children}
    </View>
  );
}

/** Ribbon in the top corner of a card ("BEST VALUE", "100!"). */
function CornerTag({ text, color, s }) {
  return (
    <View style={[styles.tag, { top: -10 * s, right: -6 * s, paddingHorizontal: 8 * s, paddingVertical: 2 * s, borderRadius: 10 * s, borderWidth: Math.max(1.5, 2 * s), backgroundColor: color, transform: [{ rotate: '6deg' }] }]}>
      <Text allowFontScaling={false} numberOfLines={1} style={[styles.tagText, { fontSize: 11 * s }]}>
        {text}
      </Text>
    </View>
  );
}

/** A heap of coins for the coin pack cards: more coins for bigger packs. */
function CoinPile({ size, count, icon }) {
  const coin = size * 0.3;
  const rows = count >= 3 ? [3, 2, 1] : count === 2 ? [3, 2] : [2, 1];
  return (
    <View style={{ height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Text allowFontScaling={false} style={{ position: 'absolute', top: 0, fontSize: size * 0.42, lineHeight: size * 0.5 }}>
        {icon}
      </Text>
      {rows
        .slice()
        .reverse()
        .map((n, r) => (
          <View key={r} style={{ flexDirection: 'row', marginTop: -coin * 0.45 }}>
            {Array.from({ length: n }, (_, i) => (
              <View key={i} style={{ width: coin, height: coin * 0.62, marginHorizontal: -coin * 0.04, borderRadius: coin, backgroundColor: THEME.accent, borderWidth: Math.max(1.5, coin * 0.08), borderColor: THEME.ink }}>
                <View style={{ position: 'absolute', left: '20%', top: '18%', width: '30%', height: '28%', borderRadius: coin, backgroundColor: '#FFF6C8' }} />
              </View>
            ))}
          </View>
        ))}
    </View>
  );
}

export default function ShopScreen({ onBack }) {
  const { progress, buyShopItem, equipShopItem, setAdsRemoved, claimFreeCoins } = useApp();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const s = uiScale(width, height);
  const [toast, setToast] = useState(null);
  const [buying, setBuying] = useState(false);
  const scrollRef = useRef(null);
  const sectionY = useRef({});

  const contentW = Math.min(width, height * 0.72, 860);
  const pad = Math.round(16 * s);
  const gap = Math.round(12 * s);
  const columns = contentW > 600 ? 3 : 2;
  const cardW = Math.floor((contentW - pad * 2 - gap * (columns - 1)) / columns);
  // Four coin packs: one row of 4 on tablets, two rows of 2 on phones.
  const packColumns = columns === 3 ? 4 : 2;
  const packW = Math.floor((contentW - pad * 2 - gap * (packColumns - 1)) / packColumns);
  const outline = Math.max(2, 3 * s);
  // The preview box is the card minus its padding and border; leave room for tails (rocket flame).
  const busW = Math.round((cardW - 20 * s - outline * 2) * 0.82);

  const geo = useMemo(() => busGeometry(busW, Math.round(busW * 0.44)), [busW]);
  const previewH = geo.h * 1.6;

  const today = dateKey();
  const freeUsed = progress.freeCoins.day === today ? progress.freeCoins.count : 0;
  const freeLeft = Math.max(0, FREE_COINS_ADS_PER_DAY - freeUsed);

  const say = (text) => setToast((prev) => ({ key: (prev ? prev.key : 0) + 1, text }));

  const jump = (id) => {
    const y = sectionY.current[id];
    if (scrollRef.current && typeof y === 'number') scrollRef.current.scrollTo({ y: Math.max(0, y - 6 * s), animated: true });
  };
  const markSection = (id) => (e) => {
    sectionY.current[id] = e.nativeEvent.layout.y;
  };

  const buy = (kind, item) => {
    const result = buyShopItem(kind, item.id);
    if (result === 'bought') {
      SoundManager.play('coin');
      SoundManager.vibrate('success');
      say(`${item.icon} ${item.name} is yours!`);
    } else if (result === 'poor') {
      say(MONETIZATION_ENABLED ? 'Not enough coins. Get more at the top of the Shop!' : 'Not enough coins. Win levels to earn more!');
    }
  };

  const watchForCoins = async () => {
    if (buying || freeLeft <= 0) return;
    setBuying(true);
    const earned = await AdManager.showRewarded('free_coins');
    const coins = earned ? claimFreeCoins() : 0;
    setBuying(false);
    if (coins > 0) {
      SoundManager.play('coin');
      SoundManager.vibrate('success');
      say(`+${coins} coins!`);
    } else if (!earned) {
      say('Watch the whole ad to get the coins');
    }
  };

  const buyPack = async (pack) => {
    if (buying) return;
    setBuying(true);
    // The coins themselves are added by PurchaseManager's coins handler (see AppContext).
    const coins = await PurchaseManager.buyCoinPack(pack.id);
    setBuying(false);
    if (coins > 0) {
      SoundManager.play('win');
      SoundManager.vibrate('success');
      say(`${pack.icon} +${formatCoins(coins)} coins! Thank you!`);
    } else {
      say('Purchase not completed');
    }
  };

  const buyRemoveAds = async () => {
    if (buying || progress.adsRemoved) return;
    setBuying(true);
    const ok = await PurchaseManager.buyRemoveAds();
    setBuying(false);
    if (ok) {
      setAdsRemoved(true);
      SoundManager.play('win');
      say('Thank you! Ads between levels are gone.');
    } else {
      say('Purchase not completed');
    }
  };

  const restore = async () => {
    if (buying) return;
    setBuying(true);
    const owned = await PurchaseManager.restoreRemoveAds();
    setBuying(false);
    if (owned) {
      setAdsRemoved(true);
      say('Purchase restored: no more ads!');
    } else {
      say(progress.adsRemoved ? 'Already active on this device' : 'No purchase found to restore');
    }
  };

  const sectionTitle = (text, id) => (
    <Text allowFontScaling={false} onLayout={markSection(id)} style={[styles.section, { fontSize: 20 * s, marginTop: 6 * s }, inkShadow(20 * s)]}>
      {text}
    </Text>
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Background />
      <View style={[styles.header, { height: 64 * s, width: contentW, paddingHorizontal: pad }]}>
        <RoundButton label="⬅️" onPress={onBack} size={46 * s} color={THEME.orange} shade={THEME.orangeDark} accessibilityLabel="Back" />
        <Text allowFontScaling={false} style={[styles.title, { fontSize: 28 * s }, inkShadow(28 * s)]}>
          Shop
        </Text>
        <View style={[styles.coins, { paddingHorizontal: 10 * s, height: 38 * s, borderRadius: 19 * s, borderWidth: outline }]}>
          <Text allowFontScaling={false} style={{ fontSize: 16 * s }}>
            🪙
          </Text>
          <Text allowFontScaling={false} style={[styles.coinText, { fontSize: 17 * s, marginLeft: 4 * s }]}>
            {formatCoins(progress.coins)}
          </Text>
        </View>
      </View>

      <View style={[styles.tabs, { width: contentW - pad * 2, gap: 6 * s, marginBottom: 8 * s }]}>
        {SECTIONS.map((sec) => (
          <Pressable
            key={sec.id}
            onPress={() => {
              SoundManager.play('click');
              jump(sec.id);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Go to ${sec.label}`}
            style={({ pressed }) => [styles.tab, { flex: 1, height: 34 * s, borderRadius: 17 * s, borderWidth: Math.max(1.5, 2.5 * s), transform: [{ scale: pressed ? 0.94 : 1 }] }]}
          >
            <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={[styles.tabText, { fontSize: 13 * s }]}>
              {sec.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView ref={scrollRef} style={{ width: contentW }} contentContainerStyle={{ paddingHorizontal: pad, paddingTop: 6 * s, paddingBottom: 30 * s, gap: 12 * s }}>
        {/* ---------------- coins ---------------- */}
        {MONETIZATION_ENABLED ? (
          <>
        {sectionTitle('🪙 Get Coins', 'coins')}
        <Card width={contentW - pad * 2} s={s}>
          <View style={styles.freeRow}>
            <Text allowFontScaling={false} style={{ fontSize: 40 * s, marginRight: 10 * s }}>
              🎬
            </Text>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={[styles.name, { fontSize: 17 * s, textAlign: 'left' }]}>
                Free Coins
              </Text>
              <Text allowFontScaling={false} style={[styles.desc, { fontSize: 13 * s, textAlign: 'left' }]}>
                Watch a short ad: +{FREE_COINS_AD_REWARD} coins. {freeLeft} of {FREE_COINS_ADS_PER_DAY} left today.
              </Text>
            </View>
          </View>
          <GameButton
            title={freeLeft > 0 ? `Watch Ad: +${FREE_COINS_AD_REWARD}` : 'Come back tomorrow!'}
            icon={freeLeft > 0 ? '▶' : '⏰'}
            onPress={watchForCoins}
            disabled={buying || freeLeft <= 0}
            color={THEME.pink}
            shade={THEME.pinkDark}
            s={s}
            fontSize={17}
          />
        </Card>
        <View style={[styles.grid, { gap }]}>
          {COIN_PACKS.map((pack, i) => (
            <Card key={pack.id} width={packW} s={s} highlight={!!pack.tag}>
              <LinearGradient colors={pack.tag ? ['#FFE98A', '#FFB347'] : ['#FFF6C8', '#FFE08A']} style={[styles.preview, { height: previewH * 0.85, borderRadius: 12 * s, justifyContent: 'center' }]}>
                <CoinPile size={previewH * 0.72} count={i + 1} icon={pack.icon} />
              </LinearGradient>
              <Text allowFontScaling={false} style={[styles.packCoins, { fontSize: 20 * s }, inkShadow(20 * s)]} numberOfLines={1}>
                {formatCoins(pack.coins)}
              </Text>
              <Text allowFontScaling={false} style={[styles.desc, { fontSize: 13 * s, marginTop: -6 * s }]} numberOfLines={1}>
                {pack.name}
              </Text>
              <GameButton
                title={PurchaseManager.getPackPrice(pack.id)}
                onPress={() => buyPack(pack)}
                disabled={buying}
                color={THEME.success}
                shade={THEME.successDark}
                s={s}
                fontSize={16}
                badge={pack.bonus}
              />
              {pack.tag ? <CornerTag text={pack.tag} color={THEME.danger} s={s} /> : null}
            </Card>
          ))}
        </View>
          </>
        ) : null}

        {/* ---------------- bus skins ---------------- */}
        {sectionTitle('🚌 Bus Skins', 'skins')}
        <View style={[styles.grid, { gap }]}>
          {SKINS.map((item) => {
            const pal = getColor(item.preview);
            const owned = progress.shop.skins.includes(item.id);
            return (
              <Card key={item.id} width={cardW} s={s}>
                <LinearGradient colors={['#D8F3FF', '#A9E2FF']} style={[styles.preview, { height: previewH, borderRadius: 12 * s, justifyContent: 'flex-end' }]}>
                  <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: previewH * 0.16, backgroundColor: '#8F8AAE' }} />
                  <View style={{ position: 'absolute', left: 0, right: 0, bottom: previewH * 0.16, height: previewH * 0.05, backgroundColor: pal.light }} />
                  <View style={{ marginBottom: previewH * 0.06, marginLeft: busW * 0.08 }}>
                    <Bus bus={previewBus(item.preview)} geo={geo} hiddenIds={EMPTY} skin={item.id} />
                  </View>
                  <Text allowFontScaling={false} style={[styles.skinIcon, { fontSize: 13 * s, top: 3 * s, right: 5 * s }]}>
                    {item.icon}
                  </Text>
                </LinearGradient>
                <Text allowFontScaling={false} style={[styles.name, { fontSize: 15 * s, lineHeight: 19 * s, minHeight: 38 * s }]} numberOfLines={2}>
                  {item.name}
                </Text>
                <ItemButton
                  owned={owned}
                  equipped={progress.shop.skin === item.id}
                  price={item.price}
                  coins={progress.coins}
                  s={s}
                  onBuy={() => buy('skin', item)}
                  onEquip={() => equipShopItem('skin', item.id)}
                />
                {!owned && item.price <= 100 ? <CornerTag text="DEAL!" color={THEME.success} s={s} /> : null}
                {!owned && item.price >= 750 ? <CornerTag text="RARE ✨" color={THEME.purple} s={s} /> : null}
              </Card>
            );
          })}
        </View>

        {/* ---------------- backgrounds ---------------- */}
        {sectionTitle('🎨 Backgrounds', 'themes')}
        <View style={[styles.grid, { gap }]}>
          {THEMES.map((item) => (
            <Card key={item.id} width={cardW} s={s}>
              <LinearGradient colors={item.sky} style={[styles.preview, { height: previewH, borderRadius: 12 * s, justifyContent: 'flex-end' }]}>
                <Text allowFontScaling={false} style={[styles.themeIcon, { fontSize: 34 * s, top: 8 * s }]}>
                  {item.icon}
                </Text>
                <View style={{ flexDirection: 'row', height: previewH * 0.3 }}>
                  <View style={{ flex: 1, backgroundColor: item.hills[0], borderTopRightRadius: 40 * s }} />
                  <View style={{ flex: 1.3, backgroundColor: item.hills[1], borderTopLeftRadius: 50 * s }} />
                </View>
              </LinearGradient>
              <Text allowFontScaling={false} style={[styles.name, { fontSize: 15 * s }]} numberOfLines={1}>
                {item.name}
              </Text>
              <ItemButton
                owned={progress.shop.themes.includes(item.id)}
                equipped={progress.shop.theme === item.id}
                price={item.price}
                coins={progress.coins}
                s={s}
                onBuy={() => buy('theme', item)}
                onEquip={() => equipShopItem('theme', item.id)}
              />
            </Card>
          ))}
        </View>

        {/* ---------------- remove ads ---------------- */}
        {MONETIZATION_ENABLED ? (
          <>
        {sectionTitle('🚫 No Ads', 'ads')}
        <Card width={contentW - pad * 2} s={s}>
          <Text allowFontScaling={false} style={[styles.name, { fontSize: 18 * s }]}>
            Remove Ads
          </Text>
          <Text allowFontScaling={false} style={[styles.desc, { fontSize: 14 * s, lineHeight: 19 * s }]}>
            No more ads between levels, forever. Watching an ad for a reward stays your choice.
          </Text>
          {progress.adsRemoved ? (
            <GameButton title="Purchased" icon="✓" onPress={() => {}} color={THEME.success} shade={THEME.successDark} s={s} fontSize={16} />
          ) : (
            <GameButton
              title={buying ? 'Please wait...' : `Buy for ${PurchaseManager.getPriceLabel()}`}
              icon="🛒"
              onPress={buyRemoveAds}
              disabled={buying}
              color={THEME.purple}
              shade={THEME.purpleDark}
              s={s}
              fontSize={18}
            />
          )}
          <GameButton title="Restore purchase" onPress={restore} disabled={buying} color="#B3A9D6" shade="#8E82B8" s={s} fontSize={14} />
        </Card>
          </>
        ) : null}
      </ScrollView>
      <Toast toast={toast} top={insets.top + 70 * s} s={s} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: THEME.skyTop, alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#FFFFFF', fontFamily: FONT.bold },
  coins: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: THEME.ink },
  coinText: { color: THEME.textInk, fontFamily: FONT.bold },
  tabs: { flexDirection: 'row' },
  tab: { backgroundColor: '#FFFFFF', borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  tabText: { color: THEME.textInk, fontFamily: FONT.bold },
  section: { color: '#FFFFFF', fontFamily: FONT.bold },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  card: { backgroundColor: THEME.cream, borderColor: THEME.ink },
  preview: { alignItems: 'center', overflow: 'hidden' },
  themeIcon: { position: 'absolute', alignSelf: 'center' },
  skinIcon: { position: 'absolute' },
  name: { color: THEME.textInk, fontFamily: FONT.bold, textAlign: 'center' },
  desc: { color: THEME.textInk, fontFamily: FONT.semi, textAlign: 'center' },
  freeRow: { flexDirection: 'row', alignItems: 'center' },
  packCoins: { color: THEME.accent, fontFamily: FONT.bold, textAlign: 'center' },
  tag: { position: 'absolute', borderColor: THEME.ink, flexShrink: 0 },
  tagText: { color: '#FFFFFF', fontFamily: FONT.bold },
});

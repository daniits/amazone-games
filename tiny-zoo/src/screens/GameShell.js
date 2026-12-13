import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Background from '../components/Background';
import GameHeader from '../components/GameHeader';
import RewardModal from '../components/RewardModal';
import { GAME_BY_ID } from '../constants/games';
import { useApp } from '../context/AppContext';
import SoundManager from '../services/SoundManager';
import Voice from '../services/Voice';
import { useLayout } from '../utils/layout';
import ColorFeedGame from './games/ColorFeedGame';
import CountGame from './games/CountGame';
import FindAnimalGame from './games/FindAnimalGame';
import MemoryGame from './games/MemoryGame';
import ShapePuzzleGame from './games/ShapePuzzleGame';
import TracingGame from './games/TracingGame';

const COMPONENTS = {
  colors: ColorFeedGame,
  shapes: ShapePuzzleGame,
  count: CountGame,
  abc: TracingGame,
  memory: MemoryGame,
  find: FindAnimalGame,
};

/**
 * Runs one game: a set of rounds (one dot each in the header), then the reward screen.
 * Each round is a fresh mount of the game component (key), which builds a new puzzle at the
 * game's current level. The component calls onRoundDone() after its own little celebration.
 * On the first round of a set it gets `intro` (how to play) to say before its first question.
 */
export default function GameShell({ gameId, onHome, onZoo }) {
  const game = GAME_BY_ID[gameId];
  const Game = COMPONENTS[gameId];
  const { progress, completeSet, advanceLetter } = useApp();
  const { s, w, h, insets } = useLayout();
  const [round, setRound] = useState(0);
  const [setKey, setSetKey] = useState(0);
  const [reward, setReward] = useState(null); // { newAnimal, stars }
  const timer = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
      Voice.stop();
    };
  }, [game]);

  const onRoundDone = useCallback(() => {
    SoundManager.play('star');
    if (gameId === 'abc') advanceLetter();
    const next = round + 1;
    if (next < game.roundsPerSet) {
      setRound(next);
      return;
    }
    setRound(next); // fills the last dot
    const { newAnimal } = completeSet(gameId);
    timer.current = setTimeout(() => {
      SoundManager.play(newAnimal ? 'unlock' : 'win');
      Voice.say(newAnimal ? `Great job! The ${newAnimal.name.toLowerCase()} joined your zoo!` : 'Great job! You are a star!');
      setReward({ newAnimal, stars: progress.stars + 1 });
    }, 500);
  }, [gameId, game, round, completeSet, advanceLetter, progress.stars]);

  const playAgain = useCallback(() => {
    setReward(null);
    setRound(0);
    setSetKey((k) => k + 1);
  }, []);

  const headerH = 64 * s;
  // The play area under the header, inside the safe area.
  const area = { width: w, height: h - headerH };
  const finished = round >= game.roundsPerSet;

  return (
    <View style={styles.root}>
      <Background />
      <View style={[styles.safe, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: insets.bottom }]}>
        <GameHeader title={game.title} color={game.color} rounds={game.roundsPerSet} done={round} onHome={onHome} s={s} />
        <View style={styles.flex}>
          {!finished ? (
            <Game
              key={`${setKey}-${round}`}
              level={progress.levels[gameId]}
              letterIndex={progress.nextLetter}
              zoo={progress.zoo}
              intro={round === 0 ? game.intro : null}
              area={area}
              s={s}
              onRoundDone={onRoundDone}
            />
          ) : null}
        </View>
      </View>
      {reward ? (
        <RewardModal newAnimal={reward.newAnimal} stars={reward.stars} s={s} onAgain={playAgain} onZoo={onZoo} onHome={onHome} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
});

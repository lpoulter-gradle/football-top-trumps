import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { players } from '../data/players';
import { Player } from '../types/Player';
import { Trophy, Shuffle, RotateCcw, Target, Zap, Footprints, Shield, Activity, ChevronDown, ChevronUp } from 'lucide-react';

const statIcons = {
  pace: Zap,
  shooting: Target,
  passing: Footprints,
  dribbling: Activity,
  defending: Shield,
  physical: Trophy,
};

const statColors = {
  pace: 'text-yellow-500',
  shooting: 'text-red-500',
  passing: 'text-green-500',
  dribbling: 'text-purple-500',
  defending: 'text-blue-500',
  physical: 'text-gray-500',
};

export const MobileBetterGame: React.FC = () => {
  const [playerDeck, setPlayerDeck] = useState<Player[]>([]);
  const [computerDeck, setComputerDeck] = useState<Player[]>([]);
  const [playerCard, setPlayerCard] = useState<Player | null>(null);
  const [computerCard, setComputerCard] = useState<Player | null>(null);
  const [selectedStat, setSelectedStat] = useState<keyof Player['stats'] | null>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameState, setGameState] = useState<'playing' | 'roundEnd' | 'gameOver'>('playing');
  const [winner, setWinner] = useState<'player' | 'computer' | null>(null);
  const [roundWinner, setRoundWinner] = useState<'player' | 'computer' | 'draw' | null>(null);
  const [showComputerDetail, setShowComputerDetail] = useState(false);

  useEffect(() => {
    startNewGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shuffleDeck = (deck: Player[]) => {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const startNewGame = () => {
    const shuffled = shuffleDeck(players);
    const half = Math.floor(shuffled.length / 2);
    const playerCards = shuffled.slice(0, half);
    const computerCards = shuffled.slice(half);

    setPlayerDeck(playerCards.slice(1));
    setComputerDeck(computerCards.slice(1));
    setPlayerCard(playerCards[0]);
    setComputerCard(computerCards[0]);
    setIsPlayerTurn(true);
    setGameState('playing');
    setWinner(null);
    setSelectedStat(null);
    setRoundWinner(null);
    setShowComputerDetail(false);
  };

  const handleStatSelect = (stat: keyof Player['stats']) => {
    if (!isPlayerTurn || gameState !== 'playing') return;

    setSelectedStat(stat);
    processRound(stat);
  };

  const processRound = (stat: keyof Player['stats']) => {
    if (!playerCard || !computerCard) return;

    const playerValue = playerCard.stats[stat];
    const computerValue = computerCard.stats[stat];

    let roundResult: 'player' | 'computer' | 'draw';
    if (playerValue > computerValue) {
      roundResult = 'player';
    } else if (computerValue > playerValue) {
      roundResult = 'computer';
    } else {
      roundResult = 'draw';
    }

    setRoundWinner(roundResult);
    setGameState('roundEnd');
    setShowComputerDetail(true);
  };

  const handleComputerTurn = () => {
    if (!computerCard || !playerCard) return;

    const stats = Object.keys(computerCard.stats) as (keyof Player['stats'])[];
    const bestStat = stats.reduce((best, stat) => {
      return computerCard.stats[stat] > computerCard.stats[best] ? stat : best;
    }, stats[0]);

    setSelectedStat(bestStat);
    processRound(bestStat);
  };

  const nextRound = () => {
    if (!playerCard || !computerCard) return;

    let newPlayerDeck = [...playerDeck];
    let newComputerDeck = [...computerDeck];

    if (roundWinner === 'player') {
      newPlayerDeck.push(playerCard, computerCard);
      setIsPlayerTurn(true);
    } else if (roundWinner === 'computer') {
      newComputerDeck.push(computerCard, playerCard);
      setIsPlayerTurn(false);
    } else {
      newPlayerDeck.push(playerCard);
      newComputerDeck.push(computerCard);
    }

    if (newPlayerDeck.length === 0) {
      setWinner('computer');
      setGameState('gameOver');
      return;
    } else if (newComputerDeck.length === 0) {
      setWinner('player');
      setGameState('gameOver');
      return;
    }

    const nextPlayerCard = newPlayerDeck[0];
    const nextComputerCard = newComputerDeck[0];

    setPlayerDeck(newPlayerDeck.slice(1));
    setComputerDeck(newComputerDeck.slice(1));
    setPlayerCard(nextPlayerCard);
    setComputerCard(nextComputerCard);
    setSelectedStat(null);
    setRoundWinner(null);
    setGameState('playing');
    setShowComputerDetail(false);

    if (!isPlayerTurn && roundWinner !== 'player') {
      setTimeout(() => handleComputerTurn(), 1500);
    }
  };

  useEffect(() => {
    if (!isPlayerTurn && gameState === 'playing') {
      setTimeout(() => handleComputerTurn(), 1500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlayerTurn, gameState]);

  const getStatColor = (value: number) => {
    if (value >= 90) return 'bg-gold text-black';
    if (value >= 80) return 'bg-green-600 text-white';
    if (value >= 70) return 'bg-blue-600 text-white';
    if (value >= 60) return 'bg-yellow-600 text-white';
    return 'bg-red-600 text-white';
  };

  return (
    <div className="min-h-screen bg-pastel-gradient flex flex-col relative">
      {/* Compact Header */}
      <div className="bg-white/95 text-gray-800 p-3 shadow-lg backdrop-blur-sm border-b-2 border-pastel-purple">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-gold" />
            <h1 className="text-lg font-bold">Top Trumps</h1>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="text-center">
              <p className="text-purple-600 font-bold text-lg">{playerDeck.length + (playerCard ? 1 : 0)}</p>
              <p className="text-xs text-gray-400">You</p>
            </div>
            <div className="text-center">
              <p className="text-blue-600 font-bold text-lg">{computerDeck.length + (computerCard ? 1 : 0)}</p>
              <p className="text-xs text-gray-400">CPU</p>
            </div>
          </div>
        </div>
      </div>

      {/* Computer Card Overlay - Compact */}
      {computerCard && (
        <div className={`transition-all duration-300 ${showComputerDetail ? 'h-auto' : 'h-20'} bg-gray-800/95 backdrop-blur-sm border-b-2 border-gray-700`}>
          <div className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-gradient-to-br from-pastel-lavender to-pastel-blue rounded-lg flex items-center justify-center">
                  <img
                    src={computerCard.image}
                    alt={computerCard.name}
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">{computerCard.name}</p>
                  <p className="text-gray-400 text-xs">{computerCard.team}</p>
                </div>
                <div className={`text-xl font-bold rounded px-2 py-0.5 ${getStatColor(computerCard.overall)}`}>
                  {computerCard.overall}
                </div>
              </div>
              {gameState === 'roundEnd' && (
                <button
                  onClick={() => setShowComputerDetail(!showComputerDetail)}
                  className="text-white/60 hover:text-white transition-colors"
                >
                  {showComputerDetail ? <ChevronUp /> : <ChevronDown />}
                </button>
              )}
            </div>

            {/* Expandable Stats Section */}
            {showComputerDetail && gameState === 'roundEnd' && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {Object.entries(computerCard.stats).map(([stat, value]) => {
                  const Icon = statIcons[stat as keyof typeof statIcons];
                  const isSelected = selectedStat === stat;
                  return (
                    <div
                      key={stat}
                      className={`flex items-center justify-between p-2 rounded ${
                        isSelected ? 'bg-gray-700 ring-2 ring-gold' : 'bg-gray-700/50'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${statColors[stat as keyof typeof statColors]}`} />
                      <span className="text-white font-bold text-sm">{value}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Game Status */}
      <div className="bg-gray-800/90 text-white p-2 text-center backdrop-blur-sm">
        {gameState === 'gameOver' ? (
          <div className="flex items-center justify-center gap-2">
            <span className="text-sm font-bold">
              {winner === 'player' ? '🏆 You Win!' : '💔 Computer Wins!'}
            </span>
            <Button
              onClick={startNewGame}
              size="sm"
              className="bg-gold text-black hover:bg-gold/90 h-7 px-3"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              New Game
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-sm font-medium">
              {isPlayerTurn ? "Your Turn - Pick a Stat!" : "Computer's Turn..."}
            </p>
            {roundWinner && (
              <p className="text-xs mt-1 font-bold">
                {roundWinner === 'player' && '✅ You won this round!'}
                {roundWinner === 'computer' && '❌ Computer won this round!'}
                {roundWinner === 'draw' && '🤝 It\'s a draw!'}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Player Card - Main Focus */}
      <div className={`flex-1 overflow-auto p-4 ${gameState === 'roundEnd' ? 'pb-20' : ''}`}>
        {playerCard && (
          <Card className={`w-full max-w-sm mx-auto ${roundWinner === 'player' ? 'ring-4 ring-gold animate-pulse' : ''} bg-gradient-to-br from-gray-900 to-gray-800 text-white`}>
            <div className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h2 className="text-xl font-bold">{playerCard.name}</h2>
                  <p className="text-sm text-gray-400">{playerCard.team}</p>
                  <p className="text-xs text-gray-500">{playerCard.nationality} • {playerCard.position}</p>
                </div>
                <div className={`text-2xl font-bold rounded-lg px-3 py-1 ${getStatColor(playerCard.overall)}`}>
                  {playerCard.overall}
                </div>
              </div>

              <div className="h-40 bg-gradient-to-br from-pitch-green to-field-green rounded-lg flex items-center justify-center mb-4">
                <img
                  src={playerCard.image}
                  alt={playerCard.name}
                  className="w-28 h-28 object-contain"
                />
              </div>

              <div className="space-y-2">
                {Object.entries(playerCard.stats).map(([stat, value]) => {
                  const Icon = statIcons[stat as keyof typeof statIcons];
                  const isSelected = selectedStat === stat;
                  const computerValue = computerCard?.stats[stat as keyof Player['stats']];
                  const showComparison = gameState === 'roundEnd' && isSelected;

                  return (
                    <Button
                      key={stat}
                      variant={isSelected ? "default" : "outline"}
                      className={`w-full justify-between p-3 ${
                        isPlayerTurn && gameState === 'playing' ? 'hover:bg-gray-700' : 'cursor-default'
                      } ${isSelected ? 'bg-gold text-black hover:bg-gold/90' : ''}`}
                      onClick={() => handleStatSelect(stat as keyof Player['stats'])}
                      disabled={!isPlayerTurn || gameState !== 'playing'}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={`w-5 h-5 ${statColors[stat as keyof typeof statColors]}`} />
                        <span className="capitalize font-semibold">{stat}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg">{value}</span>
                        {showComparison && computerValue !== undefined && (
                          <span className={`text-sm font-medium ${
                            value > computerValue ? 'text-green-500' :
                            value < computerValue ? 'text-red-500' :
                            'text-yellow-500'
                          }`}>
                            vs {computerValue}
                          </span>
                        )}
                      </div>
                    </Button>
                  );
                })}
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Next Round Button - Fixed Footer */}
      {gameState === 'roundEnd' && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700 shadow-2xl z-50">
          <Button
            onClick={nextRound}
            className="w-full bg-gold text-black hover:bg-gold/90 font-bold py-3 shadow-lg"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Next Round
          </Button>
        </div>
      )}
    </div>
  );
};
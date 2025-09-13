import React, { useState, useEffect } from 'react';
import { PlayerCard } from './PlayerCard';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { players } from '../data/players';
import { Player } from '../types/Player';
import { Trophy, Shuffle, RotateCcw, User, Monitor } from 'lucide-react';

export const MobileGame: React.FC = () => {
  const [playerDeck, setPlayerDeck] = useState<Player[]>([]);
  const [computerDeck, setComputerDeck] = useState<Player[]>([]);
  const [playerCard, setPlayerCard] = useState<Player | null>(null);
  const [computerCard, setComputerCard] = useState<Player | null>(null);
  const [selectedStat, setSelectedStat] = useState<keyof Player['stats'] | null>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameState, setGameState] = useState<'playing' | 'roundEnd' | 'gameOver'>('playing');
  const [winner, setWinner] = useState<'player' | 'computer' | null>(null);
  const [roundWinner, setRoundWinner] = useState<'player' | 'computer' | 'draw' | null>(null);
  const [activeTab, setActiveTab] = useState<'player' | 'computer'>('player');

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
    setActiveTab('player');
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
    // Auto switch to computer tab to show result
    setTimeout(() => setActiveTab('computer'), 500);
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
    setActiveTab('player');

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-field-green to-pitch-green flex flex-col">
      {/* Compact Header */}
      <div className="bg-gray-900/90 text-white p-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-gold" />
            <h1 className="text-lg font-bold">Top Trumps</h1>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="text-center">
              <p className="text-gold font-bold">{playerDeck.length + (playerCard ? 1 : 0)}</p>
              <p className="text-xs text-gray-400">You</p>
            </div>
            <div className="text-center">
              <p className="text-silver font-bold">{computerDeck.length + (computerCard ? 1 : 0)}</p>
              <p className="text-xs text-gray-400">CPU</p>
            </div>
          </div>
        </div>
      </div>

      {/* Game Status Bar */}
      <div className="bg-gray-800/90 text-white p-2 text-center">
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
              New
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-sm font-medium">
              {isPlayerTurn ? "Your Turn - Pick a Stat!" : "Computer's Turn..."}
            </p>
            {roundWinner && (
              <p className="text-xs mt-1">
                {roundWinner === 'player' && '✅ You won this round!'}
                {roundWinner === 'computer' && '❌ Computer won!'}
                {roundWinner === 'draw' && '🤝 Draw!'}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex bg-gray-700/50 border-b border-gray-600">
        <button
          onClick={() => setActiveTab('player')}
          className={`flex-1 py-2 px-4 text-sm font-medium transition-colors ${
            activeTab === 'player'
              ? 'bg-gray-800 text-white border-b-2 border-gold'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <User className="w-4 h-4 inline mr-1" />
          Your Card
        </button>
        <button
          onClick={() => setActiveTab('computer')}
          className={`flex-1 py-2 px-4 text-sm font-medium transition-colors ${
            activeTab === 'computer'
              ? 'bg-gray-800 text-white border-b-2 border-silver'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Monitor className="w-4 h-4 inline mr-1" />
          Computer
          {gameState === 'roundEnd' && (
            <span className="ml-1 inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          )}
        </button>
      </div>

      {/* Card Display Area */}
      <div className="flex-1 overflow-auto p-4 flex items-start justify-center">
        {activeTab === 'player' && playerCard && (
          <div className="w-full max-w-sm">
            <PlayerCard
              player={playerCard}
              isPlayerTurn={isPlayerTurn && gameState === 'playing'}
              onStatSelect={handleStatSelect}
              selectedStat={selectedStat}
              showAllStats={true}
              isWinner={gameState === 'roundEnd' && roundWinner === 'player'}
            />
          </div>
        )}

        {activeTab === 'computer' && computerCard && (
          <div className="w-full max-w-sm">
            <PlayerCard
              player={computerCard}
              isPlayerTurn={false}
              selectedStat={selectedStat}
              showAllStats={gameState === 'roundEnd'}
              isWinner={gameState === 'roundEnd' && roundWinner === 'computer'}
            />
            {gameState !== 'roundEnd' && (
              <div className="mt-4 text-center">
                <p className="text-white/60 text-sm">
                  Stats will be revealed after you make your choice
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Next Round Button */}
      {gameState === 'roundEnd' && (
        <div className="p-4 bg-gray-800/90">
          <Button
            onClick={nextRound}
            className="w-full bg-gold text-black hover:bg-gold/90"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Next Round
          </Button>
        </div>
      )}
    </div>
  );
};
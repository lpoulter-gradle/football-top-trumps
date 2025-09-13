import React, { useState, useEffect } from 'react';
import { PlayerCard } from './PlayerCard';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { players } from '../data/players';
import { Player } from '../types/Player';
import { Trophy, Shuffle, RotateCcw } from 'lucide-react';

export const Game: React.FC = () => {
  const [playerDeck, setPlayerDeck] = useState<Player[]>([]);
  const [computerDeck, setComputerDeck] = useState<Player[]>([]);
  const [playerCard, setPlayerCard] = useState<Player | null>(null);
  const [computerCard, setComputerCard] = useState<Player | null>(null);
  const [selectedStat, setSelectedStat] = useState<keyof Player['stats'] | null>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameState, setGameState] = useState<'playing' | 'roundEnd' | 'gameOver'>('playing');
  const [winner, setWinner] = useState<'player' | 'computer' | null>(null);
  const [roundWinner, setRoundWinner] = useState<'player' | 'computer' | 'draw' | null>(null);

  useEffect(() => {
    startNewGame();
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

    if (!isPlayerTurn && roundWinner !== 'player') {
      setTimeout(() => handleComputerTurn(), 1500);
    }
  };

  useEffect(() => {
    if (!isPlayerTurn && gameState === 'playing') {
      setTimeout(() => handleComputerTurn(), 1500);
    }
  }, [isPlayerTurn, gameState]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-field-green to-pitch-green p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-4 sm:mb-8">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white mb-2 flex items-center justify-center gap-2 sm:gap-3">
            <Trophy className="w-6 h-6 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gold" />
            <span className="hidden sm:inline">Football Top Trumps</span>
            <span className="sm:hidden">Top Trumps</span>
            <Trophy className="w-6 h-6 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gold" />
          </h1>
          <p className="text-white/80 text-sm sm:text-base lg:text-lg">Challenge the computer in this exciting card battle!</p>
        </div>

        <Card className="mb-4 sm:mb-6 bg-gray-900/90 text-white border-gray-700">
          <CardContent className="p-3 sm:p-4">
            <div className="flex justify-between items-center gap-2">
              <div className="text-center">
                <p className="text-xs sm:text-sm text-gray-400">Your Cards</p>
                <p className="text-xl sm:text-3xl font-bold text-gold">{playerDeck.length + (playerCard ? 1 : 0)}</p>
              </div>
              <div className="text-center flex-1">
                {gameState === 'gameOver' ? (
                  <div>
                    <p className="text-base sm:text-xl lg:text-2xl font-bold mb-2">
                      {winner === 'player' ? '🏆 You Win!' : '💔 Computer Wins!'}
                    </p>
                    <Button onClick={startNewGame} className="bg-gold text-black hover:bg-gold/90 text-sm sm:text-base">
                      <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      New Game
                    </Button>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm sm:text-base lg:text-lg">
                      {isPlayerTurn ? "Your Turn!" : "Computer's Turn..."}
                    </p>
                    {isPlayerTurn && (
                      <p className="text-xs sm:text-sm text-gray-400 mt-1">Pick a Stat</p>
                    )}
                    {roundWinner && (
                      <p className="text-sm sm:text-lg lg:text-xl font-bold mt-1 sm:mt-2">
                        {roundWinner === 'player' && '✅ You won!'}
                        {roundWinner === 'computer' && '❌ Computer won!'}
                        {roundWinner === 'draw' && '🤝 Draw!'}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="text-center">
                <p className="text-xs sm:text-sm text-gray-400">Computer</p>
                <p className="text-xl sm:text-3xl font-bold text-silver">{computerDeck.length + (computerCard ? 1 : 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col lg:flex-row justify-center items-center gap-4 sm:gap-6 lg:gap-8">
          {playerCard && (
            <div className="w-full flex flex-col items-center">
              <h2 className="text-white text-base sm:text-lg lg:text-xl font-bold mb-2 sm:mb-4 text-center">Your Card</h2>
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

          {computerCard && (
            <div className="w-full flex flex-col items-center">
              <h2 className="text-white text-base sm:text-lg lg:text-xl font-bold mb-2 sm:mb-4 text-center">Computer's Card</h2>
              <PlayerCard
                player={computerCard}
                isPlayerTurn={false}
                selectedStat={selectedStat}
                showAllStats={gameState === 'roundEnd'}
                isWinner={gameState === 'roundEnd' && roundWinner === 'computer'}
              />
            </div>
          )}
        </div>

        {gameState === 'roundEnd' && (
          <div className="flex justify-center mt-4 sm:mt-6">
            <Button
              onClick={nextRound}
              size="lg"
              className="bg-gold text-black hover:bg-gold/90 text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-3"
            >
              <Shuffle className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 sm:mr-2" />
              Next Round
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
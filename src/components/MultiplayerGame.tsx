import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { PlayerCard } from './PlayerCard';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Player } from '../types/Player';
import { Trophy, Users, Loader2, WifiOff, UserX } from 'lucide-react';

interface GameState {
  gameId: string;
  players: Record<string, any>;
  currentTurn: string;
  selectedStat: string | null;
  roundWinner: string | null;
  gameState: 'playing' | 'roundEnd' | 'gameOver';
  yourId: string;
  opponentCard: Player | null;
}

export const MultiplayerGame: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'searching' | 'matched'>('connecting');
  const [playerCard, setPlayerCard] = useState<Player | null>(null);
  const [opponentCard, setOpponentCard] = useState<Player | null>(null);
  const [playerScore, setPlayerScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [selectedStat, setSelectedStat] = useState<keyof Player['stats'] | null>(null);
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [roundWinner, setRoundWinner] = useState<string | null>(null);
  const [gameWinner, setGameWinner] = useState<string | null>(null);
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);

  useEffect(() => {
    // Connect to Socket.io server
    const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';
    const newSocket = io(socketUrl);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setConnectionStatus('connected');
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnectionStatus('disconnected');
    });

    newSocket.on('waitingForOpponent', () => {
      setConnectionStatus('searching');
    });

    newSocket.on('matchFound', (data) => {
      console.log('Match found!', data);
      setConnectionStatus('matched');
    });

    newSocket.on('gameState', (state: GameState) => {
      console.log('Game state received:', state);
      setGameState(state);
      setCurrentGameId(state.gameId);
      setMyPlayerId(state.yourId);

      const myData = state.players[state.yourId];
      setPlayerCard(myData.currentCard);
      setPlayerScore(myData.score);

      const opponentId = Object.keys(state.players).find(id => id !== state.yourId);
      if (opponentId) {
        const opponentData = state.players[opponentId];
        setOpponentScore(opponentData.score);
        // Don't set opponent card here - wait for round result
        // Reset opponent card for new round
        setOpponentCard(null);
      }

      setIsMyTurn(state.currentTurn === state.yourId);
      setSelectedStat(null);
      setRoundWinner(null);
    });

    newSocket.on('roundResult', (data) => {
      console.log('Round result:', data);
      setSelectedStat(data.selectedStat);

      // Use the myPlayerId directly from state instead of gameState
      setGameState(prev => {
        if (!prev) return prev;
        const opponentId = Object.keys(data.cards).find(id => id !== prev.yourId);
        if (opponentId) {
          setOpponentCard(data.cards[opponentId]);
        }

        if (data.roundWinner === prev.yourId) {
          setRoundWinner('you');
        } else if (data.roundWinner === 'draw') {
          setRoundWinner('draw');
        } else {
          setRoundWinner('opponent');
        }
        return prev;
      });
    });

    newSocket.on('gameOver', (data) => {
      console.log('Game over:', data);
      setGameState(prev => {
        if (!prev) return prev;
        setGameWinner(data.winner === prev.yourId ? 'you' : 'opponent');
        return prev;
      });
    });

    newSocket.on('opponentDisconnected', () => {
      console.log('Opponent disconnected');
      setConnectionStatus('disconnected');
      alert('Your opponent has disconnected!');
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const findMatch = () => {
    if (socket) {
      setConnectionStatus('searching');
      socket.emit('findMatch');
    }
  };

  const handleStatSelect = (stat: keyof Player['stats']) => {
    if (!socket || !currentGameId || !isMyTurn) return;

    console.log('Selecting stat:', stat, 'GameID:', currentGameId);
    socket.emit('selectStat', {
      gameId: currentGameId,
      stat
    });
  };

  const handleNextRound = () => {
    if (!socket || !currentGameId) return;

    socket.emit('nextRound', {
      gameId: currentGameId
    });
  };

  // Lobby/Waiting Screen
  if (connectionStatus !== 'matched' || !gameState) {
    return (
      <div className="min-h-screen bg-pastel-gradient flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/95 shadow-2xl border-2 border-pastel-purple">
          <CardContent className="p-8">
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <Trophy className="w-16 h-16 text-purple-500" />
              </div>
              <h1 className="text-3xl font-bold text-gray-800">Football Top Trumps</h1>
              <p className="text-lg text-gray-600">Multiplayer Mode</p>

              {connectionStatus === 'connecting' && (
                <div className="space-y-4">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto" />
                  <p>Connecting to server...</p>
                </div>
              )}

              {connectionStatus === 'connected' && (
                <div className="space-y-4">
                  <Users className="w-12 h-12 mx-auto text-green-500" />
                  <p className="text-green-400">Connected to server</p>
                  <Button
                    onClick={findMatch}
                    className="w-full bg-gold text-black hover:bg-gold/90 text-lg py-6"
                  >
                    Find Opponent
                  </Button>
                </div>
              )}

              {connectionStatus === 'searching' && (
                <div className="space-y-4">
                  <Loader2 className="w-12 h-12 animate-spin mx-auto text-gold" />
                  <p className="text-gold">Searching for opponent...</p>
                  <p className="text-sm text-gray-400">This may take a moment</p>
                </div>
              )}

              {connectionStatus === 'disconnected' && (
                <div className="space-y-4">
                  <WifiOff className="w-12 h-12 mx-auto text-red-500" />
                  <p className="text-red-400">Connection lost</p>
                  <Button
                    onClick={() => window.location.reload()}
                    className="w-full bg-red-600 hover:bg-red-700"
                  >
                    Reconnect
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Game Screen
  return (
    <div className="min-h-screen bg-pastel-gradient p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-5xl font-bold text-white mb-2">
            <Trophy className="inline w-8 h-8 sm:w-12 sm:h-12 text-gold mr-2" />
            Multiplayer Match
            <Trophy className="inline w-8 h-8 sm:w-12 sm:h-12 text-gold ml-2" />
          </h1>
        </div>

        {/* Score Board */}
        <Card className="mb-6 bg-gray-900/90 text-white border-gray-700">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div className="text-center">
                <p className="text-sm text-gray-400">Your Cards</p>
                <p className="text-3xl font-bold text-gold">{playerScore}</p>
              </div>

              <div className="text-center flex-1">
                {gameWinner ? (
                  <div>
                    <p className="text-2xl font-bold mb-2">
                      {gameWinner === 'you' ? '🏆 You Win!' : '💔 You Lose!'}
                    </p>
                    <Button
                      onClick={findMatch}
                      className="bg-gold text-black hover:bg-gold/90"
                    >
                      Find New Match
                    </Button>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-medium">
                      {isMyTurn ? "Your Turn - Pick a Stat!" : "Opponent's Turn..."}
                    </p>
                    {roundWinner && (
                      <p className="text-xl font-bold mt-2">
                        {roundWinner === 'you' && '✅ You won this round!'}
                        {roundWinner === 'opponent' && '❌ Opponent won this round!'}
                        {roundWinner === 'draw' && '🤝 It\'s a draw!'}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-400">Opponent</p>
                <p className="text-3xl font-bold text-silver">{opponentScore}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cards Display */}
        <div className="flex flex-col lg:flex-row justify-center items-start gap-6 lg:gap-8">
          {playerCard && (
            <div>
              <h2 className="text-white text-xl font-bold mb-4 text-center">Your Card</h2>
              <PlayerCard
                player={playerCard}
                isPlayerTurn={isMyTurn && !roundWinner}
                onStatSelect={handleStatSelect}
                selectedStat={selectedStat}
                showAllStats={true}
                isWinner={roundWinner === 'you'}
              />
            </div>
          )}

          <div>
            <h2 className="text-white text-xl font-bold mb-4 text-center">Opponent's Card</h2>
            {opponentCard ? (
              <PlayerCard
                player={opponentCard}
                isPlayerTurn={false}
                selectedStat={selectedStat}
                showAllStats={!!roundWinner}
                isWinner={roundWinner === 'opponent'}
              />
            ) : (
              <div className="w-full max-w-[320px] sm:w-80 bg-white/50 backdrop-blur-sm rounded-lg p-8 border-2 border-pastel-purple">
                <div className="text-center space-y-4">
                  <div className="w-32 h-32 mx-auto bg-pastel-lavender/50 rounded-lg flex items-center justify-center">
                    <span className="text-6xl">?</span>
                  </div>
                  <p className="text-gray-600 font-semibold">Hidden Card</p>
                  <p className="text-sm text-gray-500">Card will be revealed after stat selection</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Next Round Button */}
        {roundWinner && !gameWinner && (
          <div className="flex justify-center mt-6">
            <Button
              onClick={handleNextRound}
              size="lg"
              className="bg-gold text-black hover:bg-gold/90"
            >
              Next Round
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
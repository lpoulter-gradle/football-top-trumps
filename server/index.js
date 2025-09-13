const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3004",
    methods: ["GET", "POST"]
  }
});

// Game state management
const games = new Map();
const waitingPlayers = [];

// Player data (same as frontend)
const playerCards = [
  { id: '1', name: 'Cristiano Ronaldo', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CR7', team: 'Al Nassr', nationality: 'Portugal', position: 'ST', overall: 89,
    stats: { pace: 81, shooting: 92, passing: 78, dribbling: 84, defending: 35, physical: 77 }},
  { id: '2', name: 'Lionel Messi', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LM10', team: 'Inter Miami', nationality: 'Argentina', position: 'RW', overall: 90,
    stats: { pace: 80, shooting: 89, passing: 90, dribbling: 94, defending: 34, physical: 64 }},
  { id: '3', name: 'Kylian Mbappé', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KM7', team: 'Real Madrid', nationality: 'France', position: 'ST', overall: 91,
    stats: { pace: 97, shooting: 89, passing: 80, dribbling: 92, defending: 36, physical: 76 }},
  { id: '4', name: 'Erling Haaland', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=EH9', team: 'Manchester City', nationality: 'Norway', position: 'ST', overall: 91,
    stats: { pace: 89, shooting: 94, passing: 65, dribbling: 80, defending: 45, physical: 88 }},
  { id: '5', name: 'Kevin De Bruyne', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KDB17', team: 'Manchester City', nationality: 'Belgium', position: 'CM', overall: 91,
    stats: { pace: 74, shooting: 86, passing: 93, dribbling: 87, defending: 64, physical: 78 }},
  { id: '6', name: 'Virgil van Dijk', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=VVD4', team: 'Liverpool', nationality: 'Netherlands', position: 'CB', overall: 89,
    stats: { pace: 75, shooting: 60, passing: 71, dribbling: 70, defending: 91, physical: 86 }},
  { id: '7', name: 'Mohamed Salah', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MS11', team: 'Liverpool', nationality: 'Egypt', position: 'RW', overall: 89,
    stats: { pace: 90, shooting: 87, passing: 81, dribbling: 89, defending: 45, physical: 75 }},
  { id: '8', name: 'Robert Lewandowski', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=RL9', team: 'Barcelona', nationality: 'Poland', position: 'ST', overall: 90,
    stats: { pace: 75, shooting: 91, passing: 79, dribbling: 85, defending: 44, physical: 82 }},
  { id: '9', name: 'Neymar Jr', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=NJ10', team: 'Al Hilal', nationality: 'Brazil', position: 'LW', overall: 89,
    stats: { pace: 85, shooting: 83, passing: 86, dribbling: 94, defending: 37, physical: 61 }},
  { id: '10', name: 'Luka Modrić', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LM10RM', team: 'Real Madrid', nationality: 'Croatia', position: 'CM', overall: 87,
    stats: { pace: 72, shooting: 76, passing: 89, dribbling: 88, defending: 71, physical: 65 }},
  { id: '11', name: 'Karim Benzema', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KB9', team: 'Al Ittihad', nationality: 'France', position: 'ST', overall: 89,
    stats: { pace: 76, shooting: 88, passing: 81, dribbling: 87, defending: 39, physical: 78 }},
  { id: '12', name: 'Jude Bellingham', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=JB5', team: 'Real Madrid', nationality: 'England', position: 'CM', overall: 86,
    stats: { pace: 79, shooting: 75, passing: 78, dribbling: 82, defending: 77, physical: 84 }},
  { id: '13', name: 'Bukayo Saka', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BS7', team: 'Arsenal', nationality: 'England', position: 'RW', overall: 85,
    stats: { pace: 87, shooting: 80, passing: 79, dribbling: 86, defending: 63, physical: 71 }},
  { id: '14', name: 'Alisson Becker', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AB1', team: 'Liverpool', nationality: 'Brazil', position: 'GK', overall: 89,
    stats: { pace: 56, shooting: 85, passing: 85, dribbling: 86, defending: 89, physical: 90 }},
  { id: '15', name: 'Vinicius Junior', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=VJ20', team: 'Real Madrid', nationality: 'Brazil', position: 'LW', overall: 86,
    stats: { pace: 95, shooting: 79, passing: 75, dribbling: 90, defending: 29, physical: 68 }},
  { id: '16', name: 'Rodri', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=R16', team: 'Manchester City', nationality: 'Spain', position: 'CDM', overall: 87,
    stats: { pace: 64, shooting: 74, passing: 82, dribbling: 78, defending: 85, physical: 84 }}
];

function shuffleDeck(deck) {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createGame(player1Id, player2Id) {
  const shuffled = shuffleDeck(playerCards);
  const half = Math.floor(shuffled.length / 2);

  return {
    id: Math.random().toString(36).substr(2, 9),
    players: {
      [player1Id]: {
        id: player1Id,
        deck: shuffled.slice(0, half - 1),
        currentCard: shuffled[half - 1],
        score: half
      },
      [player2Id]: {
        id: player2Id,
        deck: shuffled.slice(half, shuffled.length - 1),
        currentCard: shuffled[shuffled.length - 1],
        score: half
      }
    },
    currentTurn: Math.random() > 0.5 ? player1Id : player2Id,
    selectedStat: null,
    roundWinner: null,
    gameState: 'playing'
  };
}

io.on('connection', (socket) => {
  console.log('New player connected:', socket.id);

  // Join matchmaking
  socket.on('findMatch', () => {
    console.log('Player looking for match:', socket.id);

    if (waitingPlayers.length > 0) {
      // Match found
      const opponent = waitingPlayers.pop();
      const game = createGame(socket.id, opponent.id);
      games.set(game.id, game);

      // Join both players to the game room
      socket.join(game.id);
      opponent.join(game.id);

      // Store game ID on socket for cleanup
      socket.gameId = game.id;
      opponent.gameId = game.id;

      // Notify both players
      io.to(game.id).emit('matchFound', {
        gameId: game.id,
        players: Object.keys(game.players),
        currentTurn: game.currentTurn
      });

      // Send initial game state to each player
      socket.emit('gameState', {
        ...game,
        gameId: game.id,
        yourId: socket.id,
        opponentCard: null // Hide opponent's card initially
      });

      opponent.emit('gameState', {
        ...game,
        gameId: game.id,
        yourId: opponent.id,
        opponentCard: null // Hide opponent's card initially
      });

    } else {
      // Wait for opponent
      waitingPlayers.push(socket);
      socket.emit('waitingForOpponent');
    }
  });

  // Handle stat selection
  socket.on('selectStat', ({ gameId, stat }) => {
    console.log('Stat selected:', stat, 'GameID:', gameId, 'Player:', socket.id);
    const game = games.get(gameId);
    if (!game) {
      console.log('Game not found:', gameId);
      return;
    }
    if (game.currentTurn !== socket.id) {
      console.log('Not player turn. Current turn:', game.currentTurn, 'Player:', socket.id);
      return;
    }

    game.selectedStat = stat;

    // Calculate round winner
    const player = game.players[socket.id];
    const opponentId = Object.keys(game.players).find(id => id !== socket.id);
    const opponent = game.players[opponentId];

    const playerValue = player.currentCard.stats[stat];
    const opponentValue = opponent.currentCard.stats[stat];

    if (playerValue > opponentValue) {
      game.roundWinner = socket.id;
    } else if (opponentValue > playerValue) {
      game.roundWinner = opponentId;
    } else {
      game.roundWinner = 'draw';
    }

    game.gameState = 'roundEnd';

    // Reveal cards to both players
    io.to(gameId).emit('roundResult', {
      selectedStat: stat,
      roundWinner: game.roundWinner,
      cards: {
        [socket.id]: player.currentCard,
        [opponentId]: opponent.currentCard
      }
    });
  });

  // Handle next round
  socket.on('nextRound', ({ gameId }) => {
    const game = games.get(gameId);
    if (!game) return;

    const playerId = socket.id;
    const opponentId = Object.keys(game.players).find(id => id !== playerId);
    const player = game.players[playerId];
    const opponent = game.players[opponentId];

    // Move cards based on winner
    if (game.roundWinner === playerId) {
      player.deck.push(player.currentCard, opponent.currentCard);
      game.currentTurn = playerId;
    } else if (game.roundWinner === opponentId) {
      opponent.deck.push(opponent.currentCard, player.currentCard);
      game.currentTurn = opponentId;
    } else {
      // Draw - each player keeps their card
      player.deck.push(player.currentCard);
      opponent.deck.push(opponent.currentCard);
    }

    // Check for game over
    if (player.deck.length === 0) {
      game.gameState = 'gameOver';
      game.winner = opponentId;
      io.to(gameId).emit('gameOver', { winner: opponentId });
      games.delete(gameId);
      return;
    } else if (opponent.deck.length === 0) {
      game.gameState = 'gameOver';
      game.winner = playerId;
      io.to(gameId).emit('gameOver', { winner: playerId });
      games.delete(gameId);
      return;
    }

    // Deal new cards
    player.currentCard = player.deck.shift();
    opponent.currentCard = opponent.deck.shift();
    player.score = player.deck.length + 1;
    opponent.score = opponent.deck.length + 1;

    // Reset round state
    game.selectedStat = null;
    game.roundWinner = null;
    game.gameState = 'playing';

    // Send updated game state
    socket.emit('gameState', {
      ...game,
      gameId: game.id,
      yourId: playerId,
      opponentCard: null
    });

    io.to(opponentId).emit('gameState', {
      ...game,
      gameId: game.id,
      yourId: opponentId,
      opponentCard: null
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);

    // Remove from waiting list
    const waitingIndex = waitingPlayers.findIndex(p => p.id === socket.id);
    if (waitingIndex !== -1) {
      waitingPlayers.splice(waitingIndex, 1);
    }

    // Handle game abandonment
    if (socket.gameId) {
      const game = games.get(socket.gameId);
      if (game) {
        const opponentId = Object.keys(game.players).find(id => id !== socket.id);
        io.to(opponentId).emit('opponentDisconnected');
        games.delete(socket.gameId);
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});
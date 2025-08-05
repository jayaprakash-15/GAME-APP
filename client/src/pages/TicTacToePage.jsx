import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Link } from 'react-router-dom';

const TicTacToePage = ({ user }) => {
  const [game, setGame] = useState(null);
  const [gameId, setGameId] = useState('tic-tac-toe-game');
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    // Only establish a new connection if one doesn't exist
    const socket = io('http://localhost:5000');

    socket.on('update-game', (updatedGame) => {
      setGame(updatedGame);
    });
    socket.on('game-start', (players) => {
      setPlayer(players[0] === socket.id ? 'X' : 'O');
    });

    // Clean up function to prevent continuous disconnections
    return () => {
      socket.disconnect();
    };
  }, []); // The empty array ensures this effect runs only once

  const joinGame = () => {
    // Check if the socket is connected before emitting
    const socket = io('http://localhost:5000');
    socket.emit('join-game', gameId);
  };

  const handleCellClick = (index) => {
    const socket = io('http://localhost:5000');
    if (game && game.turn === player && !game.board[index] && !game.winner) {
      socket.emit('make-move', { gameId, index, player });
    }
  };

  const renderGameStatus = () => {
    if (!game || game.players.length < 2) {
      return "Waiting for another player...";
    }
    if (game.winner) {
      if (game.winner === 'draw') return "It's a draw!";
      return `Player ${game.winner} wins!`;
    }
    return `Current turn: Player ${game.turn}`;
  };
  
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-900 text-white">
        <p className="text-xl mb-4">Please log in to play games.</p>
        <Link to="/login" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
          Login
        </Link>
      </div>
    );
  }

  if (!game || game.players.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-900 text-white">
        <p className="text-xl mb-4">{renderGameStatus()}</p>
        <button onClick={joinGame} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition-colors">
          Join Game
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center p-8 bg-gray-900 text-white">
      <h2 className="text-3xl font-bold mb-4">Online Tic-Tac-Toe</h2>
      <p className="text-xl mb-4">You are Player {player}.</p>
      <p className="text-lg mb-6">{renderGameStatus()}</p>
      <div className="grid grid-cols-3 gap-2 w-72 h-72 mb-6">
        {game.board.map((cell, index) => (
          <div
            key={index}
            className="bg-gray-800 text-4xl flex items-center justify-center cursor-pointer rounded-lg hover:bg-gray-700 transition-colors"
            onClick={() => handleCellClick(index)}
          >
            {cell}
          </div>
        ))}
      </div>
      <Link to="/" className="text-blue-500 hover:underline">Back to Home</Link>
    </div>
  );
};

export default TicTacToePage;
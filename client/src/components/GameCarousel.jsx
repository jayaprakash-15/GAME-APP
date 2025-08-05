// client/src/components/GameCarousel.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const GameCarousel = ({ title, games, loading, error }) => {
  return (
    <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg shadow-xl transition-colors duration-300">
      <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">{title}</h2>
      {loading && <p className="text-gray-600 dark:text-gray-400">Loading games...</p>}
      {error && <p className="text-red-500">Error: {error}</p>}
      {!loading && !error && (
        <div className="flex overflow-x-auto gap-6 pb-4 scrollbar-thin scrollbar-thumb-gray-500 scrollbar-track-gray-300 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-900">
          {games.map((game) => (
            <div 
              key={game._id} 
              className="flex-none w-64 bg-white dark:bg-gray-700 rounded-lg shadow-md overflow-hidden transition-colors duration-300 transform hover:scale-105"
            >
              <img src={game.imageUrl} alt={game.title} className="w-full h-40 object-cover" />
              <div className="p-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">{game.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 h-10 overflow-hidden">{game.description}</p>
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-xl font-bold text-green-600 dark:text-green-400">${game.price}</span>
                  <Link 
                    to="/games"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors"
                  >
                    Rent Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GameCarousel;
// client/src/pages/HomePage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCarousel from '../components/GameCarousel';

const HomePage = ({ user }) => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const response = await fetch(`/api/games`);
        if (!response.ok) {
          throw new Error('Failed to fetch games');
        }
        const data = await response.json();
        setGames(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchGames();
  }, []);

  // Filter games for different sections
  const featuredGames = games.slice(0, 5); // Example: first 5 games
  const popularGames = games.slice(5); // Example: remaining games

  return (
    <div className="flex flex-col gap-12">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center py-24 px-4 bg-gray-900 dark:bg-gray-950 rounded-xl shadow-2xl">
        <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-4 animate-fade-in">
          Gaming is Your Playground
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mb-8 animate-fade-in delay-200">
          Discover, rent, and play a world of games, from indie gems to blockbuster hits.
        </p>
        <div className="space-x-4 animate-fade-in delay-400">
          <Link
            to="/games"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full text-lg transition-colors shadow-lg"
          >
            Explore All Games
          </Link>
          {!user && (
            <Link
              to="/register"
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-full text-lg transition-colors shadow-lg"
            >
              Join Now
            </Link>
          )}
        </div>
      </div>
      
      {/* Game Sections */}
      <GameCarousel 
        title="Featured Games" 
        games={featuredGames} 
        loading={loading} 
        error={error} 
      />

      <GameCarousel 
        title="Most Popular" 
        games={popularGames} 
        loading={loading} 
        error={error} 
      />

    </div>
  );
};

export default HomePage;
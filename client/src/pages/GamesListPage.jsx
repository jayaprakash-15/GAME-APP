// client/src/pages/GamesListPage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const GamesListPage = ({ user }) => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const fetchGames = async () => {
      try {
        setLoading(true);
        let query = '';
        if (searchTerm) {
          query += `search=${searchTerm}`;
        }
        if (selectedCategory && selectedCategory !== 'all') {
          query += `${searchTerm ? '&' : ''}category=${selectedCategory}`;
        }

        const response = await fetch(`/api/games?${query}`);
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
  }, [searchTerm, selectedCategory]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };
  
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSearchTerm(''); // Clear search when changing category
  };

  const categories = [
    { name: 'All Games', value: 'all' },
    { name: 'Top Free', value: 'free' },
    { name: 'Most Popular', value: 'popular' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-xl text-gray-700 dark:text-gray-400">Loading games...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-xl text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-6 text-center text-gray-900 dark:text-white">Available Games</h1>
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        {/* Category Buttons */}
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => handleCategoryChange(cat.value)}
              className={`px-4 py-2 rounded-full font-semibold transition-colors duration-300 ${
                selectedCategory === cat.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
        
        {/* Search Bar */}
        <input
          type="text"
          placeholder="Search for a game..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="w-full max-w-sm px-4 py-2 border rounded-lg bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-300"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {games.length > 0 ? (
          games.map((game) => (
            <Link key={game._id} to={`/games/${game._id}`} className="block">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col items-center p-6 transition-colors duration-300 hover:shadow-xl hover:scale-105">
                <img src={game.imageUrl} alt={game.title} className="w-full h-48 object-cover rounded-lg mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">{game.title}</h2>
                <p className="text-gray-600 dark:text-gray-400 text-center mb-4 flex-grow">{game.description}</p>
                <div className="mt-auto">
                  <span className="text-xl font-bold text-green-600 dark:text-green-400">${game.price}</span>
                  {user ? (
                    <span className="block mt-4 bg-blue-600 text-white font-bold py-2 px-6 rounded-lg text-center">
                      Rent Now
                    </span>
                  ) : (
                    <span className="block mt-4 bg-gray-400 text-white font-bold py-2 px-6 rounded-lg text-center">
                      Login to Rent
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))
        ) : (
          <p className="col-span-full text-center text-xl text-gray-700 dark:text-gray-400">No games found.</p>
        )}
      </div>
    </div>
  );
};

export default GamesListPage;
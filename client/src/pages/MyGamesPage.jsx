// client/src/pages/MyGamesPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MyGamesPage = ({ user }) => {
  const navigate = useNavigate();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchRentals = async () => {
      if (!user) return;
      try {
        const response = await fetch('/api/rentals');
        if (!response.ok) {
          throw new Error('Failed to fetch rentals');
        }
        const data = await response.json();
        setRentals(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRentals();
  }, [user]);

  const handleReturnGame = async (rentalId) => {
    if (window.confirm('Are you sure you want to return this game?')) {
      try {
        const response = await fetch(`/api/rentals/${rentalId}/return`, {
          method: 'PUT',
        });
        if (!response.ok) {
          throw new Error('Failed to return game');
        }
        // Optimistically update the UI to show the game has been returned
        setRentals(rentals.map(rental => 
          rental._id === rentalId ? { ...rental, isReturned: true } : rental
        ));
      } catch (err) {
        setError(err.message);
      }
    }
  };

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-700 dark:text-gray-400">
        <p className="text-xl">Loading your games...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full text-red-500">
        <p className="text-xl">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-6 text-center text-gray-900 dark:text-white">
        My Rented Games
      </h1>
      <div className="flex flex-col items-center">
        {rentals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-6xl">
            {rentals.map((rental) => (
              <div 
                key={rental._id} 
                className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden transition-colors duration-300"
              >
                <div className="flex items-center p-4 gap-4">
                  <img
                    src={rental.game.imageUrl}
                    alt={rental.game.title}
                    className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-grow">
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {rental.game.title}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      Rented on: {new Date(rental.rentalDate).toLocaleDateString()}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      Status: <span className={`font-semibold ${rental.isReturned ? 'text-green-500' : 'text-red-500'}`}>
                        {rental.isReturned ? 'Returned' : 'Active'}
                      </span>
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    {!rental.isReturned && (
                      <button
                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                        onClick={() => handleReturnGame(rental._id)}
                      >
                        Return
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xl text-gray-700 dark:text-gray-400 mt-10">
            You have not rented any games yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default MyGamesPage;
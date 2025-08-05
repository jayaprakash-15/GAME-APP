// client/src/pages/AdminDashboardPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboardPage = ({ user }) => {
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    imageUrl: ''
  });
  const [editingGameId, setEditingGameId] = useState(null);

  const fetchGames = async () => {
    try {
      const response = await fetch('/api/games');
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

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const response = await fetch('/api/admin/check');
        const data = await response.json();
        if (data.isAdmin) {
          setIsAdmin(true);
        } else {
          navigate('/');
        }
      } catch (err) {
        navigate('/');
      }
    };
    checkAdmin();
  }, [navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchGames();
    }
  }, [isAdmin]);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddGame = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        throw new Error('Failed to add game');
      }
      fetchGames();
      setFormData({ title: '', description: '', price: '', imageUrl: '' });
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEditClick = (game) => {
    setEditingGameId(game._id);
    setFormData({
      title: game.title,
      description: game.description,
      price: game.price,
      imageUrl: game.imageUrl
    });
  };

  const handleUpdateGame = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/games/${editingGameId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        throw new Error('Failed to update game');
      }
      fetchGames();
      setEditingGameId(null);
      setFormData({ title: '', description: '', price: '', imageUrl: '' });
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteGame = async (gameId) => {
    if (window.confirm('Are you sure you want to delete this game?')) {
      try {
        const response = await fetch(`/api/games/${gameId}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          throw new Error('Failed to delete game');
        }
        fetchGames();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  if (loading || !isAdmin) {
    return (
      <div className="flex items-center justify-center h-full text-gray-700 dark:text-gray-400">
        <p className="text-xl">Checking permissions...</p>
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
        Admin Dashboard
      </h1>

      <div className="flex flex-col items-center">
        {/* Add/Edit Game Form */}
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow-lg p-6 md:p-8 w-full max-w-4xl mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            {editingGameId ? 'Edit Game' : 'Add New Game'}
          </h2>
          <form onSubmit={editingGameId ? handleUpdateGame : handleAddGame} className="space-y-4">
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              placeholder="Game Title"
              className="w-full p-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
            <textarea
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              placeholder="Game Description"
              className="w-full p-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows="3"
              required
            />
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleFormChange}
              placeholder="Price"
              className="w-full p-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              step="0.01"
              required
            />
            <input
              type="text"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleFormChange}
              placeholder="Image URL"
              className="w-full p-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
              >
                {editingGameId ? 'Update Game' : 'Add Game'}
              </button>
              {editingGameId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingGameId(null);
                    setFormData({ title: '', description: '', price: '', imageUrl: '' });
                  }}
                  className="w-full bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List of Games */}
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow-lg p-6 md:p-8 w-full max-w-4xl">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Current Games
          </h2>
          <ul className="space-y-4">
            {games.map(game => (
              <li 
                key={game._id}
                className="flex flex-col md:flex-row items-center justify-between p-4 bg-white dark:bg-gray-700 rounded-lg shadow"
              >
                <div className="flex-grow text-gray-900 dark:text-white">
                  <span className="font-semibold">{game.title}</span> - ${game.price}
                </div>
                <div className="mt-4 md:mt-0 flex gap-2">
                  <button
                    onClick={() => handleEditClick(game)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteGame(game._id)}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
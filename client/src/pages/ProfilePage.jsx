// client/src/pages/ProfilePage.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ProfilePage = ({ user }) => {
  const navigate = useNavigate();

  useEffect(() => {
    // If user is not logged in, redirect to login page
    if (user === null) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) {
    return null; // Don't render anything if not logged in
  }

  return (
    <div className="flex flex-col items-center justify-center text-center p-8">
      <div className="bg-gray-800 p-10 rounded-lg shadow-2xl w-full max-w-lg">
        <img
          src={user.profilePhoto || 'https://placehold.co/150x150/png'}
          alt="Profile"
          className="w-36 h-36 rounded-full mx-auto mb-6 object-cover border-4 border-blue-500"
        />
        <h1 className="text-4xl font-bold text-white mb-2">Welcome, {user.displayName}</h1>
        <p className="text-lg text-gray-400 mb-6">{user.email}</p>
        <div className="flex justify-center space-x-4">
          <button
            onClick={() => navigate('/my-games')}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            My Games
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
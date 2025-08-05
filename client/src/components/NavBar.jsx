// client/src/components/NavBar.jsx
import { Link, useNavigate } from 'react-router-dom';

const NavBar = ({ user }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await fetch('/auth/logout');
    window.location.href = '/';
  };

  return (
    <nav className="bg-gray-800 text-white shadow-lg">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-blue-400 hover:text-blue-300 transition-colors">
          Gaming Hub
        </Link>
        <div className="flex items-center space-x-6">
          <Link to="/games" className="hover:text-blue-400 transition-colors">
            Games
          </Link>
          <Link to="/my-games" className="hover:text-blue-400 transition-colors">
            My Games
          </Link>
          {user ? (
            <>
              <Link to="/profile" className="hover:text-blue-400 transition-colors">
                Profile
              </Link>
              <Link to="/settings" className="hover:text-blue-400 transition-colors">
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                Login
              </Link>
              <Link to="/register" className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
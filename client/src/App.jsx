// client/src/App.jsx
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import HomePage from './pages/HomePage';
import GamesListPage from './pages/GamesListPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import MyGamesPage from './pages/MyGamesPage';
// Add this with your other page imports
import RentPage from './pages/RentPage';

const Layout = ({ user, setUser, theme, setTheme }) => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className={`min-h-screen bg-gray-900 text-gray-100 flex flex-col transition-colors duration-300 ${theme === 'dark' ? 'dark' : ''}`}>
      {!isLoginPage && <NavBar user={user} />}
      <main className="flex-grow container mx-auto px-4 py-8">
        <Outlet context={{ user, setUser, theme, setTheme }} />
      </main>
    </div>
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(
    localStorage.getItem('theme') || 'dark'
  );

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.className = theme;
  }, [theme]);

  useEffect(() => {
    fetch('/api/current_user')
      .then(res => res.json())
      .then(data => {
        if (data) {
          setUser(data);
        } else {
          setUser(null);
        }
      });
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout user={user} setUser={setUser} theme={theme} setTheme={setTheme} />}>
          <Route index element={<HomePage user={user} />} />
          <Route path="games" element={<GamesListPage user={user} />} />
          <Route path="profile" element={<ProfilePage user={user} />} />
          <Route path="settings" element={<SettingsPage user={user} theme={theme} setTheme={setTheme} />} />
          <Route path="my-games" element={<MyGamesPage user={user} />} />
          <Route path="login" element={<LoginPage setUser={setUser} />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
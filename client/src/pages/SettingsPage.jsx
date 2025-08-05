// client/src/pages/SettingsPage.jsx
const SettingsPage = ({ user, theme, setTheme }) => {
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 text-gray-400">
        <p className="text-2xl font-semibold">Please log in to view your settings.</p>
      </div>
    );
  }

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-6 text-center text-gray-900 dark:text-white">Account Settings</h1>
      <div className="bg-gray-200 dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-3xl mx-auto transition-colors duration-300">
        <div className="flex items-center space-x-6 mb-8">
          <img
            src={user.profilePhoto || 'https://placehold.co/100x100'}
            alt="Profile"
            className="w-24 h-24 rounded-full border-4 border-blue-400 object-cover"
          />
          <div>
            <h2 className="text-3xl font-semibold text-gray-900 dark:text-white">{user.displayName}</h2>
            <p className="text-gray-600 dark:text-gray-400">{user.email}</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-200">Appearance</h3>
          <div className="flex items-center justify-between bg-gray-300 dark:bg-gray-700 p-4 rounded-lg">
            <span className="text-gray-800 dark:text-gray-300">Theme</span>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 rounded-lg font-semibold transition-colors duration-300"
              style={{
                backgroundColor: theme === 'dark' ? '#3b82f6' : '#93c5fd', // Blue tones
                color: theme === 'dark' ? '#ffffff' : '#1e3a8a', // Text color
              }}
            >
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-200">Security</h3>
          <div className="flex items-center justify-between bg-gray-300 dark:bg-gray-700 p-4 rounded-lg">
            <span className="text-gray-800 dark:text-gray-300">Change Password</span>
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
              Change
            </button>
          </div>
          <div className="flex items-center justify-between bg-gray-300 dark:bg-gray-700 p-4 rounded-lg">
            <span className="text-gray-800 dark:text-gray-300">Delete Account</span>
            <button className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
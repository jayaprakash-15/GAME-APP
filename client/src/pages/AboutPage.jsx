import React from 'react';
    
const AboutPage = () => {
  return (
    <div className="flex flex-col items-center p-8 bg-gray-900 text-white">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg max-w-3xl w-full text-center">
        <h2 className="text-3xl font-bold mb-4">About Game Hub</h2>
        <p className="text-lg text-gray-400 mb-6">
          Welcome to Game Hub, the ultimate destination for online gaming. We provide a platform
          to play real-time multiplayer games and a library of games available for rent.
        </p>
        <p className="text-lg text-gray-400 mb-6">
          Our mission is to bring a seamless and engaging gaming experience to players everywhere.
          Connect with friends, discover new titles, and manage your game rentals all in one place.
        </p>
        <p className="text-lg text-gray-400">
          This website was built using the MERN stack (MongoDB, Express, React, Node.js) with
          real-time functionality powered by Socket.IO and secure payments via Stripe.
        </p>
      </div>
    </div>
  );
};

export default AboutPage;
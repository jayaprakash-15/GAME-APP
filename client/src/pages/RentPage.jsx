// client/src/pages/RentPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, useStripe, useElements, CardElement } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ user, game }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    if (!stripe || !elements) {
      return;
    }

    try {
      // 1. Create a PaymentIntent on the server
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: game._id }),
      });
      const { clientSecret } = await response.json();
      if (!clientSecret) {
        throw new Error('Failed to create payment intent on the server.');
      }

      // 2. Confirm the card payment on the client
      const { paymentIntent, error: stripeError } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      });

      if (stripeError) {
        setError(stripeError.message);
        setLoading(false);
        return;
      }

      // 3. If payment is successful, create a rental record
      if (paymentIntent.status === 'succeeded') {
        const rentResponse = await fetch('/api/rent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameId: game._id }),
        });
        const rentData = await rentResponse.json();

        if (rentResponse.ok) {
          alert('Game rented successfully!');
          navigate('/my-games');
        } else {
          setError(rentData.error || 'Failed to create rental record.');
          setLoading(false);
        }
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-200 dark:bg-gray-700 p-4 rounded-lg">
        <CardElement options={{
          style: {
            base: {
              fontSize: '16px',
              color: '#424770',
              '::placeholder': { color: '#aab7c4' },
            },
            invalid: { color: '#9e2146' },
          }
        }} />
      </div>
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <button
        type="submit"
        disabled={!stripe || loading}
        className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition-colors ${
          loading && 'opacity-50 cursor-not-allowed'
        }`}
      >
        {loading ? 'Processing...' : `Pay $${game?.price || '0.00'}`}
      </button>
    </form>
  );
};

const RentPage = ({ user }) => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchGameDetails = async () => {
      try {
        const response = await fetch(`/api/games/${gameId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch game details.');
        }
        const data = await response.json();
        setGame(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchGameDetails();
  }, [gameId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-700 dark:text-gray-400">
        <p className="text-xl">Loading game details...</p>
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
      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow-2xl p-6 md:p-10 transition-colors duration-300 max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Checkout for {game?.title}
        </h1>
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start mb-8">
          <div className="w-full md:w-1/3 flex-shrink-0">
            <img src={game?.imageUrl} alt={game?.title} className="w-full h-auto rounded-lg shadow-xl" />
          </div>
          <div className="w-full md:w-2/3">
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              ${game?.price || '0.00'}
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              You are about to rent this game for a one-time fee.
            </p>
          </div>
        </div>

        <Elements stripe={stripePromise}>
          <CheckoutForm game={game} user={user} />
        </Elements>
      </div>
    </div>
  );
};

export default RentPage;
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Elements, useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CheckoutForm = ({ gameId }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: 'http://localhost:5173/profile',
      },
      redirect: 'if_required'
    });

    if (error) {
      alert(error.message);
    } else {
      const res = await fetch('/api/rent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId })
      });

      if (res.ok) {
        alert('Payment successful and game rented!');
        navigate('/profile');
      } else {
        alert('Payment successful, but failed to confirm rental.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-gray-800 rounded-lg shadow-lg">
      <PaymentElement />
      <button className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition-colors" disabled={!stripe}>Pay</button>
    </form>
  );
};

const PaymentPage = ({ user }) => {
  const { gameId } = useParams();
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    if (user && gameId) {
      fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId })
      })
      .then(res => res.json())
      .then(data => {
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        } else {
          alert(data.error);
        }
      });
    }
  }, [user, gameId]);

  if (!user) {
    return <div className="text-center">Please log in to rent games.</div>;
  }

  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-full max-w-lg p-8 bg-gray-900 rounded-lg shadow-lg">
        <h2 className="text-3xl font-bold text-center mb-6">Checkout</h2>
        {clientSecret && stripePromise && (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm gameId={gameId} />
          </Elements>
        )}
      </div>
    </div>
  );
};

export default PaymentPage;
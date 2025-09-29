import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../services/axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: null, message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: null, message: '' });

    try {
      const response = await axios.post('/auth/forgot-password', { email });
      const successMessage = response?.data?.message ||
        'If an account matches this email, a password reset link has been sent.';
      setStatus({ type: 'success', message: successMessage });
      setEmail('');
    } catch (error) {
      const errorMessage = error.response?.data?.error ||
        'An error occurred while trying to reset the password. Please try again later.';
      setStatus({ type: 'error', message: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '1rem' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Forgot Password</h2>
      <p style={{ marginBottom: '1rem', color: '#555', textAlign: 'center' }}>
        Enter the email associated with your account and we will send you instructions to reset your password.
      </p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold', color: '#555' }}>
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          placeholder="Your email"
          style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', marginBottom: '1rem' }}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: '4px',
            background: isSubmitting ? '#6c757d' : '#007bff',
            color: '#fff',
            border: 'none',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            transition: 'background 0.3s ease',
          }}
        >
          {isSubmitting ? 'Sending...' : 'Send reset link'}
        </button>
      </form>
      {status.message && (
        <div
          style={{
            marginTop: '1rem',
            padding: '0.75rem',
            borderRadius: '4px',
            backgroundColor: status.type === 'success' ? '#d4edda' : '#f8d7da',
            color: status.type === 'success' ? '#155724' : '#721c24',
            border: `1px solid ${status.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
            textAlign: 'center',
          }}
        >
          {status.message}
        </div>
      )}
      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        <Link to="/login" style={{ color: '#007bff', textDecoration: 'none' }}>
          Back to login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
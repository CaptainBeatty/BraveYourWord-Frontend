// src/components/Login.jsx
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

const Login = ({ onClose }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    if (error) setError('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      await login(formData.email.trim(), formData.password);
      onClose?.();
      // redirige vers l’URL d’origine si présente (?next=/path)
      const next = new URLSearchParams(location.search).get('next') || '/';
      navigate(next, { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Échec de la connexion.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '400px', margin: '0 auto', padding: '1rem' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Connexion</h2>

      {error ? (
        <p role="alert" style={{ color: '#b00020', marginBottom: '0.75rem' }}>
          {error}
        </p>
      ) : null}

      <div style={{ marginBottom: '0.75rem' }}>
        <label htmlFor="email" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold', color: '#555' }}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="Votre email"
          value={formData.email}
          onChange={handleChange}
          required
          disabled={loading}
          style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="password" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold', color: '#555' }}>
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Votre mot de passe"
          value={formData.password}
          onChange={handleChange}
          required
          disabled={loading}
          style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          width: '100%',
          padding: '0.75rem',
          borderRadius: '4px',
          background: loading ? '#6ca8ff' : '#007bff',
          color: '#fff',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? 'Connexion…' : 'Se connecter'}
      </button>

      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        <Link to="/forgot-password" onClick={onClose} style={{ color: '#007bff', textDecoration: 'none' }}>
          Mot de passe oublié ?
        </Link>
      </div>
    </form>
  );
};

export default Login;

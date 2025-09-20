import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from '../services/axios';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!token) {
      setFeedback({ type: 'error', message: 'Lien de réinitialisation invalide ou expiré.' });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setFeedback({ type: 'error', message: 'Les mots de passe ne correspondent pas.' });
      return;
    }

    setLoading(true);
    setFeedback({ type: '', message: '' });

    try {
      const response = await axios.post('/auth/reset-password/', {
        token,
        password: formData.password,
      });

      setFeedback({
        type: 'success',
        message: response.data?.message || 'Votre mot de passe a été mis à jour avec succès.',
      });
      setFormData({ password: '', confirmPassword: '' });

      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error) {
      const errorMessage =
        error.response?.data?.error ||
        "Une erreur est survenue lors de la réinitialisation. Veuillez réessayer.";
      setFeedback({ type: 'error', message: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Créer un nouveau mot de passe</h2>
        <p style={styles.description}>
          Choisissez un nouveau mot de passe sécurisé pour votre compte.
        </p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label htmlFor="password" style={styles.label}>
            Nouveau mot de passe
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Entrez votre nouveau mot de passe"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={8}
            style={styles.input}
          />

          <label htmlFor="confirmPassword" style={styles.label}>
            Confirmer le mot de passe
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Confirmez votre nouveau mot de passe"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            minLength={8}
            style={styles.input}
          />

          {feedback.message && (
            <p
              style={{
                ...styles.feedback,
                color: feedback.type === 'success' ? '#0f5132' : '#842029',
                backgroundColor: feedback.type === 'success' ? '#d1e7dd' : '#f8d7da',
                borderColor: feedback.type === 'success' ? '#badbcc' : '#f5c2c7',
              }}
            >
              {feedback.message}
            </p>
          )}

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    padding: '2rem 1rem',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
    padding: '2rem',
  },
  title: {
    margin: '0 0 0.5rem',
    textAlign: 'center',
    fontSize: '1.75rem',
    color: '#1f1f1f',
  },
  description: {
    margin: '0 0 1.5rem',
    textAlign: 'center',
    color: '#6c757d',
    fontSize: '0.95rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  label: {
    fontWeight: '600',
    color: '#343a40',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid #ced4da',
    fontSize: '1rem',
    transition: 'border-color 0.2s ease-in-out',
  },
  feedback: {
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '0.95rem',
    textAlign: 'center',
  },
  button: {
    marginTop: '0.5rem',
    padding: '0.85rem',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#007bff',
    color: '#ffffff',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease-in-out',
  },
};

export default ResetPassword;

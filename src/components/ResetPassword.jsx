// src/components/ResetPassword.jsx
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../services/axios';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');

    if (newPassword.length < 8) {
      setErr('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (newPassword !== confirm) {
      setErr('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post(`/auth/reset-password/${token}`, { newPassword });
      setMsg(data?.message || 'Si le lien est valide, le mot de passe a été réinitialisé.');
      // Purge l’URL (token) de l’historique et redirige vers la connexion
      navigate('/login', { replace: true });
    } catch (e) {
      const status = e.response?.status;
      if (status === 400) {
        setErr(e.response?.data?.error || 'Lien invalide ou mot de passe non conforme.');
      } else if (status === 429) {
        setErr('Trop de tentatives. Réessaie plus tard.');
      } else {
        setErr('Une erreur est survenue. Réessaie.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Réinitialisation du mot de passe</h2>
        <form onSubmit={onSubmit} style={styles.form}>
          <label style={styles.label}>Nouveau mot de passe</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
            autoComplete="new-password"
            style={styles.input}
          />
          <label style={styles.label}>Confirmez le mot de passe</label>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            minLength={8}
            required
            autoComplete="new-password"
            style={styles.input}
          />

          {err && <p style={{ ...styles.alert, ...styles.alertError }}>{err}</p>}
          {msg && <p style={{ ...styles.alert, ...styles.alertOk }}>{msg}</p>}

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Mise à jour…' : 'Réinitialiser'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' },
  card: { width: '100%', maxWidth: 420, background: '#fff', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', padding: '2rem' },
  title: { margin: '0 0 1rem', textAlign: 'center' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  label: { fontWeight: 600, color: '#343a40' },
  input: { width: '100%', padding: '0.75rem', borderRadius: 8, border: '1px solid #ced4da', fontSize: '1rem' },
  alert: { padding: '0.75rem', borderRadius: 8, border: '1px solid', textAlign: 'center', fontSize: '0.95rem' },
  alertError: { color: '#842029', background: '#f8d7da', borderColor: '#f5c2c7' },
  alertOk: { color: '#0f5132', background: '#d1e7dd', borderColor: '#badbcc' },
  button: { padding: '0.85rem', borderRadius: 8, border: 'none', background: '#007bff', color: '#fff', fontWeight: 600, cursor: 'pointer' },
};

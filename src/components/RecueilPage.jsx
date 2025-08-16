// src/components/RecueilPage.jsx
import React, { useState, useEffect, useCallback  } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../services/axios';
import StoryCard from './StoryCard';
import Modal from './Modal';
import NewNouvelleForm from './NewNouvelleForm';
import { useAuth } from '../services/AuthContext';
import { useStories } from '../services/StoriesContext';
import './RecueilPage.css';

function RecueilPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addStory, updateStory, deleteStory } = useStories();

  const [recueil, setRecueil] = useState(null);
  const [nouvelles, setNouvelles] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

   const fetchRecueil = useCallback(async () => {
    try {
      const { data } = await axios.get(`/stories/${id}`);
      setRecueil(data);
      setNewTitle(data.title);
      setNewDesc(data.description || '');
      setNewDate(
        data.publicationDate
          ? new Date(data.publicationDate).toISOString().split('T')[0]
          : ''
      );
    } catch (err) {
      console.error('Erreur chargement recueil :', err);
    }
  }, [id]);

  const fetchNouvelles = useCallback(async () => {
    try {
      const { data } = await axios.get('/stories');
      const list = data.filter(
        s => s.genre === 'nouvelle' && String(s.recueil) === String(id)
      );
      setNouvelles(list);
    } catch (err) {
      console.error('Erreur chargement nouvelles :', err);
    }
  }, [id]);

  useEffect(() => {
    fetchRecueil();
    fetchNouvelles();
  }, [fetchRecueil, fetchNouvelles]);

  const saveInfo = async () => {
    try {
      await axios.put(`/stories/${id}`, {
        title: newTitle,
        description: newDesc,
        publicationDate: newDate,
      });
      await fetchRecueil();
    } catch (err) {
      console.error('Erreur sauvegarde recueil :', err);
    } finally {
      setEditMode(false);
    }
  };

  const confirmAndDelete = async () => {
    if (
      !window.confirm(
        'Supprimer le recueil ? Toutes les nouvelles associées seront aussi supprimées.'
      )
    )
      return;
    try {
      await axios.delete(`/stories?recueil=${id}`);
      await axios.delete(`/stories/${id}`);
      deleteStory(id);
      navigate('/');
    } catch (err) {
      console.error('Erreur suppression recueil :', err);
    }
  };

  const handleNouvelleCreated = async (created) => {
    try {
      const { data } = await axios.get(`/stories/${created._id}`);
      setNouvelles(prev => [...prev, data]);
      addStory(data);
    } catch (err) {
      console.error('Erreur récupération nouvelle créée :', err);
    } finally {
      setShowNewModal(false);
    }
  };

  const handleNouvelleUpdated = async (updated) => {
    try {
      const { data } = await axios.get(`/stories/${updated._id}`);
      setNouvelles(prev => prev.map(n => n._id === data._id ? data : n));
      updateStory(data);
    } catch (err) {
      console.error('Erreur récupération nouvelle modifiée :', err);
    }
  };

  if (!recueil) return <p>Chargement…</p>;

  const isAuthor = user && recueil.author && user.username === recueil.author.username;
  const fmtDate = d => (d ? new Date(d).toLocaleDateString() : 'Date inconnue');

  return (
    <div className="recueil">
      <h2 className="recueil__title">{recueil.title}</h2>
      <div className="recueil__meta">
        <p className="recueil__author">Par {recueil.author ? recueil.author.username : 'Anonyme'}</p>
        <p className="recueil__date">Publié le {fmtDate(recueil.publicationDate)}</p>
      </div>

      {recueil.description && (
        <p className="recueil__description">{recueil.description}</p>
      )}

      {isAuthor && (
        <div className="recueil__btnRow">
          <button className="recueil__btn" onClick={() => setEditMode(true)}>Modifier</button>
          <button className="recueil__btn" onClick={confirmAndDelete}>Supprimer</button>
          <button className="recueil__btn" onClick={() => setShowNewModal(true)}>Ajouter une nouvelle</button>
        </div>
      )}

      {editMode && (
        <div className="recueil__editBox">
          <input
            className="recueil__input"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            placeholder="Titre du recueil"
          />
          <textarea
            className="recueil__textarea"
            value={newDesc}
            onChange={e => setNewDesc(e.target.value)}
            placeholder="Description"
          />
          <input
            type="date"
            className="recueil__input"
            value={newDate}
            onChange={e => setNewDate(e.target.value)}
          />
          <div className="recueil__btnRow">
            <button className="recueil__btn" onClick={saveInfo}>Sauvegarder</button>
            <button className="recueil__btn" onClick={() => setEditMode(false)}>Annuler</button>
          </div>
        </div>
      )}

      <h3 className="recueil__subtitle">Nouvelles</h3>

      <div>
      {nouvelles.length ? (
        nouvelles.map(n => (
          <StoryCard
            key={n._id}
            story={n}
            onUpdate={handleNouvelleUpdated}
            onDelete={deleteStory}
          />
        ))
      ) : (
        <p>Aucune nouvelle.</p>
      )}
      </div>

      {showNewModal && (
        <Modal isOpen onClose={() => setShowNewModal(false)}>
          <NewNouvelleForm
            recueilId={id}
            onNouvelleCreated={handleNouvelleCreated}
            onClose={() => setShowNewModal(false)}
          />
        </Modal>
      )}
    </div>
  );
}

export default RecueilPage;

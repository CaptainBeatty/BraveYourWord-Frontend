// src/components/MyStory.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../services/axios';
import { useAuth } from '../services/AuthContext';
import { useStories } from '../services/StoriesContext';
import Modal from './Modal';
import Login from './Login';
import './MyStory.css';
import { vote } from '../services/likeService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faThumbsUp as faUpReg,
  faThumbsDown as faDownReg,
  faComment as faCommentReg,
} from '@fortawesome/free-regular-svg-icons';
import {
  faThumbsUp as faUpSolid,
  faThumbsDown as faDownSolid,
  faComment as faCommentSolid,
} from '@fortawesome/free-solid-svg-icons';
import { Editor } from '@tinymce/tinymce-react';
import DOMPurify from 'dompurify';

function MyStory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { deleteStory } = useStories();

  const [story, setStory] = useState(null);
  const [content, setContent] = useState('');

  // edit states
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPubDate, setNewPubDate] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // like/dislike
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);

  // comments inline
  const [comments, setComments] = useState([]);
  const [commentCount, setCommentCount] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: s } = await axios.get(`/stories/${id}`);
        setStory(s);
        setContent(s.content || '');
        setNewTitle(s.title || '');
        setNewDescription(s.description || '');
        setNewPubDate(
          s.publicationDate
            ? new Date(s.publicationDate).toISOString().split('T')[0]
            : '',
        );
        setLikes(s.likes || 0);
        setDislikes(s.dislikes || 0);
        setLiked(s.likedBy?.includes(user?.id));
        setDisliked(s.dislikedBy?.includes(user?.id));

        const { data: c } = await axios.get(`/comments/${id}`);
        setComments(c);
        setCommentCount(c.length);
      } catch (err) {
        if (err.response?.status === 404) {
          navigate('/');
          return;
        }
        console.error(err);
      }
    }
    fetchData();
  }, [id, user, navigate]);

  const handleLike = async () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    const res = await vote('stories', id, 'like');
    setLikes(res.likes);
    setDislikes(res.dislikes);
    setLiked((v) => !v);
    setDisliked(false);
  };

  const handleDislike = async () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    const res = await vote('stories', id, 'dislike');
    setLikes(res.likes);
    setDislikes(res.dislikes);
    setDisliked((v) => !v);
    setLiked(false);
  };

  const handleCommentToggle = () => {
    if (!user) {
      setShowLoginModal(true);
    } else {
      setShowComments((v) => !v);
    }
  };

  const handleCommentSubmit = async () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!newComment.trim()) return;
    try {
      const { data: newC } = await axios.post('/comments', {
        storyId: id,
        content: newComment,
      });
      setComments((prev) => [...prev, newC]);
      setCommentCount((prev) => prev + 1);
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/stories/${id}`);
      deleteStory(id);
      navigate('/');
    } catch (err) {
      console.error('Erreur suppression story:', err);
    }
  };

  if (!story) return <p>Chargement...</p>;

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString() : 'Date inconnue';
  const isAuthor = user?.username === story.author?.username;

  return (
    <div className="myStory">
      <h2 className="myStory__title">{story.title}</h2>
      <p className="myStory__author">
        Par {story.author?.username || 'Inconnu'}
      </p>
      <p className="myStory__date">
        Publiée le {formatDate(story.publicationDate)}
      </p>

      {/* Like / Dislike / Comments */}
      <div className="myStory__actions">
        <button className="myStory__iconBtn" onClick={handleLike}>
          <FontAwesomeIcon icon={liked ? faUpSolid : faUpReg} /> {likes}
        </button>
        <button className="myStory__iconBtn" onClick={handleDislike}>
          <FontAwesomeIcon icon={disliked ? faDownSolid : faDownReg} /> {dislikes}
        </button>
        <button className="myStory__iconBtn" onClick={handleCommentToggle}>
          <FontAwesomeIcon
            icon={showComments ? faCommentSolid : faCommentReg}
          />{' '}
          {commentCount}
        </button>
      </div>

      {/* Inline Comments Section */}
      {showComments && (
        <div className="myStory__comments">
          <h3>Commentaires ({commentCount})</h3>
          <div className="myStory__commentsList">
            {comments.map((c) => (
              <div key={c._id} className="myStory__commentItem">
                <strong>{c.userId.username}</strong> : {c.content}
              </div>
            ))}
          </div>
          <textarea
            className="myStory__textarea"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Écrire un commentaire"
          />
          <button className="myStory__btn" onClick={handleCommentSubmit}>
            Envoyer
          </button>
        </div>
      )}

      {/* Login Form Modal */}
      {showLoginModal && (
        <Modal isOpen onClose={() => setShowLoginModal(false)}>
          <Login onClose={() => setShowLoginModal(false)} />
        </Modal>
      )}

      {/* Author Edit Controls */}
      {isAuthor && (
        <div className="myStory__authorActions">
          <button
            className="myStory__btn"
            onClick={() => setIsEditingInfo(true)}
          >
            Modifier infos
          </button>
          <button
            className="myStory__btn"
            onClick={() => setIsEditingContent(true)}
          >
            Écriture
          </button>
          <button className="myStory__btn" onClick={handleDelete}>
            Supprimer
          </button>
        </div>
      )}

      {/* Edit Info Form */}
      {isEditingInfo && (
        <div className="myStory__editBox">
          <h3>Modifier informations</h3>
          <input
            className="myStory__input"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Titre"
          />
          <input
            className="myStory__input"
            type="date"
            value={newPubDate}
            onChange={(e) => setNewPubDate(e.target.value)}
          />
          <textarea
            className="myStory__textarea"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Description"
          />
          <div className="myStory__btnRow">
            <button
              className="myStory__btn"
              onClick={async () => {
                await axios.put(`/stories/${id}`, {
                  title: newTitle,
                  publicationDate: newPubDate,
                  description: newDescription,
                });
                setIsEditingInfo(false);
              }}
            >
              Sauvegarder
            </button>
            <button
              className="myStory__btn myStory__btn--ghost"
              onClick={() => setIsEditingInfo(false)}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      <h3 className="story__subtitle">Story</h3>

      {/* Edit Content Form */}
      {isEditingContent && (
        <div className="myStory__editBox">
          <h3>Mode écriture</h3>
          <Editor
            apiKey={process.env.REACT_APP_TINYMCE_API_KEY}
            value={content}
            onEditorChange={setContent}
            init={{
              menubar: false,
              plugins: 'lists link',
              toolbar:
                'undo redo | bold italic underline | bullist numlist | link | removeformat',
              height: 300,
              paste_data_images: false,
            }}
          />
          <div className="myStory__btnRow">
            <button
              className="myStory__btn"
              onClick={async () => {
                await axios.put(`/stories/${id}`, {
                  title: story.title,
                  content,
                });
                setIsEditingContent(false);
              }}
            >
              Sauvegarder
            </button>
            <button
              className="myStory__btn myStory__btn--ghost"
              onClick={() => setIsEditingContent(false)}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Story Content Display */}
      {!isEditingContent && (
        <div className="myStory__content">
          {content?.trim() ? (
            content.includes('<') ? (
              <div
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(content, {
                    FORBID_TAGS: ['script', 'style'],
                    FORBID_ATTRS: [
                      'onerror',
                      'onload',
                      'onclick',
                      'onmouseover',
                      'onfocus',
                      'onmouseenter',
                      'onmouseleave',
                      'onmouseup',
                      'onmousedown',
                      'onkeypress',
                      'onkeydown',
                      'onkeyup',
                      'style',
                    ],
                    ALLOWED_ATTR: [
                      'href',
                      'target',
                      'rel',
                      'src',
                      'alt',
                      'title',
                      'class',
                      'id',
                    ],
                  }),
                }}
              />
            ) : (
              <p>{content}</p>
            )
          ) : (
            <p>Aucun contenu.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default MyStory;

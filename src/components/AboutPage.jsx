import React, { useState, useEffect } from "react";
import "./AboutPage.css"; // tu peux renommer plus tard si tu veux
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope } from "@fortawesome/free-regular-svg-icons";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import api from "../services/axios";
import { useLocation } from "react-router-dom";


const AboutPage = () => {

  const location = useLocation();

    useEffect(() => {
        if (location.hash) {
            // attend que le DOM soit peint puis scroll
            setTimeout(() => {
      const el = document.querySelector(location.hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 0);
  }
}, [location.hash]);

  const [formData, setFormData] = useState({
    type: "contact",           // "contact" | "signalement"
    name: "",
    email: "",
    message: "",
    reportedUrl: "",           // requis si signalement
    legalReason: "",           // requis si signalement
    goodFaith: false           // requis si signalement
  });
  const [messageSent, setMessageSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setFormData((s) => ({ ...s, [name]: type === "checkbox" ? checked : value }));
  };

  const validate = () => {
    if (!formData.email) return "L’email est requis.";
    if (formData.type === "signalement") {
      if (!formData.reportedUrl) return "L’URL du contenu signalé est requise.";
      if (!formData.legalReason) return "Merci d’indiquer le motif légal du signalement.";
      if (!formData.goodFaith) return "Vous devez déclarer agir de bonne foi.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const v = validate();
    if (v) {
      setErrorMsg(v);
      return;
    }
    try {
      const payload = { ...formData };
      const response = await api.post("/contact", payload);
      if (response.status === 200) {
        setMessageSent(true);
        setFormData({
          type: "contact",
          name: "",
          email: "",
          message: "",
          reportedUrl: "",
          legalReason: "",
          goodFaith: false
        });
      } else {
        setErrorMsg("Erreur lors de l’envoi. Réessaie plus tard.");
      }
    } catch (err) {
      console.error("Erreur lors de la soumission du formulaire:", err);
      setErrorMsg("Impossible d’envoyer le formulaire pour le moment.");
    }
  };

  return (
    <div className="about-liminal-container">
      {/* ---- À propos (sections d’origine conservées) ---- */}
      <section className="story">
        <h1 className="section-title">The story</h1>
        <p className="section-content">
          Le monde t'avais fait la promesse d'une vie d'abondance. 

Tu pensais que sa allait le faire. 

Que se soit à l'école ou dans la vie. Quelque chose à merder.

Tu as essayé de redresser la barre. 

Par la connaissance, par le sport et le développement personnel. 

Plus tu ramais, plus tu vieillissait. 

Tu regardais tel un spectateur cet autre qui te devançait. Cet autre, il était partout.

En guise de thérapie, tu balbutiait ton scripte sans cohérence. 

En écrivant ta vie sur Jeux Vidéos.com ou autre bordels online, tu pensait apaiser ta conscience. 
Tu écoutais les live de beaux parleur en pensant y trouver la lumière. Quand tu as essayé de dire quelques choses. Personne ne t’a écouté. Plus tu le faisais, plus tu t'enfonçait dans l'abîme.

Tu n’as jamais serré la reine du bal.

Tu 'arrive plus à faire ce rêve où tu la serre.

L'espoir s'est évaporé.

Tu as commencé a fonctionné de façon mécanique. Exécutant ton dure labeur chaque jour .

Un job pourri sans argent, le chômage

C'est comme une guerre,

Tranchées après tranchées. Collines après collines.

Tu n'a pas renoncé.

Ton cœur s'est refroidit comme une étoile morte.

Tel un observateur omniscient.

Tu regarde les autres déblatérer. Ils essayent de se débattre. 

Ils semblent ne pas comprendre.

Plus tu les regarde, plus tu te sens seul.

Tu est définitivement seul.<br /><br />

Auteur inconnu 

        </p>
      </section>
     {/* ---- À propos de l’application (écrivains amateurs) ---- */}
<section className="about-section">
  <h1 className="section-title">À propos de l’application</h1>
  <div className="section-content">
    <p>
      Cette application s’adresse aux <strong>écrivains amateurs</strong> qui veulent
      <strong> s’exprimer librement</strong>, <strong>publier leurs textes</strong> et recevoir une
      <strong> évaluation bienveillante</strong> de la communauté. Ici, le but n’est pas la compétition,
      mais <strong>le progrès</strong> et <strong>le plaisir d’écrire</strong>.
    </p>
  </div>
</section>

<section className="about-section">
  <h1 className="section-title">Pour qui ?</h1>
  <div className="section-content">
    <ul>
      <li>Celles et ceux qui débutent et veulent des retours simples et motivants.</li>
      <li>Les habitués qui cherchent un regard extérieur régulier.</li>
      <li>Les ateliers d’écriture et groupes qui souhaitent partager et s’entraider.</li>
    </ul>
  </div>
</section>

<section className="about-section">
  <h1 className="section-title">Comment ça marche ?</h1>
  <div className="section-content">
    <ol>
      <li>
        Écrivez et publiez votre histoire (brouillon possible avant publication).
      </li>
      <li>
        Les lecteurs découvrent votre texte et <strong>l’évaluent</strong> (appréciation,
        note et/ou commentaire selon les paramètres de l’application).
      </li>
      <li>
        Vous recevez des <strong>retours constructifs</strong> pour améliorer style, structure,
        rythme, personnages, etc.
      </li>
      <li>
        Vous pouvez <strong>réviser</strong> votre texte et suivre vos <strong>progrès</strong> dans le temps.
      </li>
    </ol>
  </div>
</section>

<section className="about-section">
  <h1 className="section-title">Esprit des évaluations</h1>
  <div className="section-content">
    <ul>
      <li>
        Des retours <strong>concrets et respectueux</strong> : ce qui fonctionne, ce qui peut être
        amélioré, des pistes d’édition.
      </li>
      <li>
        Pas de démolition gratuite : on vise l’<strong>entraide</strong> et la <strong>progression</strong>.
      </li>
      <li>
        Le <strong>plagiat</strong> et les contenus illicites sont interdits (voir
        <em> Règles de publication &amp; signalement</em> ci-dessous).
      </li>
    </ul>
  </div>
</section>



      {/* ---- Mentions légales ---- */}
      <section id="mentions-legales" className="about-section">
        <h1 className="section-title">Mentions légales</h1>
        <div className="section-content">
          <p><strong>Éditeur du site</strong><br />
            Site édité à titre non professionnel par son auteur.<br />
            Conformément à l’article 6 III-2 de la LCEN, l’éditeur conserve l’anonymat.
            Les éléments d’identification ont été communiqués à l’hébergeur.
          </p>

          <p><strong>Directeur de la publication</strong><br />
            L’éditeur du site (non-professionnel).
          </p>

          <p><strong>Hébergement</strong><br />
            {/* 👉 Si ton site est servi par Render, garde ce bloc : */}
            Render Services, Inc., 525 Brannan Street, Ste 300, San Francisco, CA 94107, USA — Tél. +1 415 881 5869 — dmca@render.com<br />
            {/* 👉 Si c’est GitHub Pages qui sert les pages au public, remplace par : */}<br />
            {/* GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA — Tél. +1 877 448 4820 */}
          </p>

          <p><strong>Dernière mise à jour</strong> : 31 août 2025.</p>
        </div>
      </section>

      {/* ---- Règles UGC & Signalement (DSA/LCEN) ---- */}
      <section id="signalement" className="about-section">
        <h1 className="section-title">Règles de publication &amp; signalement</h1>
        <div className="section-content">
          <p>
            Les utilisateurs publient des textes dont ils restent auteurs et responsables.
            Sont interdits : contenus illicites (apologie de crimes, incitation à la haine/violence, pédopornographie),
            diffamation, atteinte à la vie privée, contrefaçon, spam, etc.
          </p>
          <p>
            Vous pouvez signaler un contenu illicite via le formulaire ci-dessous. Merci d’indiquer l’<strong>URL exacte</strong>,
            le <strong>motif légal</strong>, et d’attester de votre <strong>bonne foi</strong>. Une notification de réception vous sera adressée
            et une <em>déclaration des motifs</em> sera fournie en cas de retrait/suspension.
          </p>
        </div>
      </section>

      {/* ---- Données personnelles & cookies ---- */}
      <section id="donnees-personnelles" className="about-section">
        <h1 className="section-title">Données personnelles &amp; cookies</h1>
        <div className="section-content">
          <p>
            <strong>Responsable de traitement</strong> : l’éditeur non-professionnel du site. Contact : via le formulaire ci-dessous.
          </p>
          <p>
            Les données du formulaire sont traitées pour répondre à votre demande et, le cas échéant, instruire un signalement.
            Base légale : intérêt légitime (gestion de la plateforme et de la modération). Durée de conservation : le temps nécessaire
            au traitement, puis archivage légal si requis. Vos droits (accès, rectification, effacement, opposition) peuvent être exercés
            via le même formulaire.
          </p>
          <p>
            <strong>Cookies</strong> : uniquement techniques si aucun outil de mesure/audience n’est utilisé. Si tu ajoutes des traceurs
            non essentiels (analytics, partage social…), pense au bandeau de consentement avec refus aussi simple que l’acceptation.
          </p>
        </div>
      </section>

      {/* ---- Formulaire Contact / Signalement ---- */}
      <section id="contact-form" className="contact-section">
        <h2>
          <FontAwesomeIcon icon={formData.type === "signalement" ? faTriangleExclamation : faEnvelope} />{" "}
          {formData.type === "signalement" ? "Signaler un contenu" : "Contact"}
        </h2>

        {messageSent ? (
          <p>Merci ! Votre formulaire a bien été envoyé.</p>
        ) : (
          <form onSubmit={handleSubmit} className="contact-form" noValidate>
            {/* Sélecteur du type de demande */}
            <div>
              <label>
                <input
                  type="radio"
                  name="type"
                  value="contact"
                  checked={formData.type === "contact"}
                  onChange={handleChange}
                />{" "}
                Demande de contact
              </label>{" "}
              <label style={{ marginLeft: 12 }}>
                <input
                  type="radio"
                  name="type"
                  value="signalement"
                  checked={formData.type === "signalement"}
                  onChange={handleChange}
                />{" "}
                Signalement de contenu
              </label>
            </div>

            <input
              type="text"
              name="name"
              placeholder="Votre nom (facultatif)"
              value={formData.name}
              onChange={handleChange}
            />

            <input
              type="email"
              name="email"
              placeholder="Votre email (requis)"
              value={formData.email}
              onChange={handleChange}
              required
            />

            {formData.type === "signalement" && (
              <>
                <input
                  type="url"
                  name="reportedUrl"
                  placeholder="URL exacte du contenu signalé (requis)"
                  value={formData.reportedUrl}
                  onChange={handleChange}
                  required
                />

                <select
                  name="legalReason"
                  value={formData.legalReason}
                  onChange={handleChange}
                  required
                >
                  <option value="">Motif légal du signalement…</option>
                  <option value="apologie_ou_incitations_violence">Apologie / incitation à la haine ou violence</option>
                  <option value="pedopornographie">Pédopornographie</option>
                  <option value="terrorisme">Terrorisme</option>
                  <option value="diffamation">Diffamation / injure</option>
                  <option value="atteinte_vie_privee">Atteinte à la vie privée</option>
                  <option value="contrefacon">Contrefaçon / droits d’auteur</option>
                  <option value="autre_illegal">Autre contenu illicite</option>
                </select>

                <label style={{ textAlign: "left" }}>
                  <input
                    type="checkbox"
                    name="goodFaith"
                    checked={formData.goodFaith}
                    onChange={handleChange}
                    required
                  />{" "}
                  Je déclare, en toute bonne foi, que les informations fournies sont exactes et complètes.
                </label>
              </>
            )}

            <textarea
              name="message"
              placeholder={formData.type === "signalement" ? "Description et contexte du signalement" : "Votre message"}
              value={formData.message}
              onChange={handleChange}
              required
            ></textarea>

            {errorMsg && <p style={{ color: "#b00020" }}>{errorMsg}</p>}

            <button type="submit" className="submit-button">
              Envoyer
            </button>
          </form>
        )}
      </section>
    </div>
  );
};

export default AboutPage;

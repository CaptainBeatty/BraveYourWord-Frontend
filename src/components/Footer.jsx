import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope } from "@fortawesome/free-regular-svg-icons";
import "./Footer.css";

export default function Footer() {
  const location = useLocation();

  const handleContactClick = (e) => {
    // si on est déjà sur /about, on empêche la navigation et on scrolle
    const isAbout =
      location.pathname.replace(/\/+$/, "") === "/about"; // tolère un éventuel slash final
    if (isAbout) {
      e.preventDefault();
      const el = document.getElementById("contact-form") || document.querySelector("#contact-form");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        // petit plus accessibilité : focus sur le premier champ utile
        const emailInput = el.querySelector('input[name="email"]');
        if (emailInput) setTimeout(() => emailInput.focus(), 350);
      } else {
        // repli : met à jour le hash pour laisser le hook de AboutPage gérer le scroll
        window.location.hash = "#contact-form";
      }
    }
    // sinon, laisser le Link naviguer vers /about#contact-form (le hook sur AboutPage prendra le relais)
  };

  return (
    <footer className="footer" role="contentinfo">
      <nav aria-label="Liens du pied de page" className="footer-nav">
        <Link to="/about" className="footer-link">About</Link>
        <Link to="/donate" className="footer-link">Donate</Link>
        <Link to="/about#contact-form" onClick={handleContactClick} className="footer-link">
          <FontAwesomeIcon icon={faEnvelope} /> Contact
        </Link>
      </nav>
    </footer>
  );
}

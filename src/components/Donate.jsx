// src/components/Donate.jsx
import React, { useEffect, useRef, useState } from "react";
import "./Donate.css";

export default function Donate() {
  const env = (process.env.REACT_APP_DF_PAYPAL_ENV || "live").toLowerCase(); // "live" | "sandbox"
  const providedClientId = process.env.REACT_APP_DF_PAYPAL_CLIENT_ID || "";
  const clientId = env === "sandbox" ? "sb" : providedClientId; // "sb" = sandbox quick test
  const currency = "EUR";

  // Fallback : lien PayPal hébergé si pas de clientId configuré
  const hostedButtonId = "7SRZV6QNKP326";
  const hostedUrl = `https://www.paypal.com/donate?hosted_button_id=${hostedButtonId}`;

  const containerRef = useRef(null);
  const renderedRef = useRef(false); // 🔒 empêche les rendus multiples
  const [amount, setAmount] = useState("5.00");
  const amountRef = useRef(amount);
  useEffect(() => { amountRef.current = amount; }, [amount]);

  useEffect(() => {
    if (!containerRef.current) return;
    if (!clientId) return;           // pas de clientId → fallback
    if (renderedRef.current) return; // déjà rendu

    const renderButtons = () => {
      if (renderedRef.current) return; // anti double-entrée (onload + immédiat)
      if (!window.paypal) return;

      // 🔒 verrou tout de suite pour éviter 2 appels concurrents
      renderedRef.current = true;

      // 🧹 IMPORTANT : s’assurer qu’aucun ancien bouton ne traîne
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }

      window.paypal
        .Buttons({
          style: { layout: "vertical", label: "donate" },
          createOrder: (data, actions) => {
            const v = String(amountRef.current || "1.00");
            return actions.order.create({
              intent: "CAPTURE",
              purchase_units: [
                {
                  amount: { value: v, currency_code: currency },
                  description: "Donation DarkFeather",
                },
              ],
            });
          },
          onApprove: (data, actions) =>
            actions.order.capture().then(() => {
              alert("Merci pour votre soutien à DarkFeather !");
            }),
          onError: (err) => {
            console.error("[PayPal SDK] onError:", err);
            alert("Erreur PayPal. Désactivez les bloqueurs et réessayez.");
          },
        })
        .render(containerRef.current)
        .catch((e) => {
          // rollback si render échoue
          renderedRef.current = false;
          console.error("[PayPal SDK] render() error:", e);
        });
    };

    // ✅ n'injecte le SDK qu'une seule fois
    const existing = document.querySelector('script[data-paypal-sdk="1"]');
    if (existing) {
      if (window.paypal) renderButtons();
      else existing.addEventListener("load", renderButtons, { once: true });
    } else {
      const s = document.createElement("script");
      const params = new URLSearchParams({
        "client-id": clientId,
        currency,
        intent: "capture",
        components: "buttons",
        // "disable-funding": "card", // décommente pour masquer "Carte bancaire"
      });
      s.src = `https://www.paypal.com/sdk/js?${params.toString()}`;
      s.async = true;
      s.crossOrigin = "anonymous";
      s.dataset.paypalSdk = "1";
      s.onload = renderButtons;
      s.onerror = () => {
        console.error("[PayPal SDK] load error");
        alert("Impossible de charger PayPal (bloqueur, réseau, CSP ?).");
      };
      document.body.appendChild(s);
    }

    // ⚠️ ne pas vider le container au cleanup (sinon erreur Firefox)
    return () => {
      renderedRef.current = false; // on déverrouille seulement
    };
  }, [clientId, currency]); // pas de dépendance sur `amount`

  return (
    <main className="donate-page">
      <h1>Support DarkFeather</h1>
      <p>Vos dons aident à maintenir et développer l’application.</p>

      <div className="amount-selector">
        {["3.00", "5.00", "10.00", "20.00"].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setAmount(v)}
            className={amount === v ? "active" : ""}
          >
            {v} €
          </button>
        ))}
        <input
          type="number"
          step="0.01"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value || "1.00")}
          aria-label="Montant personnalisé"
          placeholder="Montant"
        />
      </div>

      {!clientId ? (
        <p>
          Client-ID PayPal manquant. Utilisez ce lien :{" "}
          <a href={hostedUrl} target="_blank" rel="noopener noreferrer">
            Faire un don avec PayPal
          </a>
        </p>
      ) : (
        <div ref={containerRef} id="paypal-button-container" />
      )}
    </main>
  );
}

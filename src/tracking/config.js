// Tout ce qui est fictif ou réglable vit ici.
export const CONFIG = {
  SPEED: 10, // facteur d'accélération de l'horloge simulée
  STAGES: [
    { id: "confirmed", ms: 10000 },
    { id: "preparing", ms: 70000 },
    { id: "delivering", ms: 90000 },
    { id: "delivered", ms: 0 }, // dernière étape : pas de durée
  ],
  ETA_START_MIN: 28,
  RESTAURANT: "roofood",
  ADDRESS: "12 rue des Lilas, 75011 Paris",
  COURIER_NAME: "Karim",
  // Trajet SVG (viewBox 0 0 340 200) : restaurant -> destination
  ROUTE: [
    { x: 40, y: 150 },
    { x: 40, y: 90 },
    { x: 130, y: 90 },
    { x: 130, y: 45 },
    { x: 250, y: 45 },
    { x: 250, y: 110 },
    { x: 300, y: 110 },
  ],
  TEXTS: {
    title: "Suivi de votre commande",
    etaPrefix: "Arrivée dans",
    etaUnit: "min",
    etaAround: "Vers",
    etaImminent: "Arrivée imminente",
    deliveredAt: "Livrée à",
    end: "Votre commande est arrivée.",
    finish: "Terminer",
    recap: "Récapitulatif de la commande",
    stages: {
      confirmed: { label: "Confirmée", state: "Le restaurant a reçu votre commande" },
      preparing: { label: "En préparation", state: "Votre commande est en cours de préparation" },
      delivering: { label: "En livraison", state: "Votre livreur est en route" },
      delivered: { label: "Livrée", state: "Bon appétit !" },
    },
  },
};

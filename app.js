const express = require('express');
const cors = require('cors');
const fs = require('fs');
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

const DATA_FILE = './medecins.json';

// --- GESTION DES DONNÉES (PERSISTANCE) ---

// Charger les données au démarrage du serveur
let medecins = [];
if (fs.existsSync(DATA_FILE)) {
  try {
    const rawData = fs.readFileSync(DATA_FILE);
    medecins = JSON.parse(rawData);
    console.log("✅ Données chargées depuis le fichier JSON.");
  } catch (err) {
    console.error("❌ Erreur lors de la lecture du fichier JSON:", err);
    medecins = [];
  }
}

// Fonction pour sauvegarder les modifications sur le disque
const saveToDisk = () => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(medecins, null, 2));
    console.log("💾 Modifications enregistrées dans medecins.json");
  } catch (err) {
    console.error("❌ Erreur de sauvegarde:", err);
  }
};

// --- ROUTES API ---

// 1. LIRE (GET) - Renvoie la liste ET les statistiques pour le Bilan
app.get('/medecins', (req, res) => {
  const prestations = medecins.map(m => m.prestation || 0);
  const total = prestations.reduce((sum, val) => sum + val, 0);
  const min = prestations.length ? Math.min(...prestations) : 0;
  const max = prestations.length ? Math.max(...prestations) : 0;

  res.json({
    data: medecins,
    bilan: { total, min, max }
  });
});

// 2. CRÉER (POST)
app.post('/medecins', (req, res) => {
  const { numed, nom, nbJours, tauxJournalier } = req.body;
  
  const newMedecin = {
    numed: parseInt(numed),
    nom,
    nbJours: parseFloat(nbJours),
    tauxJournalier: parseFloat(tauxJournalier),
    prestation: parseFloat(nbJours) * parseFloat(tauxJournalier)
  };

  medecins.push(newMedecin);
  saveToDisk(); // On écrit dans le fichier
  res.status(201).json({ message: "Médecin ajouté !", data: newMedecin });
});

// 3. SUPPRIMER (DELETE)
app.delete('/medecins/:numed', (req, res) => {
  const idVise = req.params.numed; // L'ID envoyé par le bouton
  console.log("Le front demande de supprimer l'ID :", idVise);

  // On filtre en transformant tout en texte pour être SÛR que ça match
  const avant = medecins.length;
  medecins = medecins.filter(m => String(m.numed) !== String(idVise));
  const apres = medecins.length;

  if (apres < avant) {
    saveToDisk();
    console.log("✅ Réussi : Médecin supprimé.");
    res.json({ message: "Supprimé" });
  } else {
    console.log("❌ Échec : Aucun médecin trouvé avec l'ID", idVise);
    res.status(404).json({ message: "Non trouvé" });
  }
});

// 4. MODIFIER (PUT)
app.put('/medecins/:numed', (req, res) => {
  const idToUpdate = parseInt(req.params.numed);
  const index = medecins.findIndex(m => parseInt(m.numed) === idToUpdate);
  
  if (index !== -1) {
    const { nom, nbJours, tauxJournalier } = req.body;
    medecins[index] = {
      numed: idToUpdate,
      nom,
      nbJours: parseFloat(nbJours),
      tauxJournalier: parseFloat(tauxJournalier),
      prestation: parseFloat(nbJours) * parseFloat(tauxJournalier)
    };
    saveToDisk(); // On enregistre les modifications
    res.json({ message: "Mise à jour réussie", data: medecins[index] });
  } else {
    res.status(404).json({ message: "Médecin non trouvé" });
  }
});

// Démarrage
app.listen(port, () => {
  console.log(`🚀 Serveur Arato Med lancé sur http://localhost:${port}`);
});
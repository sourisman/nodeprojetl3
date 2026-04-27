const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json()); // <--- TRÈS IMPORTANT pour lire le JSON

let medecins = [];

// Cette route DOIT être présente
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
  res.status(201).json({ message: "Insertion réussie", data: newMedecin });
});

// Route GET pour voir la liste
app.get('/medecins', (req, res) => {
  res.json(medecins);
});

app.listen(port, () => {
  console.log(`Serveur prêt sur http://localhost:${port}`);
});
document.addEventListener('DOMContentLoaded', () => {

  const maxSelection = 15;
  let selectedMiss = [];

  // --- REFERENCES FIREBASE ---
  const database = firebase.database();
  const voteStatusRef = database.ref('voteStatus'); // "open" ou "closed"
  const votesRef = database.ref('votes'); // stockage des votes des joueurs

  // --- LOGIN PAGE ---
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();
      const role = document.getElementById('role').value;

      if (role === 'admin') {
        if (username === 'admin' && password === '1234') {
          window.location.href = 'admin.html';
        } else {
          document.getElementById('error').innerText = 'Nom ou mot de passe admin incorrect.';
        }
      } else {
        if (username && password) {
          window.location.href = 'player.html';
        } else {
          document.getElementById('error').innerText = 'Veuillez entrer un nom et mot de passe.';
        }
      }
    });
  }

  // --- PLAYER PAGE ---
  const confirmCheckbox = document.getElementById('confirm-rules');
  const startButton = document.getElementById('start-game');
  if (confirmCheckbox && startButton) {
    startButton.disabled = true;
    confirmCheckbox.addEventListener('change', () => {
      startButton.disabled = !confirmCheckbox.checked;
    });
    startButton.addEventListener('click', () => {
      startButton.style.display = 'none';
      voteStatusRef.get().then(snapshot => {
        const status = snapshot.val() || 'closed';
        if (status !== 'open') {
          alert("Le vote n'a pas encore été lancé par l'admin !");
        }
      });
    });
  }

  // --- ADMIN PAGE ---
  const startVoteBtn = document.getElementById('start-vote');
  const stopVoteBtn = document.getElementById('stop-vote');
  const voteStatusDisplay = document.getElementById('vote-status');

  if (startVoteBtn && stopVoteBtn) {
    startVoteBtn.addEventListener('click', () => {
      voteStatusRef.set('open');
      startVoteBtn.disabled = true;
      stopVoteBtn.disabled = false;
      voteStatusDisplay.innerHTML = 'Statut du vote : <strong>Ouvert</strong>';
      alert("Le vote est lancé ! Les joueurs peuvent sélectionner les miss.");
    });

    stopVoteBtn.addEventListener('click', () => {
      voteStatusRef.set('closed');
      startVoteBtn.disabled = false;
      stopVoteBtn.disabled = true;
      voteStatusDisplay.innerHTML = 'Statut du vote : <strong>Fermé</strong>';
      alert("Le vote est terminé ! Plus aucune sélection possible.");
    });
  }

  // --- VOTE PAGE ---
  const missContainer = document.getElementById('miss-container');
  const selectedCountDisplay = document.getElementById('selected-count');
  const submitButton = document.getElementById('submit-vote');

  if (missContainer && selectedCountDisplay && submitButton) {

    const missNames = [
      "Miss Alsace","Miss Aquitaine","Miss Auvergne","Miss Bourgogne","Miss Bretagne",
      "Miss Centre-Val-de-Loire","Miss Champagne-Ardenne","Miss Corse","Miss Côte d'Azur",
      "Miss Franche-Comté","Miss Guadeloupe","Miss Guyane","Miss Île-de-France","Miss Languedoc",
      "Miss Limousin","Miss Lorraine","Miss Martinique","Miss Mayotte","Miss Midi-Pyrénées",
      "Miss Nord-Pas-de-Calais","Miss Normandie","Miss Nouvelle-Calédonie","Miss Pays de la Loire",
      "Miss Picardie","Miss Poitou-Charentes","Miss Provence","Miss Réunion","Miss Rhône-Alpes",
      "Miss Roussillon","Miss Tahiti"
    ];

    // Initialisation votes si vide
    votesRef.get().then(snapshot => {
      if (!snapshot.exists() || snapshot.val() === "empty") {
        votesRef.set({});
      }
    });

    // Génération des cartes
    missNames.forEach((name, i) => {
      const card = document.createElement('div');
      card.classList.add('miss-card');
      card.textContent = name;
      card.dataset.index = i;
      missContainer.appendChild(card);

      card.addEventListener('click', () => {
        voteStatusRef.get().then(snapshot => {
          const status = snapshot.val() || 'closed';
          if (status !== 'open') {
            alert("Le vote n'a pas encore été lancé par l'admin !");
            return;
          }

          const index = parseInt(card.dataset.index);
          if (selectedMiss.includes(index)) {
            selectedMiss = selectedMiss.filter(x => x !== index);
            card.classList.remove('selected');
          } else {
            if (selectedMiss.length < maxSelection) {
              selectedMiss.push(index);
              card.classList.add('selected');
            } else {
              alert(`Vous pouvez sélectionner seulement ${maxSelection} miss.`);
            }
          }

          selectedCountDisplay.textContent = `Sélectionnées : ${selectedMiss.length} / ${maxSelection}`;
          submitButton.disabled = selectedMiss.length !== maxSelection;
        });
      });
    });

    // Envoyer le vote
    submitButton.addEventListener('click', () => {
      const playerName = prompt("Entrez votre nom pour enregistrer le vote :");
      if (!playerName) return alert("Vote annulé, nom requis.");

      const playerVotes = {};
      selectedMiss.forEach(i => {
        playerVotes[i] = missNames[i];
      });

      votesRef.child(playerName).set(playerVotes)
        .then(() => alert("Vote envoyé avec succès !"))
        .catch(err => alert("Erreur lors de l'envoi du vote : " + err));
    });

  }

});



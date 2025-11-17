document.addEventListener('DOMContentLoaded', () => {
  const maxSelection = 15;
  let selectedMiss = [];
  let voteActive = false;

  const missContainer = document.getElementById('miss-container');
  const selectedCountDisplay = document.getElementById('selected-count');
  const submitButton = document.getElementById('submit-vote');

  // Nom du joueur (à demander ou via login)
  const playerName = prompt("Entrez votre nom de joueur :").trim();
  if (!playerName) {
    alert("Nom obligatoire !");
    return;
  }

  // Firebase config
  const firebaseConfig = {
    apiKey: "AIzaSyB16pJv6m6UK0v_6_ZWlwLTqy1XmP0uBzo",
    authDomain: "miss-26.firebaseapp.com",
    databaseURL: "https://miss-26-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "miss-26",
    storageBucket: "miss-26.appspot.com",
    messagingSenderId: "44698012436",
    appId: "1:44698012436:web:2776972e656551a6331001",
    measurementId: "G-LDPLY8DBDY"
  };
  firebase.initializeApp(firebaseConfig);
  const voteStatusRef = firebase.database().ref('voteStatus');
  const votesRef = firebase.database().ref('votes/' + playerName);

  // --- Surveiller l'état du vote ---
  voteStatusRef.on('value', snapshot => {
    voteActive = snapshot.val() === 'open';
    if (!voteActive) {
      submitButton.disabled = true;
    }
  });

  const missNames = [
    "Miss Alsace","Miss Aquitaine","Miss Auvergne","Miss Bourgogne","Miss Bretagne",
    "Miss Centre-Val-de-Loire","Miss Champagne-Ardenne","Miss Corse","Miss Côte d'Azur",
    "Miss Franche-Comté","Miss Guadeloupe","Miss Guyane","Miss Île-de-France","Miss Languedoc",
    "Miss Limousin","Miss Lorraine","Miss Martinique","Miss Mayotte","Miss Midi-Pyrénées",
    "Miss Nord-Pas-de-Calais","Miss Normandie","Miss Nouvelle-Calédonie","Miss Pays de la Loire",
    "Miss Picardie","Miss Poitou-Charentes","Miss Provence","Miss Réunion","Miss Rhône-Alpes",
    "Miss Roussillon","Miss Tahiti"
  ];

  // Génération des cartes
  missNames.forEach((name, i) => {
    const card = document.createElement('div');
    card.classList.add('miss-card');
    card.textContent = name;
    card.dataset.index = i;
    missContainer.appendChild(card);

    card.addEventListener('click', () => {
      if (!voteActive) {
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

  // Envoyer le vote dans Firebase
  submitButton.addEventListener('click', () => {
    if (!voteActive) {
      alert("Le vote est terminé ou non lancé !");
      return;
    }
    votesRef.set(selectedMiss);
    alert(`Vote envoyé ! Vos Miss : ${selectedMiss.map(i => missNames[i]).join(', ')}`);
    submitButton.disabled = true;
  });
});



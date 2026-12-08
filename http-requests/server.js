// Point d'entrée : lance un exercice avec `node server.js <nom>`
// Exemples : node server.js meteo | tmdb | post | axios | got

// Charge les variables de .env dans process.env (Node 20.12+), s'il existe
try {
  process.loadEnvFile(".env");
} catch {}

const exercices = {
  meteo: require("./meteo"),
  tmdb: require("./tmdb"),
  post: require("./post-fetch"),
  axios: require("./get-axios"),
  got: require("./get-got"),
};

const name = process.argv[2];
if (!exercices[name]) {
  console.log(`Usage : node server.js <${Object.keys(exercices).join(" | ")}>`);
  process.exit(1);
}

exercices[name]().catch((err) => {
  console.error("Erreur :", err.message);
  process.exit(1);
});

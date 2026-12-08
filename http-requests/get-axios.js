// Server to server : GET /books avec axios
const axios = require("axios");

async function getAxios() {
  // axios parse le JSON tout seul : la donnée est directement dans res.data
  const res = await axios.get("http://localhost:3000/books");

  console.log("Statut :", res.status, res.statusText);
  console.log("En-têtes :", res.headers);
  console.log("Livres :", res.data);
}

module.exports = getAxios;

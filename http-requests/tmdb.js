// Requête vers une API protégée par un token : TMDB
// Le token est lu dans .env (jamais écrit dans le code, jamais sur GitHub).

async function search(label, headers = {}) {
  const res = await fetch("https://api.themoviedb.org/3/search/movie?query=dune", { headers });
  const data = await res.json();
  console.log(`\n=== ${label} ===`);
  console.log("Statut :", res.status, res.statusText);
  if (res.ok) {
    for (const film of data.results.slice(0, 5)) {
      console.log(`- ${film.title} (${film.release_date?.slice(0, 4) || "?"})`);
    }
  } else {
    console.log(data);
  }
}

async function tmdb() {
  await search("Sans token");

  const token = process.env.TMDB_TOKEN;
  if (!token) {
    console.log("\nPas de TMDB_TOKEN dans .env : copie .env.example en .env et mets ton token dedans.");
    return;
  }
  await search("Avec token", { Authorization: `Bearer ${token}` });
}

module.exports = tmdb;

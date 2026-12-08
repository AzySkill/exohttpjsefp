// Server to server : POST /books avec fetch

async function postFetch() {
  const res = await fetch("http://localhost:3000/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Dune", author: "Frank Herbert", year: 1965 }),
  });

  console.log("Statut   :", res.status, res.statusText);
  console.log("Location :", res.headers.get("location"));
  const book = await res.json();
  console.log("Livre créé :", book);
}

module.exports = postFetch;

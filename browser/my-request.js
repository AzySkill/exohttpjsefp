async function test(label, url, options = {}) {
  try {
    const r = await fetch(url, options);
    const text = await r.text();
    console.log(`\n=== ${label} ===`);
    console.log(r.status, r.statusText, "|", r.headers.get("content-type"));
    console.log(text.slice(0, 200));
  } catch (e) {
    console.log(`\n=== ${label} ===`);
    console.log("ERREUR RÉSEAU :", e.cause?.code || e.message);
  }
}

(async () => {
  await test("OK - GET /books", "http://localhost:3000/books");
  await test("Route inexistante", "http://localhost:3000/book");
  await test("Livre inexistant", "http://localhost:3000/books/99999");
  await test("Mauvaise méthode", "http://localhost:3000/books", { method: "DELETE" });
  await test("JSON invalide", "http://localhost:3000/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"title": "Oups", ',
  });
  await test("Mauvais port", "http://localhost:300/books");
})();


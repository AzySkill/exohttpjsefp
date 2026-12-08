// GET simple vers une API publique : Open-Meteo (pas de compte, pas de clé)
// Doc : https://open-meteo.com/en/docs -> section "API Documentation" > "Current weather"

async function meteo() {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", "50.85"); // Bruxelles
  url.searchParams.set("longitude", "4.35");
  url.searchParams.set("current", "temperature_2m"); // température à 2 m du sol, maintenant
  url.searchParams.set("timezone", "Europe/Brussels");

  console.log("GET", url.toString());
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo a répondu ${res.status}`);

  const data = await res.json();
  const { temperature_2m, time } = data.current;
  const unit = data.current_units.temperature_2m;
  console.log(`Température actuelle à Bruxelles : ${temperature_2m} ${unit} (${time})`);
}

module.exports = meteo;

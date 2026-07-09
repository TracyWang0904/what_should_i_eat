const STORAGE_KEY = "meal-picker-taste-profile-v1";
const HISTORY_KEY = "meal-picker-history-v1";

const state = {
  lat: null,
  lon: null,
  locationLabel: "Unknown location",
  weatherCategory: "mild", // hot | cold | rainy | snowy | mild
  weatherTempC: null,
  weatherLabel: "",
  mealType: pickDefaultMealType(),
  currentChoices: [],
  taste: loadTaste(),
};

const els = {
  locationText: document.getElementById("locationText"),
  changeLocationBtn: document.getElementById("changeLocationBtn"),
  locationSearchBox: document.getElementById("locationSearchBox"),
  locationInput: document.getElementById("locationInput"),
  locationSearchBtn: document.getElementById("locationSearchBtn"),
  locationResults: document.getElementById("locationResults"),
  weatherIcon: document.getElementById("weatherIcon"),
  weatherText: document.getElementById("weatherText"),
  mealTabs: document.getElementById("mealTabs"),
  reRollBtn: document.getElementById("reRollBtn"),
  statusMsg: document.getElementById("statusMsg"),
  choices: document.getElementById("choices"),
  tasteHint: document.getElementById("tasteHint"),
  tasteChips: document.getElementById("tasteChips"),
  recentList: document.getElementById("recentList"),
  resetTasteBtn: document.getElementById("resetTasteBtn"),
};

const reviewCache = new Map();

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickUnique(rng, arr, count) {
  const pool = [...arr];
  const out = [];
  while (out.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

// Deterministic per-dish sample reviews (illustrative data — see data.js note).
// Higher dish.rating skews toward fewer negative reviews, mirroring real review distributions.
function generateReviewsForDish(dish) {
  if (reviewCache.has(dish.id)) return reviewCache.get(dish.id);
  const rng = mulberry32(hashString(dish.id));
  const sampleSize = 5;
  let negCount = Math.round((5 - dish.rating) * 1.8);
  negCount = Math.max(0, Math.min(sampleSize - 1, negCount));
  const posCount = sampleSize - negCount;

  const positives = pickUnique(rng, POSITIVE_REVIEW_TEMPLATES, posCount).map((text) => ({
    text,
    rating: Math.round((4 + rng()) * 10) / 10,
  }));
  const negatives = pickUnique(rng, NEGATIVE_REVIEW_TEMPLATES, negCount).map((n) => ({
    text: n.text,
    concern: n.concern,
    rating: Math.round((2 + rng() * 1.5) * 10) / 10,
  }));

  const combined = [...positives, ...negatives];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  reviewCache.set(dish.id, combined);
  return combined;
}

function summarizeComplaints(reviews) {
  const counts = {};
  reviews.forEach((r) => {
    if (r.concern) counts[r.concern] = (counts[r.concern] || 0) + 1;
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([concern, count]) => ({ concern, count }));
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

// Real Google Places lookups, cached per cuisine+location so re-rolling
// the same location doesn't re-spend API calls.
const placeCache = new Map();

async function getRealRestaurantForDish(dish) {
  if (state.lat == null || state.lon == null) return null;
  const cacheKey = `${dish.cuisine}|${state.lat.toFixed(2)}|${state.lon.toFixed(2)}`;
  if (placeCache.has(cacheKey)) return placeCache.get(cacheKey);
  try {
    const place = await fetchRealRestaurantForCuisine(dish.cuisine, state.lat, state.lon);
    placeCache.set(cacheKey, place);
    return place;
  } catch (e) {
    console.warn("Google Places lookup failed for", dish.cuisine, e);
    placeCache.set(cacheKey, null);
    return null;
  }
}

function pickDefaultMealType() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return "breakfast";
  if (h >= 11 && h < 15) return "lunch";
  if (h >= 17 && h < 22) return "dinner";
  return "snack";
}

function loadTaste() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { cuisineCounts: {}, tagCounts: {}, totalPicks: 0 };
}

function saveTaste() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.taste));
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
}

function saveHistory(history) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 8)));
}

function setStatus(msg) {
  els.statusMsg.textContent = msg;
}

// ---------- Location ----------

function initLocation() {
  if (!("geolocation" in navigator)) {
    useFallbackLocation("Geolocation not supported by this browser.");
    return;
  }
  els.locationText.textContent = "Detecting location…";
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      state.lat = pos.coords.latitude;
      state.lon = pos.coords.longitude;
      await reverseGeocode(state.lat, state.lon);
      await refreshWeather();
      generateChoices();
    },
    () => {
      useFallbackLocation("Location permission denied — showing a default city. Use \"change\" to set your own.");
    },
    { timeout: 8000 }
  );
}

async function useFallbackLocation(reason) {
  setStatus(reason);
  state.lat = 40.7128;
  state.lon = -74.006;
  state.locationLabel = "New York, US (default)";
  els.locationText.textContent = state.locationLabel;
  await refreshWeather();
  generateChoices();
}

async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    const data = await res.json();
    const city = data.city || data.locality || data.principalSubdivision || "Your location";
    const country = data.countryCode ? `, ${data.countryCode}` : "";
    state.locationLabel = `${city}${country}`;
  } catch (e) {
    state.locationLabel = `Lat ${lat.toFixed(2)}, Lon ${lon.toFixed(2)}`;
  }
  els.locationText.textContent = state.locationLabel;
}

async function searchLocation(query) {
  els.locationResults.innerHTML = "Searching…";
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
    );
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      els.locationResults.innerHTML = "No matches found.";
      return;
    }
    els.locationResults.innerHTML = "";
    data.results.forEach((r) => {
      const div = document.createElement("div");
      div.className = "location-result-item";
      div.textContent = `${r.name}${r.admin1 ? ", " + r.admin1 : ""}${r.country ? ", " + r.country : ""}`;
      div.addEventListener("click", async () => {
        state.lat = r.latitude;
        state.lon = r.longitude;
        state.locationLabel = `${r.name}${r.country ? ", " + r.country : ""}`;
        els.locationText.textContent = state.locationLabel;
        els.locationSearchBox.classList.add("hidden");
        setStatus("Location updated.");
        await refreshWeather();
        generateChoices();
      });
      els.locationResults.appendChild(div);
    });
  } catch (e) {
    els.locationResults.innerHTML = "Couldn't search right now.";
  }
}

// ---------- Weather ----------

function classifyWeather(code, tempC) {
  const isSnow = [71, 73, 75, 77, 85, 86].includes(code);
  const isRain = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code);
  if (isSnow || tempC <= 2) return "snowy";
  if (isRain) return "rainy";
  if (tempC >= 28) return "hot";
  if (tempC <= 10) return "cold";
  return "mild";
}

function weatherIconFor(category) {
  return { hot: "☀️", cold: "🧥", rainy: "🌧️", snowy: "❄️", mild: "⛅" }[category] || "⛅";
}

async function refreshWeather() {
  if (state.lat == null || state.lon == null) return;
  els.weatherText.textContent = "Checking weather…";
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${state.lat}&longitude=${state.lon}&current=temperature_2m,weather_code&temperature_unit=celsius`
    );
    const data = await res.json();
    const tempC = data.current.temperature_2m;
    const code = data.current.weather_code;
    state.weatherTempC = tempC;
    state.weatherCategory = classifyWeather(code, tempC);
    state.weatherLabel = `${Math.round(tempC)}°C, ${state.weatherCategory}`;
    els.weatherIcon.textContent = weatherIconFor(state.weatherCategory);
    els.weatherText.textContent = state.weatherLabel;
  } catch (e) {
    state.weatherCategory = "mild";
    els.weatherIcon.textContent = "⛅";
    els.weatherText.textContent = "Weather unavailable — assuming mild.";
  }
}

// ---------- Meal type tabs ----------

function renderMealTabs() {
  [...els.mealTabs.children].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.meal === state.mealType);
  });
}

els.mealTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".meal-tab");
  if (!btn) return;
  state.mealType = btn.dataset.meal;
  renderMealTabs();
  generateChoices();
});

// ---------- Scoring & choice generation ----------

function tasteScoreFor(dish) {
  const t = state.taste;
  if (t.totalPicks === 0) return 0;
  let raw = (t.cuisineCounts[dish.cuisine] || 0) * 3;
  dish.tasteTags.forEach((tag) => {
    raw += t.tagCounts[tag] || 0;
  });
  const maxPossible = t.totalPicks * 3 + t.totalPicks * dish.tasteTags.length;
  return maxPossible > 0 ? Math.min(1, raw / maxPossible) : 0;
}

function weatherScoreFor(dish) {
  if (dish.weatherTags.includes(state.weatherCategory)) return 1;
  if (dish.weatherTags.includes("any")) return 0.4;
  return 0;
}

function scoreDish(dish) {
  const ratingScore = (dish.rating / 5) * 30;
  const weatherScore = weatherScoreFor(dish) * 25;
  const tasteScore = tasteScoreFor(dish) * 25;
  const noveltyScore = Math.random() * 20;
  return ratingScore + weatherScore + tasteScore + noveltyScore;
}

function weightedSampleWithoutReplacement(items, weights, n) {
  const pool = items.map((it, i) => ({ it, w: Math.max(weights[i], 0.001) }));
  const picked = [];
  while (picked.length < n && pool.length > 0) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let r = Math.random() * total;
    let idx = 0;
    for (; idx < pool.length; idx++) {
      r -= pool[idx].w;
      if (r <= 0) break;
    }
    idx = Math.min(idx, pool.length - 1);
    picked.push(pool[idx].it);
    pool.splice(idx, 1);
  }
  return picked;
}

function reasonFor(dish, place) {
  const reasons = [];
  if (dish.weatherTags.includes(state.weatherCategory)) {
    reasons.push(`fits ${state.weatherCategory} weather`);
  }
  if (state.taste.totalPicks > 0) {
    const topCuisine = state.taste.cuisineCounts[dish.cuisine];
    if (topCuisine) reasons.push(`you've picked ${dish.cuisine} food before`);
    const matchedTag = dish.tasteTags.find((t) => state.taste.tagCounts[t]);
    if (matchedTag) reasons.push(`you tend to like "${matchedTag}" dishes`);
  }
  if (place) {
    reasons.push(`rated ${place.rating}★ on Google Maps (${(place.userRatingCount || 0).toLocaleString()} reviews)`);
  } else {
    reasons.push(`rated ${dish.rating}★ (${dish.reviews.toLocaleString()} sample reviews)`);
  }
  return "Because " + reasons.slice(0, 3).join(", ") + ".";
}

function renderChoicesLoading() {
  els.choices.innerHTML = state.currentChoices
    .map(
      (dish) => `
      <div class="choice-card choice-card-loading">
        <div class="card-emoji">${dish.emoji}</div>
        <h3 class="card-title">${dish.name}</h3>
        <p class="card-blurb">Looking for a real nearby ${dish.cuisine} spot on Google Maps…</p>
      </div>`
    )
    .join("");
}

async function generateChoices() {
  const candidates = DISHES.filter((d) => d.mealTypes.includes(state.mealType));
  if (candidates.length === 0) {
    els.choices.innerHTML = "<p>No dishes found for this meal type.</p>";
    return;
  }
  const scored = candidates.map((d) => ({ dish: d, score: scoreDish(d) }));
  scored.sort((a, b) => b.score - a.score);
  const topPool = scored.slice(0, Math.min(10, scored.length));
  const picked = weightedSampleWithoutReplacement(
    topPool.map((p) => p.dish),
    topPool.map((p) => p.score),
    Math.min(3, topPool.length)
  );
  state.currentChoices = picked;

  renderChoicesLoading();
  setStatus("Looking up nearby restaurants on Google Maps…");
  els.reRollBtn.disabled = true;

  const enriched = await Promise.all(
    picked.map(async (dish) => ({ dish, place: await getRealRestaurantForDish(dish) }))
  );

  els.reRollBtn.disabled = false;
  setStatus("");
  renderChoices(enriched);
}

function renderReviewsPanel(dish, place) {
  let reviews, complaints, sourceNote;
  if (place && place.reviews && place.reviews.length > 0) {
    reviews = place.reviews;
    complaints = summarizeRealComplaints(reviews);
    sourceNote = `Real reviews from Google Maps (${reviews.length} shown of ${(place.userRatingCount || 0).toLocaleString()} total). All reviews shown here, not filtered to only negative ones.`;
  } else {
    reviews = generateReviewsForDish(dish);
    complaints = summarizeComplaints(reviews);
    sourceNote = place === null
      ? "Google Maps lookup didn't return a match nearby — showing simulated sample reviews instead."
      : "Sample reviews are simulated for this demo. All reviews shown here, positive and negative.";
  }

  const complaintsHtml = complaints.length
    ? `<div class="complaints-box">
        <div class="complaints-title">⚠️ Common feedback (from reviews below)</div>
        <div class="complaints-chips">
          ${complaints.map((c) => `<span class="complaint-chip">${escapeHtml(c.concern)} · ${c.count}</span>`).join("")}
        </div>
      </div>`
    : `<div class="complaints-box complaints-box-clean">No recurring complaints found — mostly positive feedback.</div>`;

  const reviewsHtml = reviews
    .map(
      (r) =>
        `<li class="review-item"><span class="review-stars">${"★".repeat(Math.round(r.rating))}${"☆".repeat(5 - Math.round(r.rating))}</span> ${escapeHtml(r.text)}</li>`
    )
    .join("");

  return `
    <div class="reviews-panel hidden">
      ${complaintsHtml}
      <ul class="review-list">${reviewsHtml}</ul>
      <p class="reviews-disclaimer">${sourceNote}</p>
    </div>
  `;
}

function renderChoices(enriched) {
  els.choices.innerHTML = "";
  enriched.forEach(({ dish, place }) => {
    const card = document.createElement("div");
    card.className = "choice-card";

    const displayName = place ? escapeHtml(place.name) : dish.name;
    const rating = place ? place.rating : dish.rating;
    const reviewCount = place ? place.userRatingCount || 0 : dish.reviews;
    const addressHtml = place && place.address ? `<div class="card-address">📍 ${escapeHtml(place.address)}</div>` : "";
    const mapsLinkHtml =
      place && place.googleMapsUri
        ? `<a class="maps-link" href="${place.googleMapsUri}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>`
        : "";
    const attributionHtml = place
      ? `<div class="google-attribution">Ratings &amp; reviews via Google Maps ${mapsLinkHtml}</div>`
      : "";

    card.innerHTML = `
      <div class="card-emoji">${dish.emoji}</div>
      <h3 class="card-title">${displayName}</h3>
      <span class="card-cuisine">${dish.cuisine}${place ? " · real spot nearby" : ""}</span>
      <div class="card-rating">★ ${rating} · ${reviewCount.toLocaleString()} reviews</div>
      <p class="card-blurb">${dish.blurb}</p>
      ${addressHtml}
      <div class="card-why">${reasonFor(dish, place)}</div>
      ${attributionHtml}
      <button class="reviews-toggle-btn">💬 View reviews</button>
      ${renderReviewsPanel(dish, place)}
      <button class="choose-btn">I'll have this</button>
    `;
    card.querySelector(".choose-btn").addEventListener("click", () => choose(dish, card, place));
    const toggleBtn = card.querySelector(".reviews-toggle-btn");
    const panel = card.querySelector(".reviews-panel");
    toggleBtn.addEventListener("click", () => {
      const isHidden = panel.classList.toggle("hidden");
      toggleBtn.textContent = isHidden ? "💬 View reviews" : "🔼 Hide reviews";
    });
    els.choices.appendChild(card);
  });
}

function choose(dish, card, place) {
  [...els.choices.querySelectorAll(".choice-card")].forEach((c) => c.classList.remove("selected"));
  [...els.choices.querySelectorAll(".choose-btn")].forEach((b) => {
    b.textContent = "I'll have this";
    b.classList.remove("picked");
  });
  card.classList.add("selected");
  const btn = card.querySelector(".choose-btn");
  btn.textContent = "Picked! ✓";
  btn.classList.add("picked");

  state.taste.cuisineCounts[dish.cuisine] = (state.taste.cuisineCounts[dish.cuisine] || 0) + 1;
  dish.tasteTags.forEach((tag) => {
    state.taste.tagCounts[tag] = (state.taste.tagCounts[tag] || 0) + 1;
  });
  state.taste.totalPicks += 1;
  saveTaste();

  const history = loadHistory();
  history.unshift({
    name: place ? place.name : dish.name,
    cuisine: dish.cuisine,
    mealType: state.mealType,
    at: new Date().toISOString(),
  });
  saveHistory(history);

  renderTastePanel();
  setStatus(`Nice pick! We'll remember you like ${dish.cuisine} / ${dish.tasteTags[0]} food.`);
}

// ---------- Taste panel ----------

function renderTastePanel() {
  const t = state.taste;
  els.tasteChips.innerHTML = "";
  if (t.totalPicks === 0) {
    els.tasteHint.textContent = "Pick a few meals and we'll start noticing patterns.";
  } else {
    els.tasteHint.textContent = `Based on ${t.totalPicks} pick${t.totalPicks > 1 ? "s" : ""}:`;
    const topCuisines = Object.entries(t.cuisineCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const topTags = Object.entries(t.tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
    [...topCuisines.map((c) => c[0]), ...topTags.map((tg) => "#" + tg[0])].forEach((label) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = label;
      els.tasteChips.appendChild(chip);
    });
  }

  const history = loadHistory();
  els.recentList.innerHTML = "";
  if (history.length === 0) {
    els.recentList.innerHTML = "<li>No picks yet.</li>";
  } else {
    history.forEach((h) => {
      const li = document.createElement("li");
      const d = new Date(h.at);
      li.textContent = `${d.toLocaleDateString()} — ${h.name} (${h.mealType})`;
      els.recentList.appendChild(li);
    });
  }
}

els.resetTasteBtn.addEventListener("click", () => {
  if (!confirm("Reset your taste profile and pick history?")) return;
  state.taste = { cuisineCounts: {}, tagCounts: {}, totalPicks: 0 };
  saveTaste();
  saveHistory([]);
  renderTastePanel();
  generateChoices();
});

// ---------- Location UI wiring ----------

els.changeLocationBtn.addEventListener("click", () => {
  els.locationSearchBox.classList.toggle("hidden");
  els.locationInput.focus();
});

els.locationSearchBtn.addEventListener("click", () => {
  const q = els.locationInput.value.trim();
  if (q) searchLocation(q);
});

els.locationInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const q = els.locationInput.value.trim();
    if (q) searchLocation(q);
  }
});

els.reRollBtn.addEventListener("click", generateChoices);

// ---------- Init ----------

renderMealTabs();
renderTastePanel();
initLocation();

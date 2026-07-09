// Thin wrapper around Google Places API (New) for finding a real nearby
// restaurant per cuisine and pulling its real reviews.
const PLACES_BASE = "https://places.googleapis.com/v1/places";

async function searchNearbyRestaurant(cuisine, lat, lon) {
  const res = await fetch(`${PLACES_BASE}:searchText`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
      "X-Goog-FieldMask": "places.id,places.displayName,places.rating,places.userRatingCount,places.formattedAddress,places.googleMapsUri",
    },
    body: JSON.stringify({
      textQuery: `${cuisine} restaurant`,
      locationBias: {
        circle: { center: { latitude: lat, longitude: lon }, radius: 6000 },
      },
      maxResultCount: 5,
    }),
  });
  if (!res.ok) throw new Error(`Places text search failed: ${res.status}`);
  const data = await res.json();
  return (data.places || []).filter((p) => typeof p.rating === "number");
}

async function getPlaceDetails(placeId) {
  const res = await fetch(`${PLACES_BASE}/${placeId}`, {
    headers: {
      "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
      "X-Goog-FieldMask": "id,displayName,rating,userRatingCount,reviews,formattedAddress,googleMapsUri",
    },
  });
  if (!res.ok) throw new Error(`Place details failed: ${res.status}`);
  return res.json();
}

// Fetches one real nearby restaurant (with reviews) for a given cuisine.
// Returns null if nothing usable was found, so callers can fall back to sample data.
async function fetchRealRestaurantForCuisine(cuisine, lat, lon) {
  const candidates = await searchNearbyRestaurant(cuisine, lat, lon);
  if (candidates.length === 0) return null;
  const best = candidates[0];
  const details = await getPlaceDetails(best.id);
  const reviews = (details.reviews || []).map((r) => ({
    text: (r.text && r.text.text) || (r.originalText && r.originalText.text) || "",
    rating: r.rating,
    author: (r.authorAttribution && r.authorAttribution.displayName) || "Google user",
  }));
  return {
    name: details.displayName?.text || best.displayName?.text || cuisine,
    address: details.formattedAddress || "",
    rating: details.rating,
    userRatingCount: details.userRatingCount,
    googleMapsUri: details.googleMapsUri,
    reviews,
  };
}

// Very light keyword heuristic for surfacing common gripes from REAL review text,
// without hiding any reviews (all reviews are still shown in full below this summary).
const COMPLAINT_KEYWORDS = [
  { label: "long wait / slow service", pattern: /\b(wait(ed|ing)?|slow)\b/i },
  { label: "feels overpriced", pattern: /\b(expensive|pricey|overpriced)\b/i },
  { label: "small portions", pattern: /\bportion(s)?\b.{0,15}\b(small|tiny)\b|\bsmall\b.{0,15}\bportion/i },
  { label: "served cold / not fresh", pattern: /\b(cold|lukewarm|stale)\b/i },
  { label: "unfriendly service", pattern: /\b(rude|unfriendly|attitude)\b/i },
  { label: "noisy / crowded", pattern: /\b(noisy|crowded|loud)\b/i },
  { label: "cleanliness concerns", pattern: /\b(dirty|unclean|messy)\b/i },
  { label: "seasoning / taste issues", pattern: /\b(salty|bland|oily|greasy|tasteless)\b/i },
];

function summarizeRealComplaints(reviews) {
  const counts = {};
  reviews.forEach((r) => {
    if (typeof r.rating === "number" && r.rating <= 3 && r.text) {
      COMPLAINT_KEYWORDS.forEach((k) => {
        if (k.pattern.test(r.text)) counts[k.label] = (counts[k.label] || 0) + 1;
      });
    }
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([concern, count]) => ({ concern, count }));
}

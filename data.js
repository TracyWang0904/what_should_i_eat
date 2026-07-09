// Illustrative sample dataset: dish + "restaurant" style entries with simulated ratings/reviews.
// weatherTags: which weather categories this dish fits well ("hot","cold","rainy","mild","snowy","any")
// tasteTags: flavor/style tags used to learn user preferences over time
const DISHES = [
  // ---- Breakfast ----
  { id: "b1", name: "Congee with Pickles", cuisine: "Chinese", emoji: "🥣", mealTypes: ["breakfast"], weatherTags: ["cold", "rainy", "snowy"], tasteTags: ["comfort", "soup", "light"], rating: 4.6, reviews: 812, blurb: "Warm rice porridge, gentle on the stomach, great on a chilly morning." },
  { id: "b2", name: "Avocado Toast", cuisine: "American", emoji: "🥑", mealTypes: ["breakfast"], weatherTags: ["mild", "hot", "any"], tasteTags: ["light", "healthy", "fresh"], rating: 4.3, reviews: 2140, blurb: "Sourdough, smashed avocado, chili flakes, a squeeze of lime." },
  { id: "b3", name: "Fluffy Pancakes", cuisine: "American", emoji: "🥞", mealTypes: ["breakfast"], weatherTags: ["cold", "mild", "snowy"], tasteTags: ["sweet", "comfort", "hearty"], rating: 4.7, reviews: 3021, blurb: "Stacked high with butter and maple syrup." },
  { id: "b4", name: "Shakshuka", cuisine: "Mediterranean", emoji: "🍳", mealTypes: ["breakfast"], weatherTags: ["mild", "cold", "rainy"], tasteTags: ["savory", "comfort", "spicy"], rating: 4.8, reviews: 964, blurb: "Eggs poached in a spiced tomato-pepper sauce, served with warm bread." },
  { id: "b5", name: "Japanese Breakfast Set", cuisine: "Japanese", emoji: "🍙", mealTypes: ["breakfast"], weatherTags: ["mild", "cold"], tasteTags: ["light", "savory", "rice"], rating: 4.6, reviews: 540, blurb: "Grilled fish, rice, miso soup, pickles — balanced and light." },
  { id: "b6", name: "Chilaquiles", cuisine: "Mexican", emoji: "🌮", mealTypes: ["breakfast"], weatherTags: ["hot", "mild", "any"], tasteTags: ["spicy", "hearty", "savory"], rating: 4.5, reviews: 701, blurb: "Crispy tortilla chips simmered in salsa, topped with egg and cheese." },
  { id: "b7", name: "Iced Yogurt Bowl", cuisine: "Mediterranean", emoji: "🍓", mealTypes: ["breakfast"], weatherTags: ["hot"], tasteTags: ["light", "sweet", "fresh", "healthy"], rating: 4.4, reviews: 388, blurb: "Cold yogurt, honey, granola, and fresh berries — refreshing on a hot day." },
  { id: "b8", name: "Croissant & Café au Lait", cuisine: "French", emoji: "🥐", mealTypes: ["breakfast"], weatherTags: ["mild", "cold", "any"], tasteTags: ["light", "sweet", "bread"], rating: 4.5, reviews: 1290, blurb: "Buttery, flaky croissant with a warm milky coffee." },
  { id: "b9", name: "Dosa with Sambar", cuisine: "Indian", emoji: "🫓", mealTypes: ["breakfast"], weatherTags: ["mild", "rainy"], tasteTags: ["savory", "spicy", "light"], rating: 4.7, reviews: 615, blurb: "Crispy fermented rice crepe with lentil-vegetable stew." },
  { id: "b10", name: "Breakfast Burrito", cuisine: "Mexican", emoji: "🌯", mealTypes: ["breakfast"], weatherTags: ["cold", "mild", "any"], tasteTags: ["hearty", "savory", "comfort"], rating: 4.4, reviews: 980, blurb: "Eggs, cheese, potatoes, salsa, wrapped up for an on-the-go morning." },

  // ---- Lunch ----
  { id: "l1", name: "Pho Bo (Beef Noodle Soup)", cuisine: "Vietnamese", emoji: "🍜", mealTypes: ["lunch", "dinner"], weatherTags: ["cold", "rainy", "snowy"], tasteTags: ["soup", "comfort", "noodle", "savory"], rating: 4.8, reviews: 2210, blurb: "Fragrant broth simmered for hours, rice noodles, fresh herbs." },
  { id: "l2", name: "Cobb Salad", cuisine: "American", emoji: "🥗", mealTypes: ["lunch"], weatherTags: ["hot", "mild"], tasteTags: ["light", "fresh", "healthy"], rating: 4.2, reviews: 640, blurb: "Chicken, egg, avocado, bacon, and greens with a tangy dressing." },
  { id: "l3", name: "Margherita Pizza", cuisine: "Italian", emoji: "🍕", mealTypes: ["lunch", "dinner"], weatherTags: ["mild", "cold", "any"], tasteTags: ["comfort", "savory", "hearty"], rating: 4.6, reviews: 3980, blurb: "Simple, classic: tomato, mozzarella, basil, wood-fired crust." },
  { id: "l4", name: "Korean Bibimbap", cuisine: "Korean", emoji: "🍚", mealTypes: ["lunch", "dinner"], weatherTags: ["mild", "cold"], tasteTags: ["rice", "spicy", "healthy", "hearty"], rating: 4.7, reviews: 1105, blurb: "Warm rice bowl with vegetables, gochujang, and a fried egg." },
  { id: "l5", name: "Pad Thai", cuisine: "Thai", emoji: "🍤", mealTypes: ["lunch", "dinner"], weatherTags: ["hot", "mild", "any"], tasteTags: ["noodle", "spicy", "savory"], rating: 4.5, reviews: 1740, blurb: "Stir-fried rice noodles with shrimp, peanuts, and tamarind sauce." },
  { id: "l6", name: "Falafel Wrap", cuisine: "Mediterranean", emoji: "🧆", mealTypes: ["lunch"], weatherTags: ["hot", "mild", "any"], tasteTags: ["light", "vegetarian", "fresh"], rating: 4.4, reviews: 860, blurb: "Crispy falafel, tahini, pickled veg, wrapped in warm pita." },
  { id: "l7", name: "Chicken Tikka Masala", cuisine: "Indian", emoji: "🍛", mealTypes: ["lunch", "dinner"], weatherTags: ["cold", "rainy", "mild"], tasteTags: ["spicy", "comfort", "hearty", "savory"], rating: 4.7, reviews: 2560, blurb: "Tender chicken in a creamy spiced tomato sauce." },
  { id: "l8", name: "Poke Bowl", cuisine: "Japanese", emoji: "🐟", mealTypes: ["lunch"], weatherTags: ["hot"], tasteTags: ["light", "fresh", "seafood", "healthy"], rating: 4.5, reviews: 990, blurb: "Marinated raw fish over rice with fresh, cool toppings." },
  { id: "l9", name: "French Onion Soup", cuisine: "French", emoji: "🍲", mealTypes: ["lunch", "dinner"], weatherTags: ["cold", "rainy", "snowy"], tasteTags: ["soup", "comfort", "savory"], rating: 4.6, reviews: 510, blurb: "Caramelized onions, rich broth, melted cheese on toasted bread." },
  { id: "l10", name: "Carne Asada Tacos", cuisine: "Mexican", emoji: "🌮", mealTypes: ["lunch", "dinner"], weatherTags: ["hot", "mild", "any"], tasteTags: ["spicy", "savory", "grilled"], rating: 4.7, reviews: 1830, blurb: "Grilled marinated steak, onion, cilantro, on warm corn tortillas." },
  { id: "l11", name: "Caprese Sandwich", cuisine: "Italian", emoji: "🥪", mealTypes: ["lunch"], weatherTags: ["hot", "mild"], tasteTags: ["light", "fresh", "vegetarian"], rating: 4.3, reviews: 420, blurb: "Fresh mozzarella, tomato, basil, olive oil on crusty bread." },
  { id: "l12", name: "Ramen Shoyu", cuisine: "Japanese", emoji: "🍜", mealTypes: ["lunch", "dinner"], weatherTags: ["cold", "rainy", "snowy"], tasteTags: ["soup", "noodle", "comfort", "savory"], rating: 4.8, reviews: 2670, blurb: "Soy-based broth, springy noodles, chashu pork, soft egg." },

  // ---- Dinner ----
  { id: "d1", name: "Grilled Salmon", cuisine: "American", emoji: "🐟", mealTypes: ["dinner"], weatherTags: ["mild", "hot"], tasteTags: ["healthy", "grilled", "seafood", "light"], rating: 4.6, reviews: 1330, blurb: "Char-grilled salmon with lemon, herbs, and a side of greens." },
  { id: "d2", name: "Beef Bourguignon", cuisine: "French", emoji: "🍖", mealTypes: ["dinner"], weatherTags: ["cold", "snowy", "rainy"], tasteTags: ["hearty", "comfort", "savory"], rating: 4.7, reviews: 480, blurb: "Slow-braised beef in red wine with mushrooms and carrots." },
  { id: "d3", name: "Spicy Mapo Tofu", cuisine: "Chinese", emoji: "🌶️", mealTypes: ["dinner", "lunch"], weatherTags: ["cold", "rainy", "any"], tasteTags: ["spicy", "comfort", "savory"], rating: 4.6, reviews: 902, blurb: "Silky tofu and minced pork in a fiery Sichuan sauce." },
  { id: "d4", name: "Wood-fired Steak", cuisine: "American", emoji: "🥩", mealTypes: ["dinner"], weatherTags: ["cold", "mild", "any"], tasteTags: ["hearty", "grilled", "savory"], rating: 4.8, reviews: 2050, blurb: "Char-seared steak, garlic butter, roasted potatoes." },
  { id: "d5", name: "Tonkotsu Ramen", cuisine: "Japanese", emoji: "🍜", mealTypes: ["dinner"], weatherTags: ["cold", "snowy", "rainy"], tasteTags: ["soup", "noodle", "comfort", "hearty"], rating: 4.8, reviews: 1980, blurb: "Rich, milky pork-bone broth simmered for 18 hours." },
  { id: "d6", name: "Butter Chicken", cuisine: "Indian", emoji: "🍛", mealTypes: ["dinner"], weatherTags: ["cold", "rainy", "mild"], tasteTags: ["comfort", "spicy", "hearty", "savory"], rating: 4.7, reviews: 2310, blurb: "Tandoori chicken in a velvety spiced tomato-butter sauce." },
  { id: "d7", name: "Seafood Paella", cuisine: "Mediterranean", emoji: "🥘", mealTypes: ["dinner"], weatherTags: ["mild", "hot"], tasteTags: ["seafood", "savory", "rice", "hearty"], rating: 4.6, reviews: 640, blurb: "Saffron rice loaded with shrimp, mussels, and calamari." },
  { id: "d8", name: "Korean BBQ", cuisine: "Korean", emoji: "🍖", mealTypes: ["dinner"], weatherTags: ["mild", "cold", "any"], tasteTags: ["grilled", "savory", "hearty"], rating: 4.8, reviews: 1670, blurb: "Tabletop-grilled marinated meats with banchan sides." },
  { id: "d9", name: "Eggplant Parmesan", cuisine: "Italian", emoji: "🍆", mealTypes: ["dinner"], weatherTags: ["mild", "cold", "any"], tasteTags: ["vegetarian", "comfort", "savory"], rating: 4.4, reviews: 350, blurb: "Layers of fried eggplant, marinara, and melted cheese." },
  { id: "d10", name: "Green Curry", cuisine: "Thai", emoji: "🍛", mealTypes: ["dinner", "lunch"], weatherTags: ["rainy", "mild", "cold"], tasteTags: ["spicy", "soup", "comfort"], rating: 4.6, reviews: 890, blurb: "Coconut curry with Thai basil, bamboo shoots, and chicken." },
  { id: "d11", name: "Cold Soba Noodles", cuisine: "Japanese", emoji: "🥢", mealTypes: ["dinner", "lunch"], weatherTags: ["hot"], tasteTags: ["light", "noodle", "fresh"], rating: 4.3, reviews: 410, blurb: "Chilled buckwheat noodles with a savory dipping sauce — cools you down." },
  { id: "d12", name: "Chili Crab", cuisine: "Chinese", emoji: "🦀", mealTypes: ["dinner"], weatherTags: ["rainy", "mild"], tasteTags: ["spicy", "seafood", "savory"], rating: 4.7, reviews: 520, blurb: "Sweet-spicy tomato chili sauce coating fresh crab, with mantou to mop it up." },

  // ---- Snack ----
  { id: "s1", name: "Mango Sticky Rice", cuisine: "Thai", emoji: "🥭", mealTypes: ["snack"], weatherTags: ["hot"], tasteTags: ["sweet", "light", "fresh"], rating: 4.7, reviews: 610, blurb: "Sweet coconut sticky rice with ripe mango — a hot-day favorite." },
  { id: "s2", name: "Churros with Chocolate", cuisine: "Mexican", emoji: "🍩", mealTypes: ["snack"], weatherTags: ["cold", "mild", "rainy"], tasteTags: ["sweet", "comfort", "fried"], rating: 4.6, reviews: 780, blurb: "Crispy cinnamon-sugar dough sticks, dipped in warm chocolate." },
  { id: "s3", name: "Bubble Tea", cuisine: "Chinese", emoji: "🧋", mealTypes: ["snack"], weatherTags: ["hot", "mild", "any"], tasteTags: ["sweet", "light"], rating: 4.5, reviews: 3210, blurb: "Milk tea with chewy tapioca pearls, endless flavor options." },
  { id: "s4", name: "Soft Pretzel", cuisine: "American", emoji: "🥨", mealTypes: ["snack"], weatherTags: ["cold", "mild"], tasteTags: ["savory", "bread", "comfort"], rating: 4.2, reviews: 340, blurb: "Warm, salty, chewy pretzel with mustard on the side." },
  { id: "s5", name: "Takoyaki", cuisine: "Japanese", emoji: "🐙", mealTypes: ["snack"], weatherTags: ["mild", "cold", "any"], tasteTags: ["savory", "fried", "comfort"], rating: 4.5, reviews: 460, blurb: "Crispy-outside, gooey-inside octopus balls with savory sauce." },
  { id: "s6", name: "Hummus & Pita", cuisine: "Mediterranean", emoji: "🫓", mealTypes: ["snack"], weatherTags: ["mild", "hot", "any"], tasteTags: ["light", "vegetarian", "healthy"], rating: 4.3, reviews: 290, blurb: "Creamy chickpea dip with warm, fluffy pita bread." },
  { id: "s7", name: "Gelato", cuisine: "Italian", emoji: "🍨", mealTypes: ["snack"], weatherTags: ["hot"], tasteTags: ["sweet", "light", "fresh"], rating: 4.7, reviews: 1520, blurb: "Dense, creamy Italian-style ice cream — perfect on a hot day." },
  { id: "s8", name: "Roasted Chestnuts", cuisine: "Korean", emoji: "🌰", mealTypes: ["snack"], weatherTags: ["cold", "snowy"], tasteTags: ["sweet", "comfort", "hearty"], rating: 4.1, reviews: 150, blurb: "Warm, nutty street-food classic, great for cold hands." },
  { id: "s9", name: "Samosas", cuisine: "Indian", emoji: "🥟", mealTypes: ["snack"], weatherTags: ["rainy", "mild", "cold"], tasteTags: ["spicy", "fried", "savory", "comfort"], rating: 4.6, reviews: 700, blurb: "Crispy pastry filled with spiced potatoes and peas." },
  { id: "s10", name: "Fresh Fruit Cup", cuisine: "American", emoji: "🍉", mealTypes: ["snack"], weatherTags: ["hot"], tasteTags: ["light", "fresh", "healthy", "sweet"], rating: 4.2, reviews: 260, blurb: "Chilled seasonal fruit — light and hydrating." },
];

// Simulated review templates used to generate a per-dish sample review set.
// NOTE: These are illustrative placeholders, not real user reviews. When this
// app is later wired up to a real source (e.g. Google Places API), swap
// generateReviewsForDish() in app.js for a fetch of actual reviews — the
// "full reviews + negative-feedback summary" UI pattern stays the same,
// since review platforms generally prohibit showing only filtered/negative reviews.
const POSITIVE_REVIEW_TEMPLATES = [
  "Really hit the spot, would order again.",
  "Tasted great and the portion was generous.",
  "Came out fast and the staff were friendly.",
  "Fresh ingredients, good value for the price.",
  "Clean spot, has become a neighborhood favorite.",
  "A friend recommended it and it didn't disappoint.",
  "Exactly as described, no complaints at all.",
  "Well seasoned and cooked just right.",
];

const NEGATIVE_REVIEW_TEMPLATES = [
  { text: "Portion was smaller than I expected, still a bit hungry after.", concern: "small portions" },
  { text: "Waited almost 40 minutes before it came out.", concern: "long wait times" },
  { text: "A bit pricey for what you actually get.", concern: "feels overpriced" },
  { text: "Too salty/oily for my taste.", concern: "seasoning too heavy" },
  { text: "Arrived lukewarm instead of hot.", concern: "served not hot enough" },
  { text: "Very loud and crowded during peak hours.", concern: "noisy / crowded" },
  { text: "Service felt slow, had to ask twice for a refill.", concern: "inattentive service" },
  { text: "Inconsistent — great last time, disappointing this time.", concern: "inconsistent quality" },
];

var PRODUCTS = [
  { id: 1,  name: "Wireless Noise-Cancelling Headphones", category: "Electronics", emoji: "🎧", price: 79.99,  oldPrice: 129.99, bg: "#eff6ff", rating: "4.5", reviews: "2.1k", badge: "sale",
    desc: "Immerse yourself in crystal-clear audio with active noise cancellation. Up to 30 hours battery life, foldable design, and premium comfort cushions.",
    features: ["Active noise cancellation", "30-hour battery life", "Bluetooth 5.2", "Built-in microphone", "Foldable design"] },

  { id: 2,  name: "Running Shoes Pro", category: "Fashion", emoji: "👟", price: 59.99,  oldPrice: 89.99,  bg: "#f0fdf4", rating: "4.7", reviews: "1.4k", badge: "hot",
    desc: "Lightweight, breathable running shoes with advanced cushioning technology. Perfect for marathons, trails, and everyday training.",
    features: ["Breathable mesh upper", "Advanced foam cushioning", "Non-slip rubber sole", "Reflective strips", "Available in 6 colours"] },

  { id: 3,  name: "Smart Watch Series X", category: "Accessories", emoji: "⌚", price: 129.99, oldPrice: 199.99, bg: "#fdf4ff", rating: "4.6", reviews: "987", badge: "sale",
    desc: "Stay connected and healthy with this feature-packed smartwatch. Tracks fitness, sleep, and notifications right from your wrist.",
    features: ["Heart rate & SpO2 monitor", "GPS tracking", "5-day battery", "Water resistant IP68", "100+ workout modes"] },

  { id: 4,  name: "Classic Literature Bundle", category: "Books", emoji: "📚", price: 24.99,  oldPrice: null,   bg: "#fff7ed", rating: "4.8", reviews: "543",  badge: "new",
    desc: "A curated collection of 10 timeless literary classics. Perfect gift for book lovers. Includes works by Austen, Tolstoy, Dickens, and more.",
    features: ["10 hardcover books", "Gift-ready packaging", "Acid-free paper", "Illustrated covers", "Bookmark included"] },

  { id: 5,  name: "Pro Gaming Controller", category: "Gaming", emoji: "🎮", price: 49.99,  oldPrice: 69.99,  bg: "#f0f9ff", rating: "4.4", reviews: "3.2k", badge: "hot",
    desc: "Tournament-grade wireless controller with customisable buttons, haptic feedback, and ultra-low latency for competitive gaming.",
    features: ["Ultra-low 1ms latency", "Customisable buttons", "Dual haptic motors", "40-hour battery", "Compatible with PC & console"] },

  { id: 6,  name: "Indoor Plant Starter Kit", category: "Home & Garden", emoji: "🌿", price: 19.99,  oldPrice: null,   bg: "#fef2f2", rating: "4.3", reviews: "312",  badge: "new",
    desc: "Everything you need to start your indoor garden. Includes 5 plant varieties, premium soil mix, ceramic pots, and a care guide.",
    features: ["5 plant varieties", "Premium soil mix", "Ceramic pots included", "Care guide booklet", "Beginner-friendly"] },

  { id: 7,  name: "Adjustable Dumbbell Set", category: "Sports", emoji: "🏋️", price: 89.99,  oldPrice: 120.00, bg: "#f8fafc", rating: "4.6", reviews: "728",  badge: "sale",
    desc: "Space-saving adjustable dumbbells that replace a full rack. Quick-adjust dial from 5 to 52.5 lbs. Perfect for home gyms.",
    features: ["5–52.5 lbs per dumbbell", "15 weight settings", "15-second adjustment", "Compact storage tray", "Commercial-grade steel"] },

  { id: 8,  name: "Skincare Essentials Set", category: "Beauty", emoji: "💄", price: 44.99,  oldPrice: 64.99,  bg: "#fff0f6", rating: "4.9", reviews: "1.8k", badge: "hot",
    desc: "A complete skincare routine in one box — cleanser, toner, serum, moisturiser, and SPF 50 sunscreen. Dermatologist tested.",
    features: ["5-step routine", "Cruelty-free & vegan", "Suitable for all skin types", "Fragrance-free", "Dermatologist tested"] },

  { id: 9,  name: "4K Webcam Ultra", category: "Electronics", emoji: "📷", price: 69.99,  oldPrice: 99.99,  bg: "#eff6ff", rating: "4.5", reviews: "892",  badge: "new",
    desc: "Professional 4K webcam with autofocus, built-in ring light, and noise-cancelling microphone. Perfect for streaming and video calls.",
    features: ["4K 30fps video", "Built-in ring light", "AI autofocus", "Noise-cancelling mic", "Plug & play USB-C"] },

  { id: 10, name: "Minimalist Leather Wallet", category: "Accessories", emoji: "👜", price: 34.99,  oldPrice: null,   bg: "#fdf4ff", rating: "4.7", reviews: "456",  badge: "new",
    desc: "Slim RFID-blocking wallet crafted from genuine Italian leather. Holds up to 8 cards and cash without bulk.",
    features: ["Genuine Italian leather", "RFID blocking", "Holds 8 cards", "Ultra-slim 6mm profile", "Available in 4 colours"] },

  { id: 11, name: "Mechanical Keyboard RGB", category: "Gaming", emoji: "⌨️", price: 94.99,  oldPrice: 129.99, bg: "#f0f9ff", rating: "4.6", reviews: "2.4k", badge: "sale",
    desc: "Full-size mechanical keyboard with Cherry MX switches, per-key RGB lighting, and aluminium chassis for the ultimate typing experience.",
    features: ["Cherry MX switches", "Per-key RGB lighting", "Aluminium chassis", "N-key rollover", "Detachable USB-C cable"] },

  { id: 12, name: "Yoga Mat Premium", category: "Sports", emoji: "🧘", price: 29.99,  oldPrice: 44.99,  bg: "#f8fafc", rating: "4.8", reviews: "1.1k", badge: "hot",
    desc: "Extra-thick 6mm non-slip yoga mat with alignment lines. Made from eco-friendly natural rubber. Includes carrying strap.",
    features: ["6mm thick cushioning", "Non-slip both sides", "Alignment guide lines", "Eco natural rubber", "Free carrying strap"] },
];

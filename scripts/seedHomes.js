require("dotenv").config();

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const Home = require("../models/home");
const User = require("../models/user");

const DB_PATH = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/Endless";
const uploadsDir = path.join(__dirname, "..", "uploads");

const homes = [
  ["Skyline Studio", "Mumbai, Maharashtra", 4.8, 4200, "#0f766e", "#f59e0b"],
  ["Palm Grove Villa", "Goa", 4.9, 6800, "#2563eb", "#f97316"],
  ["Lakeview Cottage", "Udaipur, Rajasthan", 4.7, 5200, "#0891b2", "#84cc16"],
  ["Heritage Courtyard", "Jaipur, Rajasthan", 4.6, 3900, "#7c3aed", "#f59e0b"],
  ["Hilltop Retreat", "Manali, Himachal Pradesh", 4.8, 6100, "#047857", "#60a5fa"],
  ["Urban Nest", "Bengaluru, Karnataka", 4.5, 3300, "#334155", "#22c55e"],
  ["Marina Bay Home", "Kochi, Kerala", 4.7, 4700, "#0369a1", "#facc15"],
  ["Garden House", "Pune, Maharashtra", 4.6, 3600, "#15803d", "#f97316"],
  ["Sunset Chalet", "Shimla, Himachal Pradesh", 4.8, 5800, "#be123c", "#f59e0b"],
  ["Minimal Loft", "Delhi", 4.4, 3100, "#111827", "#14b8a6"],
  ["Coral Stay", "Pondicherry", 4.7, 4500, "#0e7490", "#fb7185"],
  ["Royal Haveli Suite", "Jodhpur, Rajasthan", 4.9, 7400, "#92400e", "#fbbf24"],
  ["Forest Edge Cabin", "Coorg, Karnataka", 4.8, 5600, "#166534", "#a3e635"],
  ["Cityline Apartment", "Hyderabad, Telangana", 4.5, 3400, "#1d4ed8", "#f59e0b"],
  ["Riverbend Home", "Rishikesh, Uttarakhand", 4.7, 4900, "#0f766e", "#38bdf8"],
  ["Meadow View Villa", "Ooty, Tamil Nadu", 4.6, 5300, "#4d7c0f", "#facc15"],
  ["Coastal Breeze", "Alibaug, Maharashtra", 4.8, 6500, "#0284c7", "#f97316"],
  ["Artisan House", "Ahmedabad, Gujarat", 4.5, 3700, "#9333ea", "#f43f5e"],
  ["Tea Estate Bungalow", "Darjeeling, West Bengal", 4.9, 7200, "#15803d", "#f59e0b"],
  ["Quiet Courtyard", "Chandigarh", 4.6, 4100, "#475569", "#22c55e"],
];

function imageSvg(home, index) {
  const [name, location, rating, rate, primary, accent] = home;
  return `<svg width="960" height="600" viewBox="0 0 960 600" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="960" y2="600" gradientUnits="userSpaceOnUse">
      <stop stop-color="${primary}"/>
      <stop offset="1" stop-color="#111827"/>
    </linearGradient>
    <linearGradient id="card" x1="220" y1="175" x2="750" y2="450" gradientUnits="userSpaceOnUse">
      <stop stop-color="#ffffff"/>
      <stop offset="1" stop-color="#e5e7eb"/>
    </linearGradient>
  </defs>
  <rect width="960" height="600" fill="url(#sky)"/>
  <circle cx="782" cy="118" r="72" fill="${accent}" opacity="0.9"/>
  <circle cx="120" cy="110" r="110" fill="#ffffff" opacity="0.08"/>
  <circle cx="840" cy="500" r="160" fill="#ffffff" opacity="0.07"/>
  <path d="M0 455C130 410 220 430 330 458C470 493 604 505 960 420V600H0V455Z" fill="#0f172a" opacity="0.26"/>
  <rect x="245" y="248" width="470" height="205" rx="18" fill="url(#card)"/>
  <path d="M215 266L480 122L745 266" stroke="#ffffff" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M280 254L480 145L680 254" stroke="${accent}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="328" y="304" width="82" height="82" rx="10" fill="${primary}" opacity="0.88"/>
  <rect x="550" y="304" width="82" height="82" rx="10" fill="${primary}" opacity="0.88"/>
  <rect x="437" y="338" width="86" height="115" rx="12" fill="#111827"/>
  <circle cx="504" cy="397" r="5" fill="${accent}"/>
  <rect x="72" y="62" width="270" height="78" rx="16" fill="#ffffff" opacity="0.92"/>
  <text x="96" y="102" fill="#111827" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="800">${index + 1}. ${name}</text>
  <text x="96" y="126" fill="#4b5563" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600">${location}</text>
  <rect x="696" y="452" width="180" height="72" rx="18" fill="#ffffff" opacity="0.94"/>
  <text x="720" y="482" fill="#111827" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="800">Rating ${rating}</text>
  <text x="720" y="508" fill="${primary}" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="900">INR ${rate}/night</text>
</svg>`;
}

async function seed() {
  await fs.promises.mkdir(uploadsDir, { recursive: true });
  await mongoose.connect(DB_PATH);

  const password = await bcrypt.hash("Host@12345", 12);
  const host = await User.findOneAndUpdate(
    { email: "host@endlessera.test" },
    {
      firstName: "Endless",
      lastName: "Host",
      email: "host@endlessera.test",
      password,
      userType: "host",
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Home.deleteMany({ host: host._id });

  const docs = [];
  for (const [index, home] of homes.entries()) {
    const fileName = `sample-home-${String(index + 1).padStart(2, "0")}.svg`;
    await fs.promises.writeFile(path.join(uploadsDir, fileName), imageSvg(home, index));
    docs.push({
      houseName: home[0],
      location: home[1],
      rating: home[2],
      rate: home[3],
      photo: `uploads/${fileName}`,
      host: host._id,
    });
  }

  await Home.insertMany(docs);
  console.log(`Seeded ${docs.length} homes for ${host.email}`);
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

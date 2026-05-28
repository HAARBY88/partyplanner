import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════════ */
const T = {
  bg: "#0F0A1E", card: "#1A1230", cardHover: "#221840",
  border: "#2E2050", borderLight: "#3D2E68",
  accent: "#FF6B6B", accentSoft: "#FF6B6B22",
  pro: "#F59E0B", proSoft: "#F59E0B22",
  biz: "#3B82F6", bizSoft: "#3B82F622",
  sage: "#10B981", sageSoft: "#10B98122",
  lilac: "#A78BFA", lilacSoft: "#A78BFA22",
  text: "#F0ECF8", textMid: "#A89EC0", textDim: "#6B5F88",
  gold: "#FFD700",
};

const FREE_GUEST_LIMIT = 10;

/* ═══════════════════════════════════════════════════════════
   PERSISTENCE
═══════════════════════════════════════════════════════════ */
const db = {
  get: async (k) => { try { const r = await window.storage.get(k); return r ? JSON.parse(r.value) : null; } catch { return null; } },
  set: async (k, v) => { try { await window.storage.set(k, JSON.stringify(v)); } catch {} },
};

/* ═══════════════════════════════════════════════════════════
   STATIC DATA
═══════════════════════════════════════════════════════════ */
const THEMES_BY_AGE = {
  "1-2": [
    { name: "Jungle Safari", emoji: "🦁", color: "#F97316", accent: "#065F46" },
    { name: "Farm Animals", emoji: "🐄", color: "#84CC16", accent: "#713F12" },
    { name: "Rubber Ducks", emoji: "🦆", color: "#EAB308", accent: "#1E40AF" },
    { name: "Stars & Balloons", emoji: "⭐", color: "#A855F7", accent: "#6D28D9" },
  ],
  "3-5": [
    { name: "Dinosaurs", emoji: "🦕", color: "#22C55E", accent: "#EA580C" },
    { name: "Unicorns & Magic", emoji: "🦄", color: "#EC4899", accent: "#9333EA" },
    { name: "Pirates", emoji: "🏴‍☠️", color: "#64748B", accent: "#CA8A04" },
    { name: "Superheroes", emoji: "🦸", color: "#3B82F6", accent: "#DC2626" },
    { name: "Under the Sea", emoji: "🐠", color: "#06B6D4", accent: "#F97316" },
  ],
  "6-8": [
    { name: "Space Explorer", emoji: "🚀", color: "#6366F1", accent: "#38BDF8" },
    { name: "Football Stars", emoji: "⚽", color: "#16A34A", accent: "#CA8A04" },
    { name: "Harry Potter", emoji: "🧙", color: "#7C3AED", accent: "#B45309" },
    { name: "Minecraft", emoji: "⛏️", color: "#92400E", accent: "#15803D" },
    { name: "Art Party", emoji: "🎨", color: "#F97316", accent: "#4338CA" },
  ],
  "9-10": [
    { name: "Escape Room", emoji: "🔍", color: "#374151", accent: "#EA580C" },
    { name: "Gaming Night", emoji: "🎮", color: "#1D4ED8", accent: "#06B6D4" },
    { name: "Science Lab", emoji: "🔬", color: "#065F46", accent: "#A3E635" },
    { name: "Baking Party", emoji: "🍰", color: "#BE185D", accent: "#78350F" },
    { name: "Street Art", emoji: "🖌️", color: "#B45309", accent: "#7C3AED" },
  ],
};

const VENUES = [
  { id:"v1", name:"Alexandra Palace", area:"Wood Green", type:"Large venue", postcode:"N22 7AY", capacity:"20–200+", price:"£££", emoji:"🏛️", sponsored:true, rating:4.8, reviews:142, commissionPct:10, priceFrom:800 },
  { id:"v2", name:"Highgate Wood Café", area:"Highgate", type:"Outdoor", postcode:"N6 4AJ", capacity:"10–50", price:"££", emoji:"🌲", sponsored:true, rating:4.9, reviews:89, commissionPct:10, priceFrom:250 },
  { id:"v3", name:"Little Explorers Soft Play", area:"Finchley", type:"Soft play", postcode:"N3 2QA", capacity:"10–40", price:"££", emoji:"🧸", sponsored:false, rating:4.6, reviews:203, commissionPct:10, priceFrom:300 },
  { id:"v4", name:"Primrose Hill Park", area:"Primrose Hill", type:"Outdoor", postcode:"NW1 4NR", capacity:"10–80", price:"£", emoji:"🌿", sponsored:false, rating:4.7, reviews:56, commissionPct:0, priceFrom:0 },
  { id:"v5", name:"Camden Market Hall", area:"Camden", type:"Quirky indoor", postcode:"NW1 8AF", capacity:"20–100", price:"£££", emoji:"🎪", sponsored:true, rating:4.5, reviews:78, commissionPct:10, priceFrom:600 },
  { id:"v6", name:"Hampstead Heath Bandstand", area:"Hampstead", type:"Outdoor", postcode:"NW3 1BP", capacity:"15–60", price:"£", emoji:"🎶", sponsored:false, rating:4.8, reviews:34, commissionPct:0, priceFrom:0 },
  { id:"v7", name:"Art 4 Fun", area:"Muswell Hill", type:"Craft studio", postcode:"N10 3HN", capacity:"8–30", price:"££", emoji:"🎨", sponsored:false, rating:4.9, reviews:167, commissionPct:10, priceFrom:220 },
  { id:"v8", name:"Golders Hill Park", area:"Golders Green", type:"Outdoor + zoo", postcode:"NW11 7QP", capacity:"10–60", price:"£", emoji:"🦒", sponsored:false, rating:4.6, reviews:44, commissionPct:0, priceFrom:0 },
  { id:"v9", name:"Islington Arts Factory", area:"Islington", type:"Creative space", postcode:"N1 2RJ", capacity:"15–80", price:"££", emoji:"🎭", sponsored:true, rating:4.7, reviews:91, commissionPct:10, priceFrom:350 },
];

const CATERERS = [
  { id:"c1", name:"Little Bites NL", specialty:"Allergen-friendly kids food", area:"Finchley/Barnet", emoji:"🥪", sponsored:true, rating:4.9, reviews:118, priceFrom:"£8pp", commissionPct:12 },
  { id:"c2", name:"Hampstead Cakery", specialty:"Custom birthday cakes", area:"Hampstead", emoji:"🎂", sponsored:true, rating:5.0, reviews:204, priceFrom:"£120", commissionPct:12 },
  { id:"c3", name:"Bun in the Oven", specialty:"DIY pizza parties", area:"Islington", emoji:"🍕", sponsored:false, rating:4.7, reviews:87, priceFrom:"£10pp", commissionPct:12 },
  { id:"c4", name:"Mama's Kitchen", specialty:"Multicultural spreads", area:"Haringey", emoji:"🍱", sponsored:false, rating:4.8, reviews:63, priceFrom:"£9pp", commissionPct:12 },
  { id:"c5", name:"The Veggie Table", specialty:"Plant-based party food", area:"Camden", emoji:"🥦", sponsored:false, rating:4.6, reviews:41, priceFrom:"£8pp", commissionPct:12 },
];

const ENTERTAINERS = [
  { id:"e1", name:"Magic Mike North London", type:"Magician", age:"3+", emoji:"🎩", sponsored:true, rating:4.9, reviews:231, priceFrom:"£180", commissionPct:15 },
  { id:"e2", name:"Bounce Castle Hire NW", type:"Bouncy Castle", age:"2–10", emoji:"🏰", sponsored:true, rating:4.7, reviews:156, priceFrom:"£150", commissionPct:15 },
  { id:"e3", name:"Jungle Jim's Animals", type:"Animal Handling", age:"1+", emoji:"🐍", sponsored:false, rating:4.8, reviews:94, priceFrom:"£200", commissionPct:15 },
  { id:"e4", name:"Sparkle Face Painting", type:"Face Painter", age:"2+", emoji:"🌟", sponsored:false, rating:4.9, reviews:178, priceFrom:"£120", commissionPct:15 },
  { id:"e5", name:"DJ Kiddies", type:"Kids DJ + Games", age:"4+", emoji:"🎧", sponsored:false, rating:4.6, reviews:82, priceFrom:"£200", commissionPct:15 },
  { id:"e6", name:"Science Boffins", type:"Science Show", age:"5+", emoji:"🧪", sponsored:true, rating:4.8, reviews:119, priceFrom:"£160", commissionPct:15 },
  { id:"e7", name:"Story Teller Sue", type:"Storytelling & Drama", age:"2–7", emoji:"📖", sponsored:false, rating:4.7, reviews:67, priceFrom:"£100", commissionPct:15 },
];

const GIFT_RETAILERS = [
  { id:"r1", name:"LEGO Official Store", category:"Building & Construction", emoji:"🧱", sponsored:true, commissionPct:8 },
  { id:"r2", name:"Micro Scooters UK", category:"Outdoor & Active", emoji:"🛴", sponsored:true, commissionPct:8 },
  { id:"r3", name:"The Works", category:"Arts & Crafts", emoji:"🎨", sponsored:false, commissionPct:5 },
  { id:"r4", name:"Smyths Toys", category:"General Toys", emoji:"🪀", sponsored:true, commissionPct:8 },
  { id:"r5", name:"Waterstones", category:"Books", emoji:"📚", sponsored:false, commissionPct:5 },
];

const CHECKLIST_ITEMS = [
  { id:"venue", label:"Book venue", week:12 },
  { id:"invites", label:"Send invitations", week:6 },
  { id:"catering", label:"Order cake & food", week:4 },
  { id:"entertainment", label:"Book entertainment", week:6 },
  { id:"decor", label:"Buy decorations", week:2 },
  { id:"loot", label:"Prepare party bags", week:1 },
  { id:"rsvp", label:"Chase RSVPs", week:2 },
  { id:"playlist", label:"Make party playlist", week:1 },
  { id:"backup", label:"Plan weather backup (outdoor)", week:2 },
  { id:"allergies", label:"Confirm guest allergies", week:3 },
];

const SAMPLE_GIFTS = [
  { id:"g1", name:"LEGO City Police Station", price:89.99, link:"https://lego.com", emoji:"🧱", contributors:[], target:89.99, retailerId:"r1" },
  { id:"g2", name:"Micro Scooter Mini", price:115.00, link:"https://micro-scooters.co.uk", emoji:"🛴", contributors:[{name:"Emma T",amount:30,date:"12 May"}], target:115.00, retailerId:"r2" },
  { id:"g3", name:"Art Easel Set", price:65.00, link:"https://amazon.co.uk", emoji:"🎨", contributors:[], target:65.00, retailerId:"r3" },
];

const SAMPLE_GUESTS = [
  { id:"gu1", name:"Amara Osei", email:"amara@example.com", status:"attending", plusKids:2, message:"Can't wait! 🎉", dietaryNotes:"" },
  { id:"gu2", name:"Luca Ferretti", email:"luca@example.com", status:"attending", plusKids:1, message:"", dietaryNotes:"Nut allergy" },
  { id:"gu3", name:"Sophie Chen", email:"sophie@example.com", status:"pending", plusKids:0, message:"", dietaryNotes:"" },
  { id:"gu4", name:"James O'Brien", email:"james@example.com", status:"declined", plusKids:0, message:"So sorry, away that weekend.", dietaryNotes:"" },
  { id:"gu5", name:"Fatima Al-Hassan", email:"fatima@example.com", status:"attending", plusKids:3, message:"Bringing extra snacks!", dietaryNotes:"Halal only" },
];

const AD_SLOTS = [
  { id:"ad1", advertiser:"Smyths Toys Finchley", copy:"🎁 Up to 40% off birthday gifts this week · Free click & collect", cta:"Shop now", color:"#1D4ED8" },
  { id:"ad2", advertiser:"Hampstead Cakery", copy:"🎂 Custom cakes from £85 · Order 3 weeks ahead for best availability", cta:"Book a cake", color:"#BE185D" },
  { id:"ad3", advertiser:"Magic Mike North London", copy:"🎩 Award-winning kids magician · Now booking May–July", cta:"Check dates", color:"#7C3AED" },
  { id:"ad4", advertiser:"Little Explorers Soft Play", copy:"🧸 Book your private party session · Exclusive hire Saturdays", cta:"View packages", color:"#065F46" },
];

/* ═══════════════════════════════════════════════════════════
   TINY SHARED COMPONENTS
═══════════════════════════════════════════════════════════ */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:${T.bg};color:${T.text};font-family:'DM Sans',sans-serif}
  ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${T.card}}::-webkit-scrollbar-thumb{background:${T.borderLight};border-radius:2px}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
  @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes pop{0%{transform:scale(1)}40%{transform:scale(1.15)}100%{transform:scale(1)}}
  .fu{animation:fadeUp .4s ease both}
  .fu2{animation:fadeUp .4s ease .1s both}
  .fu3{animation:fadeUp .4s ease .2s both}
  input,textarea,select{font-family:'DM Sans',sans-serif;background:${T.card};color:${T.text};border:1.5px solid ${T.border};border-radius:12px;padding:10px 14px;font-size:14px;outline:none;transition:border .2s}
  input:focus,textarea:focus,select:focus{border-color:${T.accent}}
  input::placeholder,textarea::placeholder{color:${T.textDim}}
  button{font-family:'DM Sans',sans-serif;cursor:pointer}
`;

const Pill = ({ children, color = T.accent, bg, style = {} }) => (
  <span style={{ background: bg || color + "22", color, borderRadius: 99, padding: "2px 10px", fontSize: 11, fontWeight: 600, letterSpacing: 0.5, ...style }}>{children}</span>
);

const Btn = ({ children, onClick, color = T.accent, outline = false, disabled = false, style = {}, size = "md" }) => {
  const pad = size === "sm" ? "7px 16px" : size === "lg" ? "14px 32px" : "10px 22px";
  const fs = size === "sm" ? 12 : size === "lg" ? 16 : 14;
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: outline ? "transparent" : disabled ? T.border : color,
      color: outline ? color : "#fff", border: outline ? `1.5px solid ${color}` : "none",
      borderRadius: 99, padding: pad, fontSize: fs, fontWeight: 600,
      opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer",
      boxShadow: !outline && !disabled ? `0 4px 20px ${color}44` : "none",
      transition: "all .2s", whiteSpace: "nowrap", ...style,
    }}>{children}</button>
  );
};

const Card = ({ children, style = {}, onClick, glow }) => (
  <div onClick={onClick} style={{
    background: T.card, borderRadius: 20, border: `1px solid ${T.border}`,
    padding: 20, marginBottom: 14, cursor: onClick ? "pointer" : "default",
    boxShadow: glow ? `0 0 30px ${glow}33` : "0 4px 24px rgba(0,0,0,.3)",
    transition: "all .2s", ...style,
  }}>{children}</div>
);

const SectionLabel = ({ children }) => (
  <div style={{ fontSize: 10, letterSpacing: 3, color: T.textDim, textTransform: "uppercase", marginBottom: 12, fontWeight: 600 }}>{children}</div>
);

const Stars = ({ rating }) => (
  <span style={{ color: T.gold, fontSize: 11 }}>{"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))} <span style={{ color: T.textMid }}>{rating}</span></span>
);

const Ring = ({ pct, size = 72, stroke = 6, color = T.accent }) => {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={T.border} strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, pct) / 100)} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset .8s cubic-bezier(.4,0,.2,1)" }} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle"
        style={{ transform: "rotate(90deg)", transformOrigin: "center", fontSize: 13, fontWeight: 700, fill: color, fontFamily: "'DM Sans',sans-serif" }}>
        {Math.round(pct)}%
      </text>
    </svg>
  );
};

/* ═══════════════════════════════════════════════════════════
   AD BANNER
═══════════════════════════════════════════════════════════ */
const AdBanner = ({ tier }) => {
  const [idx, setIdx] = useState(Math.floor(Math.random() * AD_SLOTS.length));
  if (tier !== "free") return null;
  const ad = AD_SLOTS[idx];
  return (
    <div style={{ background: `linear-gradient(135deg, ${ad.color}22, ${ad.color}11)`, border: `1px solid ${ad.color}44`, borderRadius: 14, padding: "10px 14px", marginBottom: 14, display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ fontSize: 10, color: T.textDim, flexShrink: 0, letterSpacing: 1 }}>AD</div>
      <div style={{ flex: 1, fontSize: 12, color: T.textMid }}>{ad.copy}</div>
      <button onClick={() => setIdx((idx + 1) % AD_SLOTS.length)} style={{ background: ad.color, color: "#fff", border: "none", borderRadius: 99, padding: "5px 14px", fontSize: 11, fontWeight: 600, cursor: "pointer", flexShrink: 0 }}>{ad.cta}</button>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   PAYWALL MODAL
═══════════════════════════════════════════════════════════ */
const PaywallModal = ({ feature, onUpgrade, onClose }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.8)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
    <div style={{ background: T.card, borderRadius: 24, border: `1px solid ${T.pro}55`, padding: 32, maxWidth: 420, width: "100%", textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>✨</div>
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, marginBottom: 8 }}>Unlock with Pro</div>
      <div style={{ color: T.textMid, marginBottom: 24, lineHeight: 1.6 }}>{feature} is a <strong style={{ color: T.pro }}>Pro feature</strong>. Upgrade to get unlimited guests, group gift funding, photo gallery, ad-free planning, and more.</div>
      <div style={{ background: T.bg, borderRadius: 16, padding: 20, marginBottom: 24 }}>
        {[
          "✓  Unlimited guests (Free: 10 max)",
          "✓  Group gift funding & photo gallery",
          "✓  Custom invite designs",
          "✓  No ads — ever",
          "✓  PDF export & priority support",
        ].map(f => <div key={f} style={{ fontSize: 13, color: T.text, marginBottom: 8, textAlign: "left" }}>{f}</div>)}
        <div style={{ marginTop: 16, fontSize: 22, fontWeight: 700, color: T.pro }}>£4.99 <span style={{ fontSize: 14, fontWeight: 400, color: T.textMid }}>/month</span></div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={onUpgrade} color={T.pro} size="lg" style={{ flex: 2 }}>Upgrade to Pro</Btn>
        <Btn onClick={onClose} outline color={T.textDim} style={{ flex: 1 }}>Maybe later</Btn>
      </div>
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════
   BOOKING MODAL
═══════════════════════════════════════════════════════════ */
const BookingModal = ({ item, type, onConfirm, onClose }) => {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const commission = item.priceFrom && typeof item.priceFrom === "number"
    ? Math.round(item.priceFrom * item.commissionPct / 100)
    : null;

  const handleBook = () => {
    if (!name || !date) return;
    setConfirmed(true);
    setTimeout(() => { onConfirm({ item, type, name, date, notes }); onClose(); }, 1800);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.85)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: T.card, borderRadius: 24, border: `1px solid ${T.border}`, padding: 28, maxWidth: 440, width: "100%" }}>
        {confirmed ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>🎉</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700 }}>Booking Confirmed!</div>
            <div style={{ color: T.textMid, marginTop: 8 }}>We've sent the details to {item.name}</div>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700 }}>{item.emoji} {item.name}</div>
                <div style={{ color: T.textMid, fontSize: 13, marginTop: 4 }}>{item.area || item.type}</div>
              </div>
              <button onClick={onClose} style={{ background: "none", border: "none", color: T.textDim, fontSize: 22, lineHeight: 1 }}>×</button>
            </div>
            {item.commissionPct > 0 && (
              <div style={{ background: T.sageSoft, border: `1px solid ${T.sage}44`, borderRadius: 12, padding: "8px 14px", marginBottom: 16, fontSize: 12, color: T.sage }}>
                ✓ Booked through Party Planner · {item.commissionPct}% platform fee applies. You'll see availability & pricing after booking.
              </div>
            )}
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 6, letterSpacing: 1 }}>YOUR NAME *</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Parent / guardian name" style={{ width: "100%" }} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 6, letterSpacing: 1 }}>PARTY DATE *</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%" }} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 6, letterSpacing: 1 }}>NOTES (optional)</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Guest count, theme, special requirements..." rows={3} style={{ width: "100%", resize: "none" }} />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Btn onClick={handleBook} color={T.accent} disabled={!name || !date} style={{ flex: 1 }}>Request Booking</Btn>
              <Btn onClick={onClose} outline color={T.textDim}>Cancel</Btn>
            </div>
            <div style={{ fontSize: 11, color: T.textDim, marginTop: 12, textAlign: "center" }}>The venue will confirm within 24hrs. No payment taken now.</div>
          </>
        )}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════════════════════ */
export default function App() {
  const [tier, setTier] = useState("free"); // free | pro | business
  const [tab, setTab] = useState("plan");
  const [planStep, setPlanStep] = useState(0); // 0=details, 1=theme, 2=venue, 3=food&fun, 4=checklist
  const [paywall, setPaywall] = useState(null);
  const [bookingModal, setBookingModal] = useState(null);
  const [bookings, setBookings] = useState([]);

  // Party state
  const [childName, setChildName] = useState("Isla");
  const [childAge, setChildAge] = useState(6);
  const [partyDate, setPartyDate] = useState("2026-05-17");
  const [partyTime, setPartyTime] = useState("11:00");
  const [guestCount, setGuestCount] = useState(20);
  const [budget, setBudget] = useState(600);
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [selectedCaterer, setSelectedCaterer] = useState(null);
  const [selectedEntertainers, setSelectedEntertainers] = useState([]);
  const [checklist, setChecklist] = useState({});

  // Invitations
  const [guests, setGuests] = useState(SAMPLE_GUESTS);
  const [inviteMsg, setInviteMsg] = useState("");

  // Gifts
  const [gifts, setGifts] = useState(SAMPLE_GIFTS);

  // Photos
  const [photos, setPhotos] = useState([]);

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await db.get("nl_state");
      if (s) {
        if (s.tier) setTier(s.tier);
        if (s.guests) setGuests(s.guests);
        if (s.gifts) setGifts(s.gifts);
        if (s.photos) setPhotos(s.photos);
        if (s.checklist) setChecklist(s.checklist);
        if (s.selectedTheme) setSelectedTheme(s.selectedTheme);
        if (s.selectedVenue) setSelectedVenue(s.selectedVenue);
        if (s.selectedCaterer) setSelectedCaterer(s.selectedCaterer);
        if (s.selectedEntertainers) setSelectedEntertainers(s.selectedEntertainers);
        if (s.bookings) setBookings(s.bookings);
        if (s.childName) setChildName(s.childName);
        if (s.childAge) setChildAge(s.childAge);
        if (s.budget) setBudget(s.budget);
        if (s.guestCount) setGuestCount(s.guestCount);
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    db.set("nl_state", { tier, guests, gifts, photos, checklist, selectedTheme, selectedVenue, selectedCaterer, selectedEntertainers, bookings, childName, childAge, budget, guestCount });
  }, [tier, guests, gifts, photos, checklist, selectedTheme, selectedVenue, selectedCaterer, selectedEntertainers, bookings, childName, childAge, budget, guestCount, loaded]);

  useEffect(() => {
    setInviteMsg(`You're invited to ${childName}'s ${childAge}th Birthday Party! 🎉\n\nJoin us for a wonderful celebration:\n📅 ${partyDate ? new Date(partyDate + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Date TBC"}\n🕙 ${partyTime}\n📍 ${selectedVenue?.name || "Venue TBC"}, ${selectedVenue?.area || ""}\n\nPlease RSVP via the link below. We can't wait to celebrate together!\n\n🎁 Gift list and photo sharing available after you RSVP.`);
  }, [childName, childAge, partyDate, partyTime, selectedVenue]);

  const requirePro = (feature) => {
    if (tier === "free") { setPaywall(feature); return true; }
    return false;
  };

  const ageGroup = childAge <= 2 ? "1-2" : childAge <= 5 ? "3-5" : childAge <= 8 ? "6-8" : "9-10";
  const themes = THEMES_BY_AGE[ageGroup];
  const attending = guests.filter(g => g.status === "attending");
  const giftTotal = gifts.reduce((a, g) => a + g.target, 0);
  const giftRaised = gifts.reduce((a, g) => a + g.contributors.reduce((s, c) => s + c.amount, 0), 0);
  const checkDone = Object.values(checklist).filter(Boolean).length;

  const TABS = [
    { id: "plan", label: "Plan", emoji: "🎯" },
    { id: "invitations", label: "Invitations", emoji: "✉️" },
    { id: "gifts", label: "Gifts", emoji: "🎁" },
    { id: "photos", label: "Photos", emoji: "📸" },
    { id: "account", label: tier === "pro" ? "Pro ✨" : tier === "business" ? "Biz 🏢" : "Upgrade", emoji: tier === "free" ? "⬆️" : "👑" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "'DM Sans', sans-serif", color: T.text }}>
      <style>{css}</style>

      {/* Header */}
      <header style={{ background: T.card, borderBottom: `1px solid ${T.border}`, padding: "0 20px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 780, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>🎈</span>
            <div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, lineHeight: 1.1 }}>Party Planner</div>
              <div style={{ fontSize: 9, color: T.textDim, letterSpacing: 3 }}>NORTH LONDON</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {tier === "free" && <Pill color={T.textDim}>Free</Pill>}
            {tier === "pro" && <Pill color={T.pro}>✨ Pro</Pill>}
            {tier === "business" && <Pill color={T.biz}>🏢 Business</Pill>}
            <div style={{ fontSize: 12, color: T.textMid, textAlign: "right" }}>
              <div style={{ fontWeight: 600 }}>{childName}</div>
              <div style={{ fontSize: 10, color: T.textDim }}>Age {childAge}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Nav */}
      <nav style={{ background: T.card, borderBottom: `1px solid ${T.border}`, position: "sticky", top: 56, zIndex: 99 }}>
        <div style={{ maxWidth: 780, margin: "0 auto", display: "flex" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, border: "none", background: "transparent", padding: "10px 4px",
              color: tab === t.id ? T.accent : T.textDim,
              borderBottom: `2px solid ${tab === t.id ? T.accent : "transparent"}`,
              transition: "all .2s", fontSize: 11, fontWeight: 600,
            }}>
              <div style={{ fontSize: 17, marginBottom: 2 }}>{t.emoji}</div>
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <main style={{ maxWidth: 780, margin: "0 auto", padding: "20px 16px 80px" }}>
        {tab === "plan" && (
          <PlanTab planStep={planStep} setPlanStep={setPlanStep} childName={childName} setChildName={setChildName}
            childAge={childAge} setChildAge={setChildAge} partyDate={partyDate} setPartyDate={setPartyDate}
            partyTime={partyTime} setPartyTime={setPartyTime} guestCount={guestCount} setGuestCount={setGuestCount}
            budget={budget} setBudget={setBudget} themes={themes} ageGroup={ageGroup}
            selectedTheme={selectedTheme} setSelectedTheme={setSelectedTheme}
            selectedVenue={selectedVenue} setSelectedVenue={setSelectedVenue}
            selectedCaterer={selectedCaterer} setSelectedCaterer={setSelectedCaterer}
            selectedEntertainers={selectedEntertainers} setSelectedEntertainers={setSelectedEntertainers}
            checklist={checklist} setChecklist={setChecklist} checkDone={checkDone}
            attending={attending} giftRaised={giftRaised} giftTotal={giftTotal} photos={photos}
            tier={tier} setTab={setTab} bookings={bookings} setBookings={setBookings}
            setBookingModal={setBookingModal} requirePro={requirePro} />
        )}
        {tab === "invitations" && (
          <InvitationsTab guests={guests} setGuests={setGuests} tier={tier} requirePro={requirePro}
            inviteMsg={inviteMsg} setInviteMsg={setInviteMsg} party={{ childName, childAge, partyDate, partyTime, selectedVenue, selectedTheme }} />
        )}
        {tab === "gifts" && (
          <GiftsTab gifts={gifts} setGifts={setGifts} tier={tier} requirePro={requirePro}
            giftRaised={giftRaised} giftTotal={giftTotal} />
        )}
        {tab === "photos" && (
          <PhotosTab photos={photos} setPhotos={setPhotos} tier={tier} requirePro={requirePro} />
        )}
        {tab === "account" && (
          <AccountTab tier={tier} setTier={setTier} />
        )}
      </main>

      {paywall && <PaywallModal feature={paywall} onUpgrade={() => { setTier("pro"); setPaywall(null); }} onClose={() => setPaywall(null)} />}
      {bookingModal && <BookingModal item={bookingModal.item} type={bookingModal.type}
        onConfirm={(b) => setBookings(prev => [...prev, { ...b, id: Date.now(), status: "confirmed" }])}
        onClose={() => setBookingModal(null)} />}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   PLAN TAB
═══════════════════════════════════════════════════════════ */
function PlanTab({ planStep, setPlanStep, childName, setChildName, childAge, setChildAge, partyDate, setPartyDate, partyTime, setPartyTime, guestCount, setGuestCount, budget, setBudget, themes, ageGroup, selectedTheme, setSelectedTheme, selectedVenue, setSelectedVenue, selectedCaterer, setSelectedCaterer, selectedEntertainers, setSelectedEntertainers, checklist, setChecklist, checkDone, attending, giftRaised, giftTotal, photos, tier, setTab, bookings, setBookings, setBookingModal, requirePro }) {
  const daysLeft = partyDate ? Math.ceil((new Date(partyDate + "T12:00:00") - new Date()) / 86400000) : null;
  const accent = selectedTheme?.accent || T.accent;

  // Overview (planStep 0 with child details filled = show dashboard)
  if (planStep === 0 && childName) {
    return (
      <div className="fu">
        {/* Hero */}
        <div style={{ background: `linear-gradient(135deg, ${selectedTheme?.color || "#6366F1"}33, ${accent}22)`, border: `1px solid ${accent}44`, borderRadius: 24, padding: "24px 22px", marginBottom: 16, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -20, right: -10, fontSize: 100, opacity: 0.08 }}>{selectedTheme?.emoji || "🎈"}</div>
          <div style={{ fontSize: 10, color: T.textDim, letterSpacing: 3, marginBottom: 4 }}>PARTY OVERVIEW</div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, marginBottom: 6 }}>
            {childName}'s {childAge}{["st","nd","rd"][childAge-1]||"th"} Birthday
          </div>
          <div style={{ color: T.textMid, fontSize: 13, marginBottom: 14 }}>
            {partyDate ? new Date(partyDate + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Date TBC"}
            {selectedVenue ? ` · ${selectedVenue.name}, ${selectedVenue.area}` : ""}
          </div>
          {daysLeft !== null && (
            <div style={{ display: "inline-block", background: accent + "22", border: `1px solid ${accent}44`, borderRadius: 99, padding: "5px 16px", fontSize: 13, color: accent, fontWeight: 600 }}>
              {daysLeft > 0 ? `⏳ ${daysLeft} days to go` : daysLeft === 0 ? "🎉 Party day!" : "🎊 Party was " + Math.abs(daysLeft) + " days ago"}
            </div>
          )}
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 16 }}>
          {[
            { label: "Attending", val: attending.length, sub: `of ${guestCount}`, color: T.sage, emoji: "👥" },
            { label: "Gifts", val: `£${Math.round(giftRaised)}`, sub: `of £${Math.round(giftTotal)}`, color: T.lilac, emoji: "🎁" },
            { label: "Checklist", val: `${checkDone}/10`, sub: "tasks done", color: T.accent, emoji: "✅" },
            { label: "Photos", val: photos.length, sub: "shared", color: T.pro, emoji: "📸" },
          ].map(s => (
            <Card key={s.label} style={{ padding: "14px 12px", textAlign: "center", borderTop: `3px solid ${s.color}`, marginBottom: 0 }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{s.emoji}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 9, color: T.textDim, letterSpacing: 1, textTransform: "uppercase" }}>{s.label}</div>
              <div style={{ fontSize: 10, color: T.textDim }}>{s.sub}</div>
            </Card>
          ))}
        </div>

        <AdBanner tier={tier} />

        {/* Budget guide */}
        <Card>
          <SectionLabel>💰 Budget Guide — £{budget} total</SectionLabel>
          {[
            { label: "Venue", pct: 35, color: T.accent },
            { label: "Food & Cake", pct: 25, color: T.sage },
            { label: "Entertainment", pct: 20, color: T.lilac },
            { label: "Decorations", pct: 12, color: T.pro },
            { label: "Party Bags", pct: 8, color: T.biz },
          ].map(b => (
            <div key={b.label} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: T.textMid, marginBottom: 4 }}>
                <span>{b.label}</span>
                <span style={{ color: b.color, fontWeight: 600 }}>£{Math.round(budget * b.pct / 100)} ({b.pct}%)</span>
              </div>
              <div style={{ background: T.bg, borderRadius: 99, height: 6 }}>
                <div style={{ width: `${b.pct}%`, background: b.color, height: 6, borderRadius: 99, transition: "width .8s" }} />
              </div>
            </div>
          ))}
        </Card>

        {/* Quick actions */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <Btn onClick={() => setPlanStep(1)} color={accent} style={{ width: "100%", justifyContent: "center" }}>
            {selectedTheme ? "✏️ Edit Party Plan" : "🎯 Start Planning"}
          </Btn>
          <Btn onClick={() => setTab("invitations")} outline color={T.accent} style={{ width: "100%" }}>
            ✉️ Manage Invitations
          </Btn>
        </div>

        {/* Bookings */}
        {bookings.length > 0 && (
          <Card>
            <SectionLabel>📋 Your Bookings ({bookings.length})</SectionLabel>
            {bookings.map(b => (
              <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: `1px solid ${T.border}` }}>
                <span style={{ fontSize: 22 }}>{b.item.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{b.item.name}</div>
                  <div style={{ fontSize: 12, color: T.textMid }}>{b.date} · {b.name}</div>
                </div>
                <Pill color={T.sage}>Confirmed</Pill>
              </div>
            ))}
          </Card>
        )}

        {/* Checklist */}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <SectionLabel style={{ marginBottom: 0 }}>✅ Party Checklist</SectionLabel>
            <span style={{ fontSize: 12, color: T.accent, fontWeight: 600 }}>{checkDone}/{CHECKLIST_ITEMS.length}</span>
          </div>
          <div style={{ background: T.bg, borderRadius: 99, height: 5, marginBottom: 14 }}>
            <div style={{ width: `${(checkDone / CHECKLIST_ITEMS.length) * 100}%`, background: T.accent, height: 5, borderRadius: 99, transition: "width .6s" }} />
          </div>
          {CHECKLIST_ITEMS.map(item => (
            <div key={item.id} onClick={() => setChecklist(p => ({ ...p, [item.id]: !p[item.id] }))}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 8px", borderRadius: 10, cursor: "pointer", background: checklist[item.id] ? T.sageSoft : "transparent", marginBottom: 2, transition: "background .2s" }}>
              <div style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${checklist[item.id] ? T.sage : T.border}`, background: checklist[item.id] ? T.sage : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", flexShrink: 0, transition: "all .2s" }}>
                {checklist[item.id] ? "✓" : ""}
              </div>
              <span style={{ fontSize: 13, color: checklist[item.id] ? T.textDim : T.text, textDecoration: checklist[item.id] ? "line-through" : "none", flex: 1 }}>{item.label}</span>
              <span style={{ fontSize: 10, color: T.textDim }}>{item.week}wk</span>
            </div>
          ))}
        </Card>

        {/* NL Tips */}
        <Card style={{ background: `linear-gradient(135deg, ${T.card}, ${T.cardHover})` }}>
          <SectionLabel>💡 North London Tips</SectionLabel>
          {[
            `For age ${childAge}, keep the party to ${childAge <= 3 ? "60–90" : childAge <= 6 ? "90–120" : "120–150"} minutes — any longer and energy crashes.`,
            selectedVenue?.type?.includes("Outdoor") ? "Always have an indoor backup plan — book a village hall or café as a rainy day option." : "Check noise curfews — many N London venues enforce 8pm cutoffs.",
            `${ageGroup === "1-2" ? "Keep the guest list tight for toddlers — 6–10 kids is plenty." : ageGroup === "9-10" ? "Older kids often prefer activity-based parties over traditional formats." : "A good entertainer can carry the whole party — it's worth the investment."}`,
            "Hampstead, Highgate & Primrose Hill parks require advance permits for groups over 30.",
            "WhatsApp groups beat email for RSVP chasing — parents respond 3× faster.",
          ].map((tip, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, fontSize: 12, color: T.textMid, lineHeight: 1.5 }}>
              <span style={{ color: accent, flexShrink: 0 }}>→</span><span>{tip}</span>
            </div>
          ))}
        </Card>
      </div>
    );
  }

  /* ── Step 0: Child details ─────────────────────── */
  if (planStep === 0) return (
    <div className="fu">
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Let's plan a magical party ✨</div>
      <div style={{ color: T.textMid, marginBottom: 24 }}>Tell us about the birthday star</div>
      <Card>
        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 6, letterSpacing: 2 }}>CHILD'S NAME</label>
          <input value={childName} onChange={e => setChildName(e.target.value)} placeholder="e.g. Isla, Oliver, Amara…" style={{ width: "100%", fontSize: 18 }} />
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 8, letterSpacing: 2 }}>
            AGE TURNING: <span style={{ color: T.accent, fontSize: 22, fontWeight: 700 }}>{childAge}</span>
          </label>
          <input type="range" min={1} max={10} value={childAge} onChange={e => { setChildAge(+e.target.value); setSelectedTheme(null); }}
            style={{ width: "100%", accentColor: T.accent, background: "transparent" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: T.textDim, marginTop: 4 }}>
            <span>1</span><span>5</span><span>10</span>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
          <div>
            <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 6, letterSpacing: 2 }}>PARTY DATE</label>
            <input type="date" value={partyDate} onChange={e => setPartyDate(e.target.value)} style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 6, letterSpacing: 2 }}>TIME</label>
            <input type="time" value={partyTime} onChange={e => setPartyTime(e.target.value)} style={{ width: "100%" }} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div>
            <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 6, letterSpacing: 2 }}>GUESTS: <span style={{ color: T.accent }}>{guestCount}</span></label>
            <input type="range" min={5} max={80} value={guestCount} onChange={e => setGuestCount(+e.target.value)} style={{ width: "100%", accentColor: T.accent }} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: T.textDim, display: "block", marginBottom: 6, letterSpacing: 2 }}>BUDGET: <span style={{ color: T.accent }}>£{budget}</span></label>
            <input type="range" min={100} max={3000} step={50} value={budget} onChange={e => setBudget(+e.target.value)} style={{ width: "100%", accentColor: T.accent }} />
          </div>
        </div>
      </Card>
      <Btn onClick={() => childName && setPlanStep(1)} color={T.accent} size="lg" style={{ width: "100%", justifyContent: "center" }} disabled={!childName}>
        Choose a Theme →
      </Btn>
    </div>
  );

  /* ── Step 1: Theme ─────────────────────────────── */
  if (planStep === 1) return (
    <div className="fu">
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Pick {childName}'s theme</div>
      <div style={{ color: T.textMid, marginBottom: 20, fontSize: 13 }}>Age-matched for {childAge} year olds · {ageGroup} group</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        {themes.map(theme => {
          const sel = selectedTheme?.name === theme.name;
          return (
            <button key={theme.name} onClick={() => setSelectedTheme(theme)} style={{
              background: sel ? theme.color + "33" : T.card,
              border: `2px solid ${sel ? theme.accent : T.border}`,
              borderRadius: 20, padding: "20px 16px", cursor: "pointer", textAlign: "center",
              transition: "all .25s", transform: sel ? "scale(1.04)" : "scale(1)",
              boxShadow: sel ? `0 8px 24px ${theme.accent}44` : "none",
            }}>
              <div style={{ fontSize: 38, marginBottom: 8 }}>{theme.emoji}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: sel ? theme.accent : T.text }}>{theme.name}</div>
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => setPlanStep(0)} outline color={T.textDim} style={{ flex: 1 }}>← Back</Btn>
        <Btn onClick={() => selectedTheme && setPlanStep(2)} color={selectedTheme?.accent || T.accent} style={{ flex: 2 }} disabled={!selectedTheme}>Find a Venue →</Btn>
      </div>
    </div>
  );

  /* ── Step 2: Venue ─────────────────────────────── */
  if (planStep === 2) return (
    <div className="fu">
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Find the perfect spot</div>
      <div style={{ color: T.textMid, marginBottom: 16, fontSize: 13 }}>{guestCount} guests · £{budget} budget · North London</div>
      <AdBanner tier={tier} />
      {VENUES.sort((a, b) => b.sponsored - a.sponsored).map(v => {
        const sel = selectedVenue?.id === v.id;
        return (
          <div key={v.id}>
            {v.sponsored && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: -6 }}>
                <Pill color={T.gold} style={{ fontSize: 9, padding: "2px 8px" }}>⭐ FEATURED PARTNER</Pill>
                <span style={{ fontSize: 9, color: T.textDim }}>Sponsored</span>
              </div>
            )}
            <Card onClick={() => setSelectedVenue(v)} style={{
              border: `2px solid ${sel ? T.accent : v.sponsored ? T.gold + "44" : T.border}`,
              background: sel ? T.accentSoft : v.sponsored ? T.gold + "08" : T.card,
              marginTop: v.sponsored ? 8 : 0,
            }}>
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                <div style={{ fontSize: 32, minWidth: 44, textAlign: "center" }}>{v.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{v.name}</div>
                    <div style={{ fontWeight: 700, color: T.accent, flexShrink: 0 }}>{v.price}</div>
                  </div>
                  <div style={{ fontSize: 12, color: T.textMid, marginTop: 2 }}>{v.area} · {v.type} · {v.postcode}</div>
                  <div style={{ fontSize: 12, color: T.textMid }}>Up to {v.capacity}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
                    <Stars rating={v.rating} />
                    <span style={{ fontSize: 11, color: T.textDim }}>{v.reviews} reviews</span>
                    {v.commissionPct > 0 && <Pill color={T.sage} style={{ fontSize: 9 }}>Book via app</Pill>}
                  </div>
                </div>
              </div>
              {sel && v.commissionPct > 0 && (
                <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                  <Btn onClick={(e) => { e.stopPropagation(); setBookingModal({ item: v, type: "venue" }); }} color={T.accent} size="sm">
                    Request Booking
                  </Btn>
                  <span style={{ fontSize: 11, color: T.textDim, alignSelf: "center" }}>{v.commissionPct}% platform fee</span>
                </div>
              )}
            </Card>
          </div>
        );
      })}
      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        <Btn onClick={() => setPlanStep(1)} outline color={T.textDim} style={{ flex: 1 }}>← Back</Btn>
        <Btn onClick={() => selectedVenue && setPlanStep(3)} color={selectedTheme?.accent || T.accent} style={{ flex: 2 }} disabled={!selectedVenue}>Food & Entertainment →</Btn>
      </div>
    </div>
  );

  /* ── Step 3: Food & Entertainment ──────────────── */
  if (planStep === 3) return (
    <div className="fu">
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Food & Fun</div>
      <div style={{ color: T.textMid, marginBottom: 16, fontSize: 13 }}>Choose your caterer and entertainment</div>
      <AdBanner tier={tier} />

      {/* Caterers */}
      <Card>
        <SectionLabel>🍽️ Caterers</SectionLabel>
        {CATERERS.sort((a, b) => b.sponsored - a.sponsored).map(c => {
          const sel = selectedCaterer === c.id;
          return (
            <div key={c.id} style={{ marginBottom: 8 }}>
              {c.sponsored && <Pill color={T.gold} style={{ fontSize: 9, marginBottom: 4, display: "inline-block" }}>⭐ Featured</Pill>}
              <div onClick={() => setSelectedCaterer(sel ? null : c.id)} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 14,
                background: sel ? T.accentSoft : c.sponsored ? T.gold + "08" : T.bg,
                border: `1.5px solid ${sel ? T.accent : c.sponsored ? T.gold + "33" : T.border}`,
                cursor: "pointer", transition: "all .2s",
              }}>
                <span style={{ fontSize: 24 }}>{c.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: T.textMid }}>{c.specialty} · {c.area}</div>
                  <div style={{ display: "flex", gap: 8, marginTop: 4, alignItems: "center" }}>
                    <Stars rating={c.rating} />
                    <span style={{ fontSize: 11, color: T.textDim }}>from {c.priceFrom}</span>
                  </div>
                </div>
                {sel && <span style={{ color: T.accent, fontSize: 18 }}>✓</span>}
              </div>
              {sel && c.commissionPct > 0 && (
                <div style={{ paddingLeft: 12, marginTop: 6 }}>
                  <Btn onClick={() => setBookingModal({ item: c, type: "caterer" })} color={T.sage} size="sm">Book Caterer</Btn>
                  <span style={{ fontSize: 11, color: T.textDim, marginLeft: 8 }}>{c.commissionPct}% fee via app</span>
                </div>
              )}
            </div>
          );
        })}
      </Card>

      {/* Entertainers */}
      <Card>
        <SectionLabel>🎪 Entertainment (pick any)</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {ENTERTAINERS.sort((a, b) => b.sponsored - a.sponsored).map(e => {
            const sel = selectedEntertainers.includes(e.id);
            return (
              <div key={e.id}>
                {e.sponsored && <Pill color={T.gold} style={{ fontSize: 9, marginBottom: 4, display: "inline-block" }}>⭐ Featured</Pill>}
                <div onClick={() => setSelectedEntertainers(p => sel ? p.filter(x => x !== e.id) : [...p, e.id])} style={{
                  padding: "12px 10px", borderRadius: 14, textAlign: "center",
                  background: sel ? T.lilacSoft : e.sponsored ? T.gold + "08" : T.bg,
                  border: `1.5px solid ${sel ? T.lilac : e.sponsored ? T.gold + "33" : T.border}`,
                  cursor: "pointer", transition: "all .2s",
                }}>
                  <div style={{ fontSize: 26, marginBottom: 4 }}>{e.emoji}</div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{e.type}</div>
                  <div style={{ fontSize: 10, color: T.textDim }}>Age {e.age}</div>
                  <div style={{ fontSize: 11, color: T.textMid, marginTop: 2 }}>from {e.priceFrom}</div>
                  <Stars rating={e.rating} />
                  {sel && e.commissionPct > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <button onClick={(ev) => { ev.stopPropagation(); setBookingModal({ item: e, type: "entertainer" }); }}
                        style={{ background: T.lilac, color: "#fff", border: "none", borderRadius: 99, padding: "4px 12px", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>
                        Book · {e.commissionPct}% fee
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => setPlanStep(2)} outline color={T.textDim} style={{ flex: 1 }}>← Back</Btn>
        <Btn onClick={() => setPlanStep(4)} color={selectedTheme?.accent || T.accent} style={{ flex: 2 }}>See Party Plan →</Btn>
      </div>
    </div>
  );

  /* ── Step 4: Summary ───────────────────────────── */
  return (
    <div className="fu">
      <div style={{ background: `linear-gradient(135deg, ${selectedTheme?.color || T.accent}44, ${selectedTheme?.accent || T.lilac}33)`, borderRadius: 24, padding: "24px 20px", textAlign: "center", marginBottom: 16, border: `1px solid ${selectedTheme?.accent || T.accent}44` }}>
        <div style={{ fontSize: 52, marginBottom: 8 }}>{selectedTheme?.emoji || "🎈"}</div>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>{childName}'s Party is Ready!</div>
        <div style={{ color: T.textMid, fontSize: 13 }}>
          {selectedTheme?.name} theme · {selectedVenue?.name} · {guestCount} guests · £{budget} budget
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
        {[
          { label: "Theme", val: selectedTheme?.name, emoji: selectedTheme?.emoji },
          { label: "Venue", val: selectedVenue?.name, emoji: selectedVenue?.emoji, sub: selectedVenue?.area },
          { label: "Caterer", val: CATERERS.find(c => c.id === selectedCaterer)?.name || "Not chosen", emoji: "🍽️" },
          { label: "Entertainment", val: selectedEntertainers.length > 0 ? `${selectedEntertainers.length} booked` : "None", emoji: "🎪" },
        ].map(s => (
          <Card key={s.label} style={{ textAlign: "center", padding: "16px 12px", marginBottom: 0 }}>
            <div style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, marginBottom: 6 }}>{s.label.toUpperCase()}</div>
            <div style={{ fontSize: 24, marginBottom: 4 }}>{s.emoji}</div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{s.val || "—"}</div>
            {s.sub && <div style={{ fontSize: 11, color: T.textDim }}>{s.sub}</div>}
          </Card>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => setPlanStep(0)} color={T.accent} style={{ flex: 1 }}>🎉 View Dashboard</Btn>
        <Btn onClick={() => setPlanStep(3)} outline color={T.textDim} style={{ flex: 1 }}>← Edit</Btn>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   INVITATIONS TAB
═══════════════════════════════════════════════════════════ */
function InvitationsTab({ guests, setGuests, tier, requirePro, inviteMsg, setInviteMsg, party }) {
  const [view, setView] = useState("list");
  const [draft, setDraft] = useState({ name: "", email: "" });
  const [editGuest, setEditGuest] = useState(null);
  const [rsvpF, setRsvpF] = useState({ status: "attending", plusKids: 0, message: "", dietaryNotes: "" });
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const attending = guests.filter(g => g.status === "attending");
  const pending = guests.filter(g => g.status === "pending");
  const declined = guests.filter(g => g.status === "declined");
  const kidCount = attending.reduce((a, g) => a + g.plusKids + 1, 0);
  const dietaryGuests = guests.filter(g => g.dietaryNotes);

  const addGuest = () => {
    if (!draft.name.trim()) return;
    if (tier === "free" && guests.length >= FREE_GUEST_LIMIT) { requirePro(`More than ${FREE_GUEST_LIMIT} guests`); return; }
    setGuests(p => [...p, { id: "gu" + Date.now(), ...draft, status: "pending", plusKids: 0, message: "", dietaryNotes: "" }]);
    setDraft({ name: "", email: "" });
  };

  const copyLink = () => { navigator.clipboard.writeText(`https://party.nl/${party.childName?.toLowerCase()}`).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const sendAll = () => { setSending(true); setTimeout(() => { setSending(false); setSent(true); setTimeout(() => setSent(false), 3000); }, 1500); };
  const openEdit = (g) => { setEditGuest(g); setRsvpF({ status: g.status === "pending" ? "attending" : g.status, plusKids: g.plusKids, message: g.message || "", dietaryNotes: g.dietaryNotes || "" }); setView("edit"); };
  const saveEdit = () => { setGuests(p => p.map(g => g.id === editGuest.id ? { ...g, ...rsvpF } : g)); setView("list"); };

  if (view === "preview") return <InvitePreview party={party} message={inviteMsg} onBack={() => setView("compose")} />;

  if (view === "compose") return (
    <div className="fu">
      <Btn onClick={() => setView("list")} outline color={T.textDim} size="sm" style={{ marginBottom: 16 }}>← Back</Btn>
      <Card>
        <SectionLabel>✉️ Invitation Message</SectionLabel>
        <textarea value={inviteMsg} onChange={e => setInviteMsg(e.target.value)} rows={11} style={{ width: "100%", resize: "vertical", lineHeight: 1.7, marginBottom: 14 }} />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Btn onClick={() => setView("preview")} color={T.lilac}>👁 Preview Card</Btn>
          <Btn onClick={sendAll} color={T.sage} disabled={sending || sent}>{sending ? "Sending…" : sent ? "✓ Sent!" : `📤 Send to ${guests.length}`}</Btn>
          <Btn onClick={copyLink} outline color={T.accent}>{copied ? "✓ Copied!" : "🔗 Copy link"}</Btn>
        </div>
        {sent && <div style={{ marginTop: 12, background: T.sageSoft, borderRadius: 12, padding: "10px 14px", fontSize: 13, color: T.sage }}>✅ Sent to {guests.filter(g => g.email).length} email addresses. Guests without email can use the RSVP link.</div>}
      </Card>
    </div>
  );

  if (view === "edit") return (
    <div className="fu">
      <Btn onClick={() => setView("list")} outline color={T.textDim} size="sm" style={{ marginBottom: 16 }}>← Back</Btn>
      <Card>
        <SectionLabel>Edit RSVP · {editGuest?.name}</SectionLabel>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 8 }}>RESPONSE</label>
          <div style={{ display: "flex", gap: 8 }}>
            {["attending", "pending", "declined"].map(s => (
              <button key={s} onClick={() => setRsvpF(f => ({ ...f, status: s }))} style={{
                flex: 1, borderRadius: 12, padding: "9px 4px", border: `2px solid ${rsvpF.status === s ? T.accent : T.border}`,
                background: rsvpF.status === s ? T.accentSoft : T.bg, color: rsvpF.status === s ? T.accent : T.textMid,
                fontWeight: rsvpF.status === s ? 600 : 400, fontSize: 12, cursor: "pointer",
              }}>{s === "attending" ? "✅ Coming" : s === "pending" ? "⏳ Maybe" : "❌ Can't make it"}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 6 }}>CHILDREN BRINGING</label>
            <input type="number" min={0} max={10} value={rsvpF.plusKids} onChange={e => setRsvpF(f => ({ ...f, plusKids: +e.target.value }))} style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 6 }}>DIETARY / ALLERGY</label>
            <input value={rsvpF.dietaryNotes} onChange={e => setRsvpF(f => ({ ...f, dietaryNotes: e.target.value }))} placeholder="e.g. nut allergy" style={{ width: "100%" }} />
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 6 }}>MESSAGE</label>
          <textarea value={rsvpF.message} onChange={e => setRsvpF(f => ({ ...f, message: e.target.value }))} rows={3} placeholder="Any notes…" style={{ width: "100%", resize: "none" }} />
        </div>
        <Btn onClick={saveEdit} color={T.accent}>Save RSVP</Btn>
      </Card>
    </div>
  );

  return (
    <div className="fu">
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 16 }}>
        {[
          { label: "Attending", count: attending.length, color: T.sage },
          { label: "Pending", count: pending.length, color: T.pro },
          { label: "Declined", count: declined.length, color: T.red },
          { label: "Kids total", count: kidCount, color: T.lilac },
        ].map(s => (
          <Card key={s.label} style={{ textAlign: "center", padding: "12px 8px", marginBottom: 0, borderTop: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.count}</div>
            <div style={{ fontSize: 10, color: T.textDim, letterSpacing: 1 }}>{s.label.toUpperCase()}</div>
          </Card>
        ))}
      </div>

      {tier === "free" && (
        <div style={{ background: T.proSoft, border: `1px solid ${T.pro}44`, borderRadius: 14, padding: "10px 14px", marginBottom: 14, fontSize: 12, color: T.pro }}>
          ⚠️ Free plan: {guests.length}/{FREE_GUEST_LIMIT} guests used. <strong style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => requirePro("Unlimited guests")}>Upgrade to Pro</strong> for unlimited guests.
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <Btn onClick={() => setView("compose")} color={T.accent}>✉️ Compose & Send</Btn>
        <Btn onClick={copyLink} outline color={T.accent}>{copied ? "✓ Copied!" : "🔗 RSVP Link"}</Btn>
      </div>

      {/* Dietary summary */}
      {dietaryGuests.length > 0 && (
        <Card style={{ background: T.accentSoft, border: `1px solid ${T.accent}33` }}>
          <SectionLabel>⚠️ Dietary Requirements</SectionLabel>
          {dietaryGuests.map(g => (
            <div key={g.id} style={{ display: "flex", gap: 10, fontSize: 13, marginBottom: 6 }}>
              <span style={{ fontWeight: 600 }}>{g.name.split(" ")[0]}:</span>
              <span style={{ color: T.textMid }}>{g.dietaryNotes}</span>
            </div>
          ))}
        </Card>
      )}

      {/* Add guest */}
      <Card>
        <SectionLabel>Add Guest</SectionLabel>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input placeholder="Name *" value={draft.name} onChange={e => setDraft(d => ({ ...d, name: e.target.value }))} onKeyDown={e => e.key === "Enter" && addGuest()} style={{ flex: 2, minWidth: 130 }} />
          <input placeholder="Email (optional)" value={draft.email} onChange={e => setDraft(d => ({ ...d, email: e.target.value }))} style={{ flex: 3, minWidth: 160 }} />
          <Btn onClick={addGuest} color={T.accent} disabled={!draft.name.trim()}>Add</Btn>
        </div>
      </Card>

      {/* Guest list */}
      <Card>
        <SectionLabel>Guest List · {guests.length} invited</SectionLabel>
        {guests.map(g => (
          <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${T.border}` }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: g.status === "attending" ? T.sage : g.status === "declined" ? T.red : T.border, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#fff", fontWeight: 700, flexShrink: 0 }}>{g.name[0]}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{g.name}</div>
              {g.email && <div style={{ fontSize: 11, color: T.textDim }}>{g.email}</div>}
              {g.dietaryNotes && <div style={{ fontSize: 11, color: T.accent }}>⚠️ {g.dietaryNotes}</div>}
              {g.message && <div style={{ fontSize: 11, color: T.textMid, fontStyle: "italic" }}>"{g.message}"</div>}
              {g.status === "attending" && g.plusKids > 0 && <div style={{ fontSize: 11, color: T.sage }}>+{g.plusKids} child{g.plusKids > 1 ? "ren" : ""}</div>}
            </div>
            <Pill color={g.status === "attending" ? T.sage : g.status === "declined" ? T.red : T.pro}>{g.status}</Pill>
            <button onClick={() => openEdit(g)} style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: "4px 10px", fontSize: 12, color: T.textMid, cursor: "pointer", flexShrink: 0 }}>Edit</button>
            <button onClick={() => setGuests(p => p.filter(x => x.id !== g.id))} style={{ background: "none", border: "none", color: T.textDim, fontSize: 18, cursor: "pointer", flexShrink: 0 }}>×</button>
          </div>
        ))}
      </Card>
    </div>
  );
}

/* Invite Preview */
function InvitePreview({ party, message, onBack }) {
  const accent = party.selectedTheme?.accent || T.accent;
  return (
    <div className="fu">
      <Btn onClick={onBack} outline color={T.textDim} size="sm" style={{ marginBottom: 16 }}>← Edit</Btn>
      <div style={{ maxWidth: 400, margin: "0 auto" }}>
        <div style={{ background: `linear-gradient(145deg, ${party.selectedTheme?.color || "#6366F1"}55, ${accent}33)`, borderRadius: 28, padding: "30px 26px", textAlign: "center", border: `2px solid ${accent}44`, boxShadow: `0 20px 60px ${accent}33`, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 8, left: 8, fontSize: 40, opacity: 0.15 }}>🎈</div>
          <div style={{ position: "absolute", top: 8, right: 8, fontSize: 40, opacity: 0.15 }}>🎊</div>
          <div style={{ position: "absolute", bottom: 8, left: 8, fontSize: 34, opacity: 0.1 }}>⭐</div>
          <div style={{ position: "absolute", bottom: 8, right: 8, fontSize: 34, opacity: 0.1 }}>🌸</div>
          <div style={{ fontSize: 52, marginBottom: 10 }}>{party.selectedTheme?.emoji || "🎈"}</div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, marginBottom: 4, color: T.text }}>You're Invited!</div>
          <div style={{ fontSize: 15, color: T.textMid, marginBottom: 20, fontStyle: "italic" }}>to {party.childName}'s {party.childAge}{["st","nd","rd"][party.childAge-1]||"th"} Birthday</div>
          <div style={{ background: "rgba(255,255,255,0.08)", backdropFilter: "blur(10px)", borderRadius: 16, padding: "14px 18px", marginBottom: 18, textAlign: "left" }}>
            {[
              { icon: "📅", text: party.partyDate ? new Date(party.partyDate + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Date TBC" },
              { icon: "🕙", text: party.partyTime || "Time TBC" },
              { icon: "📍", text: party.selectedVenue ? `${party.selectedVenue.name}, ${party.selectedVenue.area}` : "Venue TBC" },
            ].map((d, i) => (
              <div key={i} style={{ display: "flex", gap: 10, fontSize: 13, color: T.textMid, marginBottom: i < 2 ? 8 : 0 }}>
                <span>{d.icon}</span><span>{d.text}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 14 }}>
            <div style={{ background: T.sage, color: "#fff", borderRadius: 99, padding: "10px 20px", fontSize: 13, fontWeight: 600 }}>✅ Yes, we're coming!</div>
            <div style={{ background: "rgba(255,255,255,0.1)", color: T.textMid, borderRadius: 99, padding: "10px 20px", fontSize: 13, border: `1px solid ${T.border}` }}>❌ Can't make it</div>
          </div>
          <div style={{ fontSize: 11, color: T.textDim }}>🎁 View gift list · 📸 Share photos after the party</div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   GIFTS TAB
═══════════════════════════════════════════════════════════ */
function GiftsTab({ gifts, setGifts, tier, requirePro, giftRaised, giftTotal }) {
  const [adding, setAdding] = useState(false);
  const [contributing, setContributing] = useState(null);
  const [newGift, setNewGift] = useState({ name: "", price: "", link: "", emoji: "🎁", retailerId: "" });
  const [contrib, setContrib] = useState({ name: "", amount: "" });
  const [thanked, setThanked] = useState(false);

  const GIFT_EMOJIS = ["🎁","🧸","🎮","🛴","🚲","📚","🎨","🏀","🧩","🌈","⭐","🦄","🔬","🍰","🖌️"];

  const addGift = () => {
    if (!newGift.name || !newGift.price) return;
    const price = parseFloat(newGift.price);
    setGifts(p => [...p, { id: "g" + Date.now(), name: newGift.name, price, target: price, link: newGift.link, emoji: newGift.emoji, contributors: [], retailerId: newGift.retailerId }]);
    setNewGift({ name: "", price: "", link: "", emoji: "🎁", retailerId: "" });
    setAdding(false);
  };

  const doContrib = () => {
    if (tier === "free") { requirePro("Group gift funding"); return; }
    const amount = parseFloat(contrib.amount);
    if (!contrib.name || !amount || amount <= 0) return;
    setGifts(p => p.map(g => g.id === contributing ? { ...g, contributors: [...g.contributors, { name: contrib.name, amount, date: new Date().toLocaleDateString("en-GB") }] } : g));
    setContrib({ name: "", amount: "" });
    setThanked(true);
    setTimeout(() => { setThanked(false); setContributing(null); }, 2200);
  };

  return (
    <div className="fu">
      {/* Summary */}
      <Card glow={T.lilac} style={{ background: `linear-gradient(135deg, ${T.card}, ${T.lilacSoft})`, border: `1px solid ${T.lilac}44` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            <SectionLabel>🎁 Gift Registry</SectionLabel>
            <div style={{ fontSize: 26, fontWeight: 700 }}>£{Math.round(giftRaised)} <span style={{ fontSize: 15, color: T.textMid, fontWeight: 400 }}>of £{Math.round(giftTotal)}</span></div>
            <div style={{ fontSize: 13, color: T.textMid, marginTop: 4 }}>{gifts.filter(g => g.contributors.reduce((a, c) => a + c.amount, 0) >= g.target).length} of {gifts.length} fully funded</div>
          </div>
          <Ring pct={giftTotal ? (giftRaised / giftTotal) * 100 : 0} color={T.lilac} />
        </div>
        <div style={{ background: T.bg, borderRadius: 99, height: 6 }}>
          <div style={{ width: `${giftTotal ? Math.min(100, (giftRaised / giftTotal) * 100) : 0}%`, background: T.lilac, height: 6, borderRadius: 99, transition: "width .8s" }} />
        </div>
        {tier === "free" && (
          <div style={{ marginTop: 12, fontSize: 12, color: T.pro }}>✨ <strong>Pro</strong>: Enable group funding so guests can chip in towards gifts</div>
        )}
      </Card>

      {/* Sponsored retailers */}
      <Card style={{ background: T.gold + "08", border: `1px solid ${T.gold}33` }}>
        <SectionLabel>⭐ Featured Gift Retailers</SectionLabel>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {GIFT_RETAILERS.filter(r => r.sponsored).map(r => (
            <div key={r.id} style={{ background: T.card, border: `1px solid ${T.gold}44`, borderRadius: 12, padding: "8px 14px", display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 20 }}>{r.emoji}</span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{r.name}</div>
                <div style={{ fontSize: 10, color: T.textDim }}>{r.category}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10, color: T.textDim, marginTop: 8 }}>Purchases via these links earn a {GIFT_RETAILERS[0].commissionPct}% platform commission</div>
      </Card>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 13, color: T.textMid }}>{gifts.length} gifts on the list</div>
        <Btn onClick={() => setAdding(a => !a)} color={adding ? T.textDim : T.accent} size="sm">{adding ? "Cancel" : "+ Add Gift"}</Btn>
      </div>

      {adding && (
        <Card style={{ border: `2px solid ${T.accent}55` }}>
          <SectionLabel>New Gift</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 4 }}>GIFT NAME *</label>
              <input value={newGift.name} onChange={e => setNewGift(g => ({ ...g, name: e.target.value }))} placeholder="e.g. LEGO City Set" style={{ width: "100%" }} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 4 }}>PRICE (£) *</label>
              <input type="number" value={newGift.price} onChange={e => setNewGift(g => ({ ...g, price: e.target.value }))} placeholder="0.00" style={{ width: "100%" }} />
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 4 }}>PRODUCT LINK (optional)</label>
            <input value={newGift.link} onChange={e => setNewGift(g => ({ ...g, link: e.target.value }))} placeholder="https://…" style={{ width: "100%" }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 4 }}>RETAILER (optional)</label>
            <select value={newGift.retailerId} onChange={e => setNewGift(g => ({ ...g, retailerId: e.target.value }))} style={{ width: "100%" }}>
              <option value="">-- Select retailer --</option>
              {GIFT_RETAILERS.map(r => <option key={r.id} value={r.id}>{r.emoji} {r.name}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, color: T.textDim, letterSpacing: 2, display: "block", marginBottom: 8 }}>ICON</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {GIFT_EMOJIS.map(e => (
                <button key={e} onClick={() => setNewGift(g => ({ ...g, emoji: e }))} style={{ width: 36, height: 36, borderRadius: 10, border: `2px solid ${newGift.emoji === e ? T.accent : T.border}`, background: newGift.emoji === e ? T.accentSoft : T.bg, fontSize: 18, cursor: "pointer", transition: "all .2s" }}>{e}</button>
              ))}
            </div>
          </div>
          <Btn onClick={addGift} color={T.accent} disabled={!newGift.name || !newGift.price}>Add to List</Btn>
        </Card>
      )}

      {gifts.map(g => {
        const raised = g.contributors.reduce((a, c) => a + c.amount, 0);
        const pct = Math.min(100, giftTotal ? (raised / g.target) * 100 : 0);
        const funded = raised >= g.target;
        const remaining = Math.max(0, g.target - raised);
        const isContrib = contributing === g.id;
        const retailer = GIFT_RETAILERS.find(r => r.id === g.retailerId);

        return (
          <Card key={g.id} style={{ border: funded ? `2px solid ${T.sage}` : `1px solid ${T.border}`, position: "relative" }}>
            {funded && <div style={{ position: "absolute", top: 14, right: 14 }}><Pill color={T.sage}>✓ FUNDED</Pill></div>}
            {retailer?.sponsored && <div style={{ position: "absolute", top: funded ? 40 : 14, right: 14 }}><Pill color={T.gold} style={{ fontSize: 9 }}>⭐ Partner</Pill></div>}
            <div style={{ display: "flex", gap: 14 }}>
              <div style={{ fontSize: 36, minWidth: 44, textAlign: "center" }}>{g.emoji}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4, paddingRight: funded ? 80 : 0 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{g.name}</div>
                    {g.link && <a href={g.link} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: T.biz, textDecoration: "none" }}>🔗 View product →</a>}
                    {retailer && <div style={{ fontSize: 10, color: T.textDim }}>{retailer.emoji} {retailer.name}</div>}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: T.accent, flexShrink: 0, marginLeft: 8 }}>£{g.target.toFixed(0)}</div>
                </div>
                <div style={{ background: T.bg, borderRadius: 99, height: 7, margin: "8px 0 4px" }}>
                  <div style={{ width: `${pct}%`, background: funded ? T.sage : T.lilac, height: 7, borderRadius: 99, transition: "width .8s" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: T.textMid, marginBottom: 8 }}>
                  <span>£{raised.toFixed(0)} raised · {g.contributors.length} contributor{g.contributors.length !== 1 ? "s" : ""}</span>
                  {!funded && <span style={{ color: T.accent, fontWeight: 600 }}>£{remaining.toFixed(0)} to go</span>}
                </div>
                {g.contributors.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                    {g.contributors.map((c, i) => (
                      <div key={i} style={{ background: T.lilacSoft, border: `1px solid ${T.lilac}44`, borderRadius: 99, padding: "3px 12px", fontSize: 12, color: T.lilac }}>{c.name} · £{c.amount.toFixed(0)}</div>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {!funded && (
                    <Btn onClick={() => { if (tier === "free") { requirePro("Group gift funding"); return; } setContributing(isContrib ? null : g.id); setContrib({ name: "", amount: "" }); setThanked(false); }} color={T.lilac} size="sm">
                      {tier === "free" ? "🔒 Contribute (Pro)" : "🎁 Contribute"}
                    </Btn>
                  )}
                  <Btn onClick={() => setGifts(p => p.filter(x => x.id !== g.id))} outline color={T.textDim} size="sm">Remove</Btn>
                </div>

                {isContrib && (
                  <div style={{ marginTop: 14, background: T.lilacSoft, borderRadius: 16, padding: 16, border: `1px solid ${T.lilac}44` }}>
                    {thanked ? (
                      <div style={{ textAlign: "center", color: T.sage, fontWeight: 700, fontSize: 15, padding: "10px 0" }}>🎉 Thank you for contributing!</div>
                    ) : (
                      <>
                        <div style={{ fontSize: 13, color: T.lilac, fontWeight: 700, marginBottom: 10 }}>
                          Chip in for {g.name} {remaining > 0 && <span style={{ fontWeight: 400, color: T.textMid }}>· £{remaining.toFixed(0)} still needed</span>}
                        </div>
                        <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                          <input value={contrib.name} onChange={e => setContrib(c => ({ ...c, name: e.target.value }))} placeholder="Your name" style={{ flex: 2, minWidth: 110 }} />
                          <input type="number" value={contrib.amount} onChange={e => setContrib(c => ({ ...c, amount: e.target.value }))} placeholder="£ Amount" style={{ flex: 1, minWidth: 80 }} />
                        </div>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                          {[10, 15, 20, 25, Math.ceil(remaining)].filter((v, i, a) => v > 0 && a.indexOf(v) === i).slice(0, 5).map(amt => (
                            <button key={amt} onClick={() => setContrib(c => ({ ...c, amount: String(amt) }))}
                              style={{ background: parseFloat(contrib.amount) === amt ? T.lilac : T.card, color: parseFloat(contrib.amount) === amt ? "#fff" : T.lilac, border: `1.5px solid ${T.lilac}`, borderRadius: 99, padding: "5px 14px", fontSize: 12, cursor: "pointer", transition: "all .2s" }}>
                              £{amt}
                            </button>
                          ))}
                        </div>
                        <div style={{ fontSize: 11, color: T.textDim, marginBottom: 10 }}>Any amount welcome — multiple friends can split the cost of one gift.</div>
                        <div style={{ display: "flex", gap: 8 }}>
                          <Btn onClick={doContrib} color={T.lilac} disabled={!contrib.name || !contrib.amount}>Confirm</Btn>
                          <Btn onClick={() => setContributing(null)} outline color={T.textDim} size="sm">Cancel</Btn>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   PHOTOS TAB
═══════════════════════════════════════════════════════════ */
function PhotosTab({ photos, setPhotos, tier, requirePro }) {
  const [lightbox, setLightbox] = useState(null);
  const [uploaderName, setUploaderName] = useState("");
  const [caption, setCaption] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleFiles = (files) => {
    if (tier === "free") { requirePro("Photo gallery"); return; }
    const readers = Array.from(files).map(file => new Promise(res => {
      const r = new FileReader();
      r.onload = e => res({ src: e.target.result, name: uploaderName || "Guest", caption, date: new Date().toLocaleDateString("en-GB"), id: Date.now() + Math.random() });
      r.readAsDataURL(file);
    }));
    Promise.all(readers).then(newP => { setPhotos(p => [...p, ...newP]); setCaption(""); });
  };

  return (
    <div className="fu">
      {tier === "free" ? (
        <Card style={{ textAlign: "center", padding: "32px 24px", border: `2px solid ${T.pro}44` }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📸</div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Photo Gallery</div>
          <div style={{ color: T.textMid, marginBottom: 20, lineHeight: 1.6 }}>Upload and share party photos with all your guests. Guests can add their own memories too.</div>
          <div style={{ background: T.bg, borderRadius: 14, padding: 16, marginBottom: 20 }}>
            {["Upload unlimited party photos", "Guests can add their own shots", "Masonry gallery with captions", "Download full photo album (PDF)"].map(f => (
              <div key={f} style={{ fontSize: 13, color: T.textMid, marginBottom: 8, textAlign: "left" }}>✓ {f}</div>
            ))}
          </div>
          <Btn onClick={() => requirePro("Photo gallery")} color={T.pro} size="lg">✨ Unlock with Pro · £4.99/mo</Btn>
        </Card>
      ) : (
        <>
          <Card style={{ border: `2px dashed ${dragging ? T.accent : T.border}`, background: dragging ? T.accentSoft : T.card, transition: "all .2s" }}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}>
            <div style={{ textAlign: "center", padding: "10px 0 14px" }}>
              <div style={{ fontSize: 42, marginBottom: 10 }}>📸</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Share party memories</div>
              <div style={{ fontSize: 13, color: T.textMid, marginBottom: 16 }}>Drag & drop or click · Guests can add photos via the invitation link</div>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 14 }}>
                <input value={uploaderName} onChange={e => setUploaderName(e.target.value)} placeholder="Your name (optional)" style={{ width: 170 }} />
                <input value={caption} onChange={e => setCaption(e.target.value)} placeholder="Caption (optional)" style={{ width: 200 }} />
              </div>
              <input ref={inputRef} type="file" accept="image/*" multiple onChange={e => handleFiles(e.target.files)} style={{ display: "none" }} />
              <Btn onClick={() => inputRef.current?.click()} color={T.accent}>📤 Upload Photos</Btn>
            </div>
          </Card>

          {photos.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: T.textDim }}>
              <div style={{ fontSize: 56, marginBottom: 12, opacity: 0.4 }}>🌅</div>
              <div style={{ fontSize: 17, color: T.textMid, fontStyle: "italic" }}>No photos yet</div>
              <div style={{ fontSize: 13, color: T.textDim, marginTop: 6 }}>Photos from the party will appear here</div>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 13, color: T.textMid, fontWeight: 600 }}>{photos.length} photo{photos.length !== 1 ? "s" : ""} shared</div>
                <Btn onClick={() => setPhotos([])} outline color={T.textDim} size="sm">Clear all</Btn>
              </div>
              <div style={{ columns: 2, gap: 12 }}>
                {photos.map((p, i) => (
                  <div key={p.id || i} onClick={() => setLightbox(i)} style={{ marginBottom: 12, borderRadius: 16, overflow: "hidden", cursor: "zoom-in", breakInside: "avoid", position: "relative", boxShadow: `0 4px 20px rgba(0,0,0,.4)`, transition: "transform .2s" }}
                    onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"}
                    onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
                    <img src={p.src} alt={p.caption || ""} style={{ width: "100%", display: "block" }} />
                    {(p.caption || p.name) && (
                      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,.8))", padding: "24px 12px 10px" }}>
                        {p.caption && <div style={{ color: "#fff", fontSize: 12, fontStyle: "italic" }}>{p.caption}</div>}
                        {p.name && <div style={{ color: "rgba(255,255,255,.55)", fontSize: 11 }}>by {p.name} · {p.date}</div>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {lightbox !== null && photos[lightbox] && (
            <div onClick={() => setLightbox(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.95)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
              <div onClick={e => e.stopPropagation()} style={{ maxWidth: 680, width: "100%", position: "relative" }}>
                <img src={photos[lightbox].src} alt="" style={{ width: "100%", borderRadius: 16, display: "block", maxHeight: "78vh", objectFit: "contain" }} />
                {photos[lightbox].caption && <div style={{ color: "#fff", textAlign: "center", marginTop: 10, fontSize: 15, fontStyle: "italic" }}>{photos[lightbox].caption}</div>}
                {photos[lightbox].name && <div style={{ color: "rgba(255,255,255,.5)", textAlign: "center", fontSize: 12, marginTop: 4 }}>by {photos[lightbox].name} · {photos[lightbox].date}</div>}
                <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
                  {lightbox > 0 && <button onClick={() => setLightbox(l => l - 1)} style={{ background: "rgba(255,255,255,.15)", border: "none", color: "#fff", borderRadius: 99, padding: "8px 20px", cursor: "pointer", fontSize: 15 }}>← Prev</button>}
                  <button onClick={() => { setPhotos(p => p.filter((_, i) => i !== lightbox)); setLightbox(null); }} style={{ background: "rgba(224,80,80,.35)", border: "none", color: "#fff", borderRadius: 99, padding: "8px 20px", cursor: "pointer", fontSize: 13 }}>🗑 Delete</button>
                  {lightbox < photos.length - 1 && <button onClick={() => setLightbox(l => l + 1)} style={{ background: "rgba(255,255,255,.15)", border: "none", color: "#fff", borderRadius: 99, padding: "8px 20px", cursor: "pointer", fontSize: 15 }}>Next →</button>}
                </div>
                <button onClick={() => setLightbox(null)} style={{ position: "absolute", top: -14, right: -14, background: "rgba(255,255,255,.15)", border: "none", color: "#fff", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   ACCOUNT TAB
═══════════════════════════════════════════════════════════ */
function AccountTab({ tier, setTier }) {
  const TIERS = [
    {
      id: "free", name: "Free", price: "£0", color: T.textDim, emoji: "🎈",
      features: ["Planning wizard & party guide", "Up to 10 guests", "Basic invitations", "Venue, caterer & entertainer listings", "Sponsored ads shown", "10% booking commission on bookings"],
      locked: ["Group gift funding", "Photo gallery", "Unlimited guests", "Custom invite designs", "Ad-free experience"],
    },
    {
      id: "pro", name: "Pro", price: "£4.99/mo", color: T.pro, emoji: "✨",
      features: ["Everything in Free", "Unlimited guests", "Group gift funding", "Full photo gallery + album download", "Custom invite designs", "Ad-free experience", "Priority support"],
      locked: [],
    },
    {
      id: "business", name: "Business", price: "£29/mo", color: T.biz, emoji: "🏢",
      features: ["Everything in Pro", "⭐ Sponsored listing on venue/caterer/entertainer pages", "Priority placement in search results", "Booking analytics dashboard", "Partner badge on your listing", "Direct enquiry notifications"],
      locked: [],
      note: "For venues, caterers & entertainers wanting to reach North London parents",
    },
  ];

  return (
    <div className="fu">
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Plans & Pricing</div>
      <div style={{ color: T.textMid, marginBottom: 20, fontSize: 13 }}>Choose the plan that's right for you</div>

      {TIERS.map(t => {
        const isCurrent = tier === t.id;
        return (
          <Card key={t.id} glow={isCurrent ? t.color : null} style={{
            border: `2px solid ${isCurrent ? t.color : T.border}`,
            background: isCurrent ? t.color + "11" : T.card,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 22 }}>{t.emoji}</span>
                  <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: t.color }}>{t.name}</span>
                  {isCurrent && <Pill color={t.color}>Current plan</Pill>}
                </div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{t.price}</div>
                {t.note && <div style={{ fontSize: 11, color: T.textDim, marginTop: 4, maxWidth: 280 }}>{t.note}</div>}
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              {t.features.map(f => <div key={f} style={{ fontSize: 13, color: T.textMid, marginBottom: 7 }}>✓ {f}</div>)}
              {t.locked.map(f => <div key={f} style={{ fontSize: 13, color: T.textDim, marginBottom: 7 }}>🔒 {f}</div>)}
            </div>
            {!isCurrent && (
              <Btn onClick={() => setTier(t.id)} color={t.color} style={{ width: "100%" }}>
                {tier === "free" ? `Upgrade to ${t.name}` : t.id === "free" ? "Downgrade to Free" : `Switch to ${t.name}`}
              </Btn>
            )}
            {isCurrent && (
              <div style={{ textAlign: "center", padding: "8px 0", fontSize: 13, color: t.color, fontWeight: 600 }}>✓ This is your current plan</div>
            )}
          </Card>
        );
      })}

      {/* Revenue transparency */}
      <Card style={{ background: T.bg, border: `1px solid ${T.border}` }}>
        <SectionLabel>💰 How We Make Money (Transparently)</SectionLabel>
        {[
          { label: "Sponsored listings", detail: "Partners pay £29/mo to appear as ⭐ Featured in search results. Always clearly labelled." },
          { label: "Booking commissions", detail: "We take 10–15% when you book a venue, caterer or entertainer through the app. Shown upfront before you book." },
          { label: "Gift retailer commissions", detail: "Partner retailers pay 5–8% on purchases routed through gift links. No price difference to you." },
          { label: "Pro subscriptions", detail: "£4.99/month for an ad-free experience with unlimited features." },
          { label: "In-app advertising (Free tier)", detail: "Relevant ads from local North London businesses shown to free users only." },
        ].map(item => (
          <div key={item.label} style={{ display: "flex", gap: 12, marginBottom: 12 }}>
            <span style={{ color: T.accent, flexShrink: 0, marginTop: 2 }}>→</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</div>
              <div style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>{item.detail}</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

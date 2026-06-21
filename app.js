/* ─────────────────────────────────────────────────────────────────
   SFO → Miami trip planner.
   Data below was pulled via live Stagehand/browse research (Google
   Flights + Google Hotels + activity sources) for Wed Jul 15 → Mon
   Jul 20, 2026. Prices move daily; these are the snapshots we found.
   All state (crew size, picks, food slider, packing) persists locally.
   ───────────────────────────────────────────────────────────────── */

const NIGHTS = 5; // Wed 7/15 → Mon 7/20

// Round-trip per person, SFO ↔ MIA, our dates.
const FLIGHTS = [
  { id: "frontier", name: "Frontier", price: 250, meta: "1 stop (LAS) · ~11h · cheapest", tag: "cheapest" },
  { id: "aa-nonstop", name: "American", price: 373, meta: "Nonstop · 5h 41m · 11:24a → 8:05p", tag: "best nonstop", best: true },
  { id: "united", name: "United", price: 383, meta: "1 stop (ORD) · 9h 46m · red-eye out" },
  { id: "aa-phx", name: "American", price: 412, meta: "1 stop (PHX) · 7h 27m" },
];

// Per-night, South Beach. Cost is split across the crew.
const STAYS = [
  { id: "riviera", name: "Riviera Hotel South Beach", price: 109, meta: "Budget pick · Art Deco · 2 blocks to sand", tag: "value", best: true },
  { id: "casa", name: "Casa Boutique Hotel", price: 112, meta: "3-star · quiet end of South Beach" },
  { id: "moxy", name: "Moxy Miami South Beach", price: 130, meta: "Rooftop bar · lively, social" },
  { id: "dream", name: "Dream South Beach (Hyatt)", price: 170, meta: "Pool scene · steps off Ocean Dr" },
  { id: "hyatt", name: "Hyatt Centric South Beach", price: 201, meta: "4-star · splurge · on Collins" },
];

// Per-person costs. Free things stay in the plan but add $0.
const ACTIVITIES = [
  { id: "lummus", name: "South Beach / Lummus Park", note: "beach + pool days", cost: 0, on: true },
  { id: "southpointe", name: "South Pointe Park", note: "sunset + skyline", cost: 0, on: true },
  { id: "wynwood", name: "Wynwood Walls", note: "street-art museum", cost: 12, on: true },
  { id: "vizcaya", name: "Vizcaya Museum & Gardens", note: "villa + gardens", cost: 25, on: true },
  { id: "havana", name: "Little Havana / Calle Ocho", note: "cafecito + cigars", cost: 0, on: true },
  { id: "ballchain", name: "Ball & Chain (Little Havana)", note: "live salsa bar", cost: 15, on: true },
  { id: "soundscape", name: "SoundScape Park Wallcast", note: "free outdoor film", cost: 0, on: true },
  { id: "bayside", name: "Bayside Marketplace", note: "waterfront + boats", cost: 0, on: false },
  { id: "bass", name: "Bass Museum of Art", note: "contemporary art", cost: 15, on: false },
  { id: "oceandrive", name: "Ocean Drive nightlife", note: "bars + clubs crawl", cost: 40, on: true },
];

const ITINERARY = [
  {
    n: "Day 1", date: "Wed Jul 15 · Arrive", title: "Land, drop bags, golden hour",
    items: [
      ["🛬", "Land MIA, grab the rideshare to South Beach (~$35, split it)"],
      ["🏨", "Check in, change into shorts"],
      ["🌅", "Sunset walk to South Pointe Park, skyline + cruise ships"],
      ["🍽", "First-night dinner on Ocean Drive, easy + people-watching"],
    ],
  },
  {
    n: "Day 2", date: "Thu Jul 16 · Beach", title: "Full beach & pool reset",
    items: [
      ["🏖", "Lummus Park beach all morning, rent chairs + umbrella"],
      ["⛅", "Duck inside ~3pm when the afternoon storm rolls through"],
      ["🏊", "Hotel pool + nap"],
      ["🍸", "Ocean Drive bar crawl after dark"],
    ],
  },
  {
    n: "Day 3", date: "Fri Jul 17 · Wynwood", title: "Street art & craft beer",
    items: [
      ["🎨", "Wynwood Walls ($12) + free mural streets all around"],
      ["🍔", "Lunch at the Wynwood food hall"],
      ["🍺", "Brewery hop (Wynwood Brewing, J. Wakefield)"],
      ["🎶", "Stay in Wynwood for the night, best nightlife in the city"],
    ],
  },
  {
    n: "Day 4", date: "Sat Jul 18 · Culture", title: "Cuban Miami & a movie under the stars",
    items: [
      ["☕", "Little Havana, cafecito on Calle Ocho, cigar rollers"],
      ["💃", "Live salsa at Ball & Chain"],
      ["🏛", "Vizcaya Museum & Gardens ($25) in the afternoon"],
      ["🎬", "Free Wallcast film at SoundScape Park to close the night"],
    ],
  },
  {
    n: "Day 5", date: "Sun Jul 19 · Easy", title: "Last beach + farewell dinner",
    items: [
      ["🌊", "Lazy beach morning, last swim"],
      ["🛥", "Optional Bayside Marketplace + boat ride"],
      ["🦐", "Farewell seafood dinner, toast the trip"],
    ],
  },
  {
    n: "Day 6", date: "Mon Jul 20 · Depart", title: "Wheels up",
    items: [
      ["🥐", "Cuban breakfast, last cafecito"],
      ["🧳", "Pack + checkout"],
      ["🛫", "Rideshare to MIA, fly home"],
    ],
  },
];

const PACKING = [
  "Sunscreen (SPF 50)", "Swimsuit ×2", "Sunglasses", "Light rain poncho",
  "Sandals + sneakers", "Going-out outfit", "Refillable water bottle",
  "Portable charger", "Bug spray", "Cash for tips", "ID + cards", "Aspirin 😉",
];

/* ─── State (persisted) ─────────────────────────────────────────── */
const KEY = "miami26";
const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
const state = {
  crew: saved.crew ?? 2,
  flight: saved.flight ?? "aa-nonstop",
  stay: saved.stay ?? "riviera",
  food: saved.food ?? 70,
  acts: saved.acts ?? Object.fromEntries(ACTIVITIES.map((a) => [a.id, a.on])),
  packed: saved.packed ?? {},
};
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const money = (n) => "$" + Math.round(n).toLocaleString();

/* ─── Render: flights & stays ───────────────────────────────────── */
const flightList = document.getElementById("flightList");
const stayList = document.getElementById("stayList");

function renderCards(el, items, selKey, unit) {
  el.innerHTML = items
    .map(
      (it) => `
    <div class="card ${state[selKey] === it.id ? "is-on" : ""}" data-id="${it.id}">
      <span class="card__radio"></span>
      <div class="card__main">
        <b>${it.name}${it.tag ? `<span class="tag ${it.best ? "best" : ""}">${it.tag}</span>` : ""}</b>
        <div class="meta">${it.meta}</div>
      </div>
      <div class="card__price">${money(it.price)}<small>${unit}</small></div>
    </div>`
    )
    .join("");
  el.querySelectorAll(".card").forEach((c) =>
    c.addEventListener("click", () => {
      state[selKey] = c.dataset.id;
      renderCards(el, items, selKey, unit);
      compute();
      save();
    })
  );
}

/* ─── Render: activities ────────────────────────────────────────── */
const activityList = document.getElementById("activityList");
function renderActs() {
  activityList.innerHTML = ACTIVITIES.map(
    (a) => `
    <div class="act ${state.acts[a.id] ? "is-on" : ""}" data-id="${a.id}">
      <span class="act__box">${state.acts[a.id] ? "✓" : ""}</span>
      <span class="act__name">${a.name}<small>${a.note}</small></span>
      <span class="act__cost ${a.cost === 0 ? "free" : ""}">${a.cost === 0 ? "Free" : money(a.cost)}</span>
    </div>`
  ).join("");
  activityList.querySelectorAll(".act").forEach((el) =>
    el.addEventListener("click", () => {
      const id = el.dataset.id;
      state.acts[id] = !state.acts[id];
      renderActs();
      compute();
      save();
    })
  );
}

/* ─── Render: itinerary ─────────────────────────────────────────── */
document.getElementById("itinerary").innerHTML = ITINERARY.map(
  (d) => `
  <article class="day">
    <div class="day__top"><span class="day__num">${d.n}</span><span class="day__date">${d.date}</span></div>
    <h3>${d.title}</h3>
    <ul>${d.items.map(([ico, txt]) => `<li><span class="ico">${ico}</span><span>${txt}</span></li>`).join("")}</ul>
  </article>`
).join("");

/* ─── Render: packing ───────────────────────────────────────────── */
const packEl = document.getElementById("packList");
function renderPack() {
  packEl.innerHTML = PACKING.map(
    (item, i) => `
    <label class="${state.packed[i] ? "done" : ""}">
      <input type="checkbox" data-i="${i}" ${state.packed[i] ? "checked" : ""}/>
      <span>${item}</span>
    </label>`
  ).join("");
  packEl.querySelectorAll("input").forEach((cb) =>
    cb.addEventListener("change", () => {
      state.packed[cb.dataset.i] = cb.checked;
      renderPack();
      save();
    })
  );
}

/* ─── Budget math ───────────────────────────────────────────────── */
const elPer = document.getElementById("perPerson");
const elTrip = document.getElementById("tripTotal");
const elCrewN = document.getElementById("crewN");
const elFoodVal = document.getElementById("foodVal");
const elHeroStats = document.getElementById("heroStats");

function compute() {
  const flight = FLIGHTS.find((f) => f.id === state.flight) || FLIGHTS[0];
  const stay = STAYS.find((s) => s.id === state.stay) || STAYS[0];

  const perFlight = flight.price; // per person
  const perStay = (stay.price * NIGHTS) / state.crew; // room split across crew
  const perActs = ACTIVITIES.filter((a) => state.acts[a.id]).reduce((s, a) => s + a.cost, 0);
  const perFood = state.food * (NIGHTS + 1); // 6 days on the ground

  const perPerson = perFlight + perStay + perActs + perFood;
  const trip = perPerson * state.crew;

  elPer.textContent = money(perPerson);
  elTrip.textContent = money(trip);
  elCrewN.textContent = state.crew;
  elFoodVal.textContent = money(state.food);

  elHeroStats.innerHTML = `
    <div class="stat"><b>5</b><span>nights</span></div>
    <div class="stat"><b>${state.crew}</b><span>friends</span></div>
    <div class="stat"><b>${money(perPerson)}</b><span>each, all-in</span></div>
    <div class="stat"><b>${money(flight.price)}</b><span>flight RT</span></div>`;
}

/* ─── Controls ──────────────────────────────────────────────────── */
document.getElementById("crewMinus").addEventListener("click", () => {
  state.crew = Math.max(1, state.crew - 1);
  compute();
  save();
});
document.getElementById("crewPlus").addEventListener("click", () => {
  state.crew = Math.min(8, state.crew + 1);
  compute();
  save();
});
const foodInput = document.getElementById("food");
foodInput.value = state.food;
foodInput.addEventListener("input", () => {
  state.food = Number(foodInput.value);
  compute();
  save();
});

/* ─── Boot ──────────────────────────────────────────────────────── */
renderCards(flightList, FLIGHTS, "flight", "RT/person");
renderCards(stayList, STAYS, "stay", "/night");
renderActs();
renderPack();
compute();

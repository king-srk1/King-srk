
const DATA_URL = "./data.json";
const REFRESH_INTERVAL = 15 * 60 * 1000;

const $ = (id) => document.getElementById(id);

function formatNumber(value) {
  if (value === null || value === undefined) return "N/A";
  return Number(value).toLocaleString("en-IN");
}

function formatMoney(value) {
  if (value === null || value === undefined) return "N/A";
  return "₹" + Number(value).toLocaleString("en-IN");
}

function formatPercent(value) {
  if (value === null || value === undefined) return "N/A";
  return Number(value).toFixed(1) + "%";
}

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value;
}

function createCard(title, details) {
  const card = document.createElement("div");
  card.className = "card";

  const heading = document.createElement("h3");
  heading.textContent = title;
  card.appendChild(heading);

  details.forEach(detail => {
    const paragraph = document.createElement("p");
    paragraph.textContent = detail;
    card.appendChild(paragraph);
  });

  return card;
}

function renderPlatforms(platforms = []) {
  const container = $("platforms");
  if (!container) return;

  container.replaceChildren();

  platforms.forEach(platform => {
    const card = createCard(platform.name, [
      "Status: " + (
        platform.status === "connected"
          ? "Connected"
          : "Awaiting verified data"
      ),
      "Cities covered: " + formatNumber(platform.citiesCovered),
      "Tickets sold: " + formatNumber(platform.ticketsSold),
      "Shows: " + formatNumber(platform.shows),
      "Collection: " + formatMoney(platform.collection),
      "Occupancy: " + formatPercent(platform.occupancy)
    ]);

    container.appendChild(card);
  });
}

function renderCities(cities = []) {
  const container = $("cities");
  if (!container) return;

  container.replaceChildren();

  if (!cities.length) {
    container.textContent = "City data not available yet.";
    return;
  }

  cities.forEach(city => {
    const card = createCard(city.name, [
      "Tickets sold: " + formatNumber(city.ticketsSold),
      "Shows: " + formatNumber(city.shows)
    ]);

    container.appendChild(card);
  });
}

function renderTheatres(theatres = []) {
  const container = $("theatres");
  if (!container) return;

  container.replaceChildren();

  if (!theatres.length) {
    container.textContent =
      "Theatre-wise booking data will appear when connected.";
    return;
  }

  theatres.forEach(theatre => {
    const card = createCard(theatre.name, [
      "City: " + (theatre.city || "N/A"),
      "Shows: " + formatNumber(theatre.shows),
      "Tickets sold: " + formatNumber(theatre.ticketsSold),
      "Collection: " + formatMoney(theatre.collection)
    ]);

    container.appendChild(card);
  });
}

function renderDashboard(data) {
  const platforms = data.platforms || [];

  const tickets = platforms
    .map(p => p.ticketsSold)
    .filter(v => v !== null && v !== undefined);

  const collections = platforms
    .map(p => p.collection)
    .filter(v => v !== null && v !== undefined);

  const shows = platforms
    .map(p => p.shows)
    .filter(v => v !== null && v !== undefined);

  const occupancies = platforms
    .map(p => p.occupancy)
    .filter(v => v !== null && v !== undefined);

  setText(
    "tickets",
    tickets.length
      ? formatNumber(tickets.reduce((a, b) => a + Number(b), 0))
      : "N/A"
  );

  setText(
    "collection",
    collections.length
      ? formatMoney(collections.reduce((a, b) => a + Number(b), 0))
      : "N/A"
  );

  setText(
    "shows",
    shows.length
      ? formatNumber(shows.reduce((a, b) => a + Number(b), 0))
      : "N/A"
  );

  setText(
    "occupancy",
    occupancies.length
      ? formatPercent(
          occupancies.reduce((a, b) => a + Number(b), 0) /
          occupancies.length
        )
      : "N/A"
  );

  renderPlatforms(platforms);
  renderCities(data.cities || []);
  renderTheatres(data.theatres || []);

  setText(
    "data-status",
    data.lastUpdated
      ? "Last updated: " +
        new Date(data.lastUpdated).toLocaleString("en-IN")
      : "Waiting for verified platform data"
  );

  setText(
    "data-note",
    data.dataNotes ||
      "Only verified data is displayed. N/A means unavailable."
  );
}

async function loadDashboard() {
  try {
    const response = await fetch(DATA_URL + "?t=" + Date.now(), {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Could not load data.json");
    }

    const data = await response.json();
    renderDashboard(data);

  } catch (error) {
    console.error("Dashboard error:", error);
    setText("data-status", "Unable to load dashboard data");
  }
}

loadDashboard();
setInterval(loadDashboard, REFRESH_INTERVAL);

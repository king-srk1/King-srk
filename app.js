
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

function renderPlatforms(platforms = []) {
  const container = $("platforms");
  if (!container) return;

  container.innerHTML = "";

  platforms.forEach((platform) => {
    const card = document.createElement("div");
    card.className = "platform-card";

    const heading = document.createElement("h3");
    heading.textContent = platform.name;

    const status = document.createElement("p");
    status.textContent =
      platform.status === "connected"
        ? "Connected"
        : "Awaiting verified data";

    const details = document.createElement("p");
    details.textContent =
      `Tickets: ${formatNumber(platform.ticketsSold)} | ` +
      `Shows: ${formatNumber(platform.shows)}`;

    const collection = document.createElement("p");
    collection.textContent =
      `Collection: ${formatMoney(platform.collection)}`;

    const occupancy = document.createElement("p");
    occupancy.textContent =
      `Occupancy: ${formatPercent(platform.occupancy)}`;

    card.append(heading, status, details, collection, occupancy);
    container.appendChild(card);
  });
}

function renderCities(cities = []) {
  const container = $("cities");
  if (!container) return;

  container.innerHTML = "";

  if (!cities.length) {
    container.textContent = "City-wise data not available yet.";
    return;
  }

  cities.forEach((city) => {
    const item = document.createElement("p");
    item.textContent =
      `${city.name}: ${formatNumber(city.ticketsSold)} tickets | ` +
      `${formatNumber(city.shows)} shows`;
    container.appendChild(item);
  });
}

function renderDashboard(data) {
  const platforms = data.platforms || [];

  const validTickets = platforms
    .map(p => p.ticketsSold)
    .filter(v => v !== null && v !== undefined);

  const validCollections = platforms
    .map(p => p.collection)
    .filter(v => v !== null && v !== undefined);

  const validShows = platforms
    .map(p => p.shows)
    .filter(v => v !== null && v !== undefined);

  const tickets = validTickets.length
    ? validTickets.reduce((a, b) => a + Number(b), 0)
    : null;

  const collection = validCollections.length
    ? validCollections.reduce((a, b) => a + Number(b), 0)
    : null;

  const shows = validShows.length
    ? validShows.reduce((a, b) => a + Number(b), 0)
    : null;

  const occupancies = platforms
    .map(p => p.occupancy)
    .filter(v => v !== null && v !== undefined);

  const occupancy = occupancies.length
    ? occupancies.reduce((a, b) => a + Number(b), 0) /
      occupancies.length
    : null;

  setText("tickets", formatNumber(tickets));
  setText("collection", formatMoney(collection));
  setText("shows", formatNumber(shows));
  setText("occupancy", formatPercent(occupancy));

  renderPlatforms(platforms);
  renderCities(data.cities || []);

  setText(
    "data-status",
    data.lastUpdated
      ? "Last updated: " + new Date(data.lastUpdated).toLocaleString("en-IN")
      : "Waiting for verified platform data"
  );

  setText(
    "data-note",
    data.dataNotes || "Unavailable values are shown as N/A, not zero."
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
    console.error(error);
    setText("data-status", "Unable to load dashboard data");
  }
}

loadDashboard();
setInterval(loadDashboard, REFRESH_INTERVAL);


const DATA_URL = "./data.json";
const REFRESH_MS = 15 * 60 * 1000;

const number = value =>
  value == null
    ? "N/A"
    : Number(value).toLocaleString("en-IN");

const money = value =>
  value == null
    ? "N/A"
    : "₹" + number(value);

async function loadDashboard() {
  const status = document.getElementById("data-status");

  try {
    status.textContent = "Updating dashboard...";

    const response = await fetch(
      DATA_URL + "?t=" + Date.now(),
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Could not load data.json");
    }

    const data = await response.json();

    renderDashboard(data);

    status.textContent =
      data.lastUpdated
        ? "Last updated: " +
          new Date(data.lastUpdated).toLocaleString("en-IN")
        : "Data feeds not connected yet";
  } catch (error) {
    console.error(error);
    status.textContent = "Data loading error";
  }
}

function renderDashboard(data) {
  const platforms = data.platforms || [];

  const sumAvailable = (key) => {
    const values = platforms
      .map(p => p[key])
      .filter(v => v != null);

    return values.length
      ? values.reduce((a, b) => a + Number(b), 0)
      : null;
  };

  const tickets = sumAvailable("ticketsSold");
  const collection = sumAvailable("collection");
  const shows = sumAvailable("shows");

  const sold = sumAvailable("ticketsSold");
  const available = sumAvailable("availableSeats");

  // Only calculate occupancy if all three platforms
  // have verified seat information.
  const allSeatData = platforms.every(
    p => p.totalSeats != null && p.availableSeats != null
  );

  const totalSeats = allSeatData
    ? sumAvailable("totalSeats")
    : null;

  const occupancy =
    totalSeats && allSeatData
      ? ((totalSeats - available) / totalSeats * 100)
          .toFixed(1) + "%"
      : "N/A";

  document.getElementById("tickets").textContent =
    number(tickets);

  document.getElementById("collection").textContent =
    money(collection);

  document.getElementById("shows").textContent =
    number(shows);

  document.getElementById("occupancy").textContent =
    occupancy;

  document.getElementById("platforms").innerHTML =
    platforms.map(p => `
      <div class="platform">
        <div>
          <strong>${escapeHTML(p.name)}</strong>
          <div class="sub">
            Status: ${escapeHTML(p.status)}
          </div>
          <div class="sub">
            Tickets: ${number(p.ticketsSold)}
          </div>
          <div class="sub">
            Shows: ${number(p.shows)}
          </div>
          <div class="sub">
            Occupancy: ${
              p.occupancy == null
                ? "N/A"
                : p.occupancy + "%"
            }
          </div>
        </div>
        <span>${money(p.collection)}</span>
      </div>
    `).join("");

  const cityRows = data.cities || [];

  document.getElementById("cities").innerHTML =
    cityRows.length
      ? cityRows.map(c => `
          <tr>
            <td>${escapeHTML(c.name)}</td>
            <td>${number(c.tickets)}</td>
            <td>${number(c.shows)}</td>
            <td>${c.occupancy == null
              ? "N/A"
              : c.occupancy + "%"}</td>
          </tr>
        `).join("")
      : `<tr><td colspan="4">No verified city data available</td></tr>`;

  const note = document.getElementById("data-note");

  if (note) {
    note.textContent =
      data.dataNotes || "Source information unavailable.";
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

loadDashboard();

setInterval(loadDashboard, REFRESH_MS);

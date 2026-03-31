async function loadEntries() {
  const response = await fetch("./a2-peek-poke-call.json");
  if (!response.ok) {
    throw new Error("Failed to load a2-peek-poke-call.json");
  }
  return response.json();
}

function toInt16(value) {
  return value >= 0x8000 ? value - 0x10000 : value;
}

function parseQuery(query) {
  const trimmed = query.trim();
  if (!trimmed) {
    return { kind: "empty" };
  }

  if (/^\$[0-9a-f]+$/i.test(trimmed)) {
    const uint16 = Number.parseInt(trimmed.slice(1), 16);
    return { kind: "address", uint16, int16: toInt16(uint16), hex: `$${uint16.toString(16).toUpperCase().padStart(4, "0")}` };
  }

  if (/^0x[0-9a-f]+$/i.test(trimmed)) {
    const uint16 = Number.parseInt(trimmed.slice(2), 16);
    return { kind: "address", uint16, int16: toInt16(uint16), hex: `$${uint16.toString(16).toUpperCase().padStart(4, "0")}` };
  }

  if (/^-?\d+$/.test(trimmed)) {
    const numeric = Number.parseInt(trimmed, 10);
    return { kind: "number", raw: numeric };
  }

  return { kind: "text", text: trimmed.toLowerCase() };
}

function matchesType(entry, filterValue) {
  if (!filterValue) {
    return true;
  }
  return entry.type.toUpperCase().includes(filterValue);
}

function entryContainsAddress(entry, uint16, int16, hex) {
  if (entry.uint16 === uint16 || entry.int16 === int16 || entry.hex === hex) {
    return true;
  }

  if (entry.uint16_range && uint16 >= entry.uint16_range[0] && uint16 <= entry.uint16_range[1]) {
    return true;
  }

  if (entry.int16_range && int16 >= entry.int16_range[0] && int16 <= entry.int16_range[1]) {
    return true;
  }

  if (typeof entry.address_expr === "string" && entry.address_expr.toLowerCase().includes(hex.toLowerCase())) {
    return true;
  }

  return false;
}

function buildNumericCandidates(raw) {
  const candidates = [];
  const seen = new Set();

  function add(uint16) {
    if (uint16 < 0 || uint16 > 0xFFFF || seen.has(uint16)) {
      return;
    }
    seen.add(uint16);
    candidates.push({
      uint16,
      int16: toInt16(uint16),
      hex: `$${uint16.toString(16).toUpperCase().padStart(4, "0")}`
    });
  }

  if (raw >= 0 && raw <= 0xFFFF) {
    add(raw);
  }

  if (raw < 0) {
    add(raw + 0x10000);
    add(Math.abs(raw));
  } else {
    add(0x10000 - raw);
  }

  return candidates;
}

function entryMatchesAnyCandidate(entry, candidates) {
  return candidates.some((candidate) =>
    entryContainsAddress(entry, candidate.uint16, candidate.int16, candidate.hex)
  );
}

function matchesText(entry, text) {
  const haystack = [
    entry.section,
    entry.address_expr,
    entry.type,
    entry.usage,
    entry.notes || "",
    entry.hex || "",
    entry.hex_range ? entry.hex_range.join(" ") : "",
    entry.int16 !== undefined ? String(entry.int16) : "",
    entry.uint16 !== undefined ? String(entry.uint16) : ""
  ].join(" ").toLowerCase();

  return haystack.includes(text);
}

function formatAddress(entry) {
  const signed = entry.int16 !== undefined
    ? String(entry.int16)
    : entry.int16_range
      ? `${entry.int16_range[0]}..${entry.int16_range[1]}`
      : "?";
  const unsignedValue = entry.uint16 !== undefined
    ? String(entry.uint16)
    : entry.uint16_range
      ? `${entry.uint16_range[0]}..${entry.uint16_range[1]}`
      : entry.address_expr;
  const hexValue = entry.hex || (entry.hex_range ? `${entry.hex_range[0]}..${entry.hex_range[1]}` : "");
  return `${unsignedValue} / ${signed} / ${hexValue}`;
}

function rankEntry(entry, parsedQuery) {
  if (parsedQuery.kind !== "address" && parsedQuery.kind !== "number") {
    return 0;
  }

  const candidates = parsedQuery.kind === "number"
    ? parsedQuery.candidates
    : [parsedQuery];

  for (const candidate of candidates) {
    if (entry.uint16 === candidate.uint16 || entry.int16 === candidate.int16 || entry.hex === candidate.hex) {
      return 0;
    }
  }
  if (entry.uint16_range) {
    return 1;
  }
  return 2;
}

function filterEntries(entries, query, typeFilter) {
  const parsed = parseQuery(query);

  let results = entries.filter((entry) => matchesType(entry, typeFilter));

  if (parsed.kind === "empty") {
    return { parsed, results };
  }

  if (parsed.kind === "address") {
    results = results.filter((entry) => entryContainsAddress(entry, parsed.uint16, parsed.int16, parsed.hex));
    results.sort((a, b) => rankEntry(a, parsed) - rankEntry(b, parsed));
    return { parsed, results };
  }

  if (parsed.kind === "number") {
    parsed.candidates = buildNumericCandidates(parsed.raw);
    results = results.filter((entry) => entryMatchesAnyCandidate(entry, parsed.candidates));
    results.sort((a, b) => rankEntry(a, parsed) - rankEntry(b, parsed));
    return { parsed, results };
  }

  results = results.filter((entry) => matchesText(entry, parsed.text));
  return { parsed, results };
}

function renderResults(entries, parsed, query) {
  const resultsEl = document.getElementById("results");
  const summaryEl = document.getElementById("summary");
  resultsEl.innerHTML = "";

  if (!query.trim()) {
    summaryEl.textContent = `Loaded ${entries.length} entries. Enter an address or keyword to filter.`;
  } else if (parsed.kind === "address") {
    summaryEl.textContent = `Lookup ${parsed.uint16} / ${parsed.int16} / ${parsed.hex}: ${entries.length} match${entries.length === 1 ? "" : "es"}.`;
  } else if (parsed.kind === "number") {
    const labels = parsed.candidates.map((candidate) => `${candidate.uint16} / ${candidate.int16} / ${candidate.hex}`);
    summaryEl.textContent = `Numeric lookup ${parsed.raw}: ${entries.length} match${entries.length === 1 ? "" : "es"} across ${labels.join(" ; ")}.`;
  } else {
    summaryEl.textContent = `Text search: ${entries.length} match${entries.length === 1 ? "" : "es"}.`;
  }

  if (!entries.length) {
    resultsEl.innerHTML = `<div class="empty">No matches. Try a different address form or a broader keyword.</div>`;
    return;
  }

  for (const entry of entries) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="topline">
        <span class="addr">${entry.address_expr}</span>
        <span class="badge">${entry.type}</span>
      </div>
      <div>${entry.usage}</div>
      <div class="meta">
        <div><strong>Normalized:</strong> ${formatAddress(entry)}</div>
        <div><strong>Section:</strong> ${entry.section}</div>
        ${entry.notes ? `<div><strong>Notes:</strong> ${entry.notes}</div>` : ""}
      </div>
    `;
    resultsEl.appendChild(card);
  }
}

async function init() {
  const queryEl = document.getElementById("query");
  const typeFilterEl = document.getElementById("typeFilter");
  const entries = await loadEntries();

  function update() {
    const { parsed, results } = filterEntries(entries, queryEl.value, typeFilterEl.value);
    renderResults(results, parsed, queryEl.value);
  }

  queryEl.addEventListener("input", update);
  typeFilterEl.addEventListener("change", update);
  update();
}

init().catch((error) => {
  const resultsEl = document.getElementById("results");
  const summaryEl = document.getElementById("summary");
  summaryEl.textContent = "Failed to initialize lookup.";
  resultsEl.innerHTML = `<div class="empty">${error.message}</div>`;
});

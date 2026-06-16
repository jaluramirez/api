let API_KEY = "d362b57a-6ba0-4ac7-b36f-541ec3bd19a0";

let input     = document.getElementById("wordInput");
let btn       = document.getElementById("searchBtn");
let resultDiv = document.getElementById("result");


btn.addEventListener("click", search);
input.addEventListener("keydown", e => {
  if (e.key === "Enter") search();
});

// search
async function search() {
  let word = input.value.trim();
  if (!word) {
    shake(input);
    return;
  }
  await lookup(word);
}

// api
async function lookup(word) {
  showLoading();

  let url =
    `https://www.dictionaryapi.com/api/v3/references/collegiate/json/` +
    `${encodeURIComponent(word)}?key=${API_KEY}`;

  try {
    let res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let data = await res.json();
    render(word, data);
  } catch (err) {
    showError("Could not reach the dictionary API. Check your API key or network.");
  }
}

function render(query, data) {
  resultDiv.style.display = "block";

  if (!data.length || typeof data[0] === "string") {
    renderSuggestions(query, data);
    return;
  }

  let entry = data[0];
  let word  = (entry.hwi?.hw || query).replace(/\*/g, "·");
  let pos   = entry.fl || "";
  let pron  = entry.hwi?.prs?.[0]?.mw || "";
  let def   = entry.shortdef?.[0] || "No definition available.";


  let card = document.createElement("div");
  card.className = "card";

  let label = document.createElement("span");
  label.className = "card-label";
  label.textContent = "First definition";

  let entryWord = document.createElement("div");
  entryWord.className = "entry-word";
  entryWord.textContent = word;

  let meta = document.createElement("div");
  meta.className = "entry-meta";
  if (pos) {
    let posSpan = document.createElement("span");
    let posTag  = document.createElement("span");
    posTag.className = "pos-tag";
    posTag.textContent = pos;
    posSpan.appendChild(posTag);
    meta.appendChild(posSpan);
  }
  if (pron) {
    let pronSpan = document.createElement("span");
    pronSpan.textContent = `/ ${pron} /`;
    meta.appendChild(pronSpan);
  }

  let divider = document.createElement("hr");
  divider.className = "divider";

  let defLabel = document.createElement("div");
  defLabel.className = "def-label";
  defLabel.textContent = "Definition";

  let definition = document.createElement("p");
  definition.className = "definition";
  definition.textContent = def;

  card.appendChild(label);
  card.appendChild(entryWord);
  card.appendChild(meta);
  card.appendChild(divider);
  card.appendChild(defLabel);
  card.appendChild(definition);

  resultDiv.innerHTML = "";
  resultDiv.appendChild(card);
}


function renderSuggestions(query, suggestions) {
  let card = document.createElement("div");
  card.className = "card";

  let label = document.createElement("span");
  label.className = "card-label";
  label.textContent = "No match";

  let title = document.createElement("p");
  title.className = "suggestions-title";
  title.textContent = `⚠ "${query}" not found — did you mean…`;

  let sugWrap = document.createElement("div");
  sugWrap.className = "suggestions";

  let shown = suggestions.slice(0, 8);
  if (shown.length) {
    shown.forEach(s => {
      let chip = document.createElement("button");
      chip.className = "sug-chip";
      chip.textContent = s;
      chip.addEventListener("click", () => fillAndSearch(s));
      sugWrap.appendChild(chip);
    });
  } else {
    let none = document.createElement("span");
    none.style.cssText = "color:#aaa;font-size:.8rem";
    none.textContent = "No suggestions available.";
    sugWrap.appendChild(none);
  }

  card.appendChild(label);
  card.appendChild(title);
  card.appendChild(sugWrap);

  resultDiv.innerHTML = "";
  resultDiv.appendChild(card);
}

function showLoading() {
  resultDiv.style.display = "block";
  resultDiv.innerHTML = "";

  let wrap = document.createElement("div");
  wrap.className = "loading";

  for (let i = 0; i < 3; i++) {
    let dot = document.createElement("div");
    dot.className = "dot";
    wrap.appendChild(dot);
  }

  let text = document.createElement("span");
  text.textContent = "looking it up…";
  wrap.appendChild(text);

  resultDiv.appendChild(wrap);
}

function showError(msg) {
  resultDiv.style.display = "block";
  resultDiv.innerHTML = "";

  let card = document.createElement("div");
  card.className = "card";

  let err = document.createElement("p");
  err.className = "error-msg";
  err.textContent = `✕ ${msg}`;

  card.appendChild(err);
  resultDiv.appendChild(card);
}

function fillAndSearch(word) {
  input.value = word;
  lookup(word);
}

function shake(el) {
  el.style.outline = "2px solid #b94040";
  el.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-6px)" },
      { transform: "translateX(6px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 300 }
  );
  setTimeout(() => (el.style.outline = ""), 800);
}

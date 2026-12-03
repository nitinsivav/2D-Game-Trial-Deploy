import { games } from "./games.js";

const artwork = {
  metro: `
    <svg viewBox="0 0 360 190" role="img" aria-label="Illustration of a metro network">
      <path class="rail rail-a" d="M38 140 L121 70 L205 116 L318 42" />
      <path class="rail rail-b" d="M59 44 L121 70 L168 35" />
      <circle class="station" cx="38" cy="140" r="12" /><circle class="station" cx="121" cy="70" r="14" />
      <circle class="station" cx="205" cy="116" r="12" /><circle class="station" cx="318" cy="42" r="14" />
      <rect class="train" x="172" y="96" width="39" height="21" rx="7" /><path class="train-window" d="M181 102h9m5 0h8" />
    </svg>`,
  geode: `
    <svg viewBox="0 0 360 190" role="img" aria-label="Illustration of an amethyst crystal chamber">
      <path class="geode-shell" d="M181 16 285 47 330 108 276 169 181 181 76 164 29 102 75 43z" />
      <path class="crystal crystal-one" d="m112 134 27-70 27 70z" /><path class="crystal crystal-two" d="m171 155 32-113 34 113z" /><path class="crystal crystal-three" d="m238 140 23-64 28 64z" />
      <circle class="orb" cx="95" cy="80" r="10" /><path class="bounce" d="m102 84 35 22 26-18" />
    </svg>`,
  robot: `
    <svg viewBox="0 0 360 190" role="img" aria-label="Illustration of an industrial robot">
      <path class="factory-line" d="M37 150h287" /><rect class="robot-body" x="137" y="73" width="88" height="67" rx="13" />
      <rect class="robot-head" x="153" y="43" width="57" height="44" rx="11" /><circle class="eye" cx="169" cy="65" r="5" /><circle class="eye" cx="195" cy="65" r="5" />
      <path class="antenna" d="M181 43V27m0 0 12-9" /><path class="robot-leg" d="M157 140v20m48-20v20" />
      <path class="scanner-cone" d="M270 43 330 103 248 118z" /><circle class="scanner" cx="270" cy="43" r="13" />
    </svg>`,
};

function playable(url) {
  return Boolean(url) && !url.startsWith("REPLACE_");
}

function card(game) {
  const launch = playable(game.url)
    ? `<a class="play-button" href="${game.url}" target="_blank" rel="noopener noreferrer">Play Game <span aria-hidden="true">↗</span></a>`
    : `<button class="play-button" type="button" disabled aria-disabled="true">Coming Soon</button>`;

  return `
    <article class="game-card ${game.theme}">
      <div class="card-art">${artwork[game.illustration]}</div>
      <div class="card-content">
        <div class="eyebrow-row"><span>${game.id}</span><span>${game.genre}</span></div>
        <h2>${game.title}</h2>
        <p class="tagline">${game.tagline}</p>
        <p class="description">${game.description}</p>
        <div class="card-meta"><span>${game.difficulty}</span><span><i aria-hidden="true"></i> Two levels</span></div>
        ${launch}
      </div>
    </article>`;
}

document.querySelector("#game-grid").innerHTML = games.map(card).join("");
document.querySelector("#game-count").textContent = games.length;
document.querySelector("#level-count").textContent = games.length * 2;
document.querySelector("#experience-count").textContent = games.length;

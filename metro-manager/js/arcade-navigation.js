const button = document.querySelector("[data-arcade-back]");
const arcadeUrl = document.documentElement.dataset.arcadeUrl || "../index.html";

button.addEventListener("click", () => {
  if (window.arcadeGameIsActive?.() && !window.confirm("Leave the active game and return to The Arcade?")) return;
  window.location.assign(arcadeUrl);
});

export function validToggle(state) {
  return state === "playing" || state === "paused";
}
export function resetState() {
  return { state: "ready", time: 0, detection: 0, score: 0 };
}

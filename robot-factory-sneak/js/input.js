export const keys = new Set();
addEventListener("keydown", (e) => {
  if (
    [
      "w",
      "a",
      "s",
      "d",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
    ].includes(e.key)
  )
    e.preventDefault();
  keys.add(e.key);
});
addEventListener("keyup", (e) => keys.delete(e.key));
addEventListener("blur", () => keys.clear());
export function vector() {
  let x =
      (keys.has("d") || keys.has("ArrowRight")) -
      (keys.has("a") || keys.has("ArrowLeft")),
    y =
      (keys.has("s") || keys.has("ArrowDown")) -
      (keys.has("w") || keys.has("ArrowUp"));
  let l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l };
}

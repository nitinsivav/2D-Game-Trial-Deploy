export function bindInput(canvas, renderer, handlers) {
  canvas.addEventListener("pointermove", (event) => handlers.aim(renderer.point(event)));
  canvas.addEventListener("pointerdown", (event) => {
    handlers.aim(renderer.point(event));
    handlers.launch();
  });
  document.addEventListener("keydown", (event) => {
    if (event.target.matches("button, input")) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)) event.preventDefault();
    if (event.key === " ") handlers.launch();
    if (event.key.startsWith("Arrow")) handlers.nudge(event.key);
  });
}

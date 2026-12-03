export const WIDTH = 960,
  HEIGHT = 540;
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
  }
  resize() {
    const dpr = devicePixelRatio || 1;
    this.canvas.width = WIDTH * dpr;
    this.canvas.height = HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  point(event) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) * WIDTH) / r.width,
      y: ((event.clientY - r.top) * HEIGHT) / r.height,
    };
  }
  clear() {
    const c = this.ctx;
    c.fillStyle = "#829B80";
    c.fillRect(0, 0, WIDTH, HEIGHT);
    c.fillStyle = "#ffffff18";
    for (let x = 16; x < WIDTH; x += 32)
      for (let y = 16; y < HEIGHT; y += 32) c.fillRect(x, y, 2, 2);
  }
}

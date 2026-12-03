export const W = 960,
  H = 540;
export class Renderer {
  constructor(c) {
    this.c = c;
    this.x = c.getContext("2d");
    this.resize();
    new ResizeObserver(() => this.resize()).observe(c);
  }
  resize() {
    let d = devicePixelRatio || 1;
    this.c.width = W * d;
    this.c.height = H * d;
    this.x.setTransform(d, 0, 0, d, 0, 0);
  }
  point(e) {
    let r = this.c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * W) / r.width,
      y: ((e.clientY - r.top) * H) / r.height,
    };
  }
}

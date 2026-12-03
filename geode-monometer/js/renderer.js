export const WIDTH = 960;
export const HEIGHT = 540;
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
  }
  resize() {
    const d = devicePixelRatio || 1;
    this.canvas.width = WIDTH * d;
    this.canvas.height = HEIGHT * d;
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  point(e) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * WIDTH) / r.width,
      y: ((e.clientY - r.top) * HEIGHT) / r.height,
    };
  }
  chamber() {
    const c = this.ctx;
    c.fillStyle = "#14111f";
    c.fillRect(0, 0, WIDTH, HEIGHT);
    c.fillStyle = "#332447";
    c.beginPath();
    c.moveTo(40, 80);
    c.lineTo(180, 30);
    c.lineTo(350, 65);
    c.lineTo(480, 20);
    c.lineTo(640, 60);
    c.lineTo(850, 25);
    c.lineTo(920, 100);
    c.lineTo(900, 470);
    c.lineTo(760, 520);
    c.lineTo(480, 500);
    c.lineTo(190, 525);
    c.lineTo(45, 450);
    c.closePath();
    c.fill();
    c.strokeStyle = "#9672c7";
    c.lineWidth = 4;
    c.stroke();
    for (let x = 90; x < 900; x += 120) {
      c.fillStyle = "#d4b9ff33";
      c.beginPath();
      c.moveTo(x, 70);
      c.lineTo(x + 25, 125);
      c.lineTo(x - 18, 150);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "#f3e2b4";
    c.beginPath();
    c.arc(480, 480, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#14111f";
    c.font = "700 12px system-ui";
    c.textAlign = "center";
    c.fillText("LAUNCH", 480, 508);
  }
}

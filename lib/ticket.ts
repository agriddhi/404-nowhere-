/**
 * Souvenir ticket — drawn on a canvas (no libraries) and offered as a
 * PNG download at arrival. This is the "moment people screenshot".
 */

type TicketData = {
  destination: string;
  path: string;
  trainNumber: string;
  coach: string;
  seat: string;
  platform: string;
};

export function downloadTicket(d: TicketData) {
  const W = 900;
  const H = 480;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // stock
  ctx.fillStyle = "#12090c";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#0d0a09";
  ctx.fillRect(24, 24, W - 48, H - 48);

  // border + inner rules
  ctx.strokeStyle = "#f1e6d6";
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(241,230,214,0.5)";
  ctx.strokeRect(56, 56, W - 112, H - 112);

  const ticket = "18px 'Special Elite', 'Courier New', monospace";
  const display = "30px 'IM Fell English', Georgia, serif";

  const line = (
    text: string,
    x: number,
    y: number,
    font: string,
    color: string,
    align: CanvasTextAlign = "left",
  ) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  };

  line("NIGHT LINE · ONE WAY", 80, 110, ticket, "#5f8f84");
  line(d.destination.slice(0, 18), 80, 168, display, "#f1e6d6");
  line(d.path.slice(0, 42) || "this line", 80, 205, "15px 'Special Elite', monospace", "#9dff7a");

  ctx.strokeStyle = "rgba(241,230,214,0.35)";
  ctx.beginPath();
  ctx.moveTo(80, 235);
  ctx.lineTo(W - 80, 235);
  ctx.stroke();

  line(`TRAIN ${d.trainNumber}   COACH ${d.coach}   SEAT ${d.seat}`, 80, 275, ticket, "#b8863b");
  line(`${d.platform}`, 80, 310, ticket, "#b8863b");
  line("NOT VALID FOR RETURN · VALID FOREVER", 80, 345, "14px 'Special Elite', monospace", "#f1e6d6");

  const date = new Date().toISOString().slice(0, 10);
  line(`ARRIVED · PULLED THE CHAIN · ${date}`, 80, 395, "15px 'Special Elite', monospace", "#f6c98f");

  // 4:04 stamp
  ctx.save();
  ctx.translate(W - 200, 400);
  ctx.rotate(-0.14);
  ctx.strokeStyle = "#ff5c61";
  ctx.lineWidth = 3;
  ctx.strokeRect(-70, -32, 140, 56);
  line("4:04", 0, 8, "30px 'Special Elite', monospace", "#ff5c61", "center");
  ctx.restore();

  // punched hole
  ctx.globalCompositeOperation = "destination-over";
  ctx.beginPath();
  ctx.arc(W - 95, 100, 22, 0, Math.PI * 2);
  ctx.fillStyle = "#000";
  ctx.fill();

  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = "ticket-to-nowhere-404.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

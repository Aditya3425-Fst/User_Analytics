import { useRef, useEffect, useMemo } from "react";

/**
 * Heatmap component
 * Draws a page wireframe with click dots and heat blobs overlaid.
 * Coordinates are normalised from the original viewport size.
 */
export default function Heatmap({ clicks, pageUrl = "" }) {
  const canvasRef = useRef(null);
  const W = 1280;
  const H = 900;

  // Detect which shop page this is for better section labels
  const pageName = useMemo(() => {
    if (!pageUrl) return "page";
    if (pageUrl.includes("product.html")) return "product";
    if (pageUrl.includes("products.html")) return "products";
    if (pageUrl.includes("cart.html")) return "cart";
    if (pageUrl.includes("about.html")) return "about";
    return "home";
  }, [pageUrl]);

  // Section definitions per page type
  const sections = useMemo(() => {
    const nav    = { label: "Navigation Bar",   y: 0,    h: 64,  color: "#1e40af" };
    const banner = { label: "Analytics Banner", y: 0,    h: 32,  color: "#fbbf24" };
    const footer = { label: "Footer",           y: 780,  h: 120, color: "#0f172a" };

    const maps = {
      home: [
        banner,
        { ...nav, y: 32 },
        { label: "Hero Section",        y: 96,   h: 300, color: "#2563eb" },
        { label: "Category Grid",       y: 396,  h: 200, color: "#7c3aed" },
        { label: "Hot Deals / Products",y: 596,  h: 184, color: "#db2777" },
        footer,
      ],
      products: [
        banner,
        { ...nav, y: 32 },
        { label: "Page Header",         y: 96,   h: 80,  color: "#475569" },
        { label: "Filter Sidebar",      y: 176,  h: 380, color: "#0891b2" },
        { label: "Product Grid",        y: 176,  h: 380, color: "#16a34a" },
        footer,
      ],
      product: [
        banner,
        { ...nav, y: 32 },
        { label: "Page Header",         y: 96,   h: 80,  color: "#475569" },
        { label: "Product Image",       y: 176,  h: 360, color: "#7c3aed" },
        { label: "Product Info & CTA",  y: 176,  h: 360, color: "#ea580c" },
        { label: "Related Products",    y: 536,  h: 244, color: "#16a34a" },
        footer,
      ],
      cart: [
        banner,
        { ...nav, y: 32 },
        { label: "Page Header",         y: 96,   h: 80,  color: "#475569" },
        { label: "Cart Items",          y: 176,  h: 420, color: "#0891b2" },
        { label: "Order Summary",       y: 176,  h: 420, color: "#ea580c" },
        footer,
      ],
      about: [
        banner,
        { ...nav, y: 32 },
        { label: "Mission Section",     y: 96,   h: 260, color: "#2563eb" },
        { label: "Stats Strip",         y: 356,  h: 120, color: "#7c3aed" },
        { label: "Values / Team",       y: 476,  h: 304, color: "#16a34a" },
        footer,
      ],
      page: [
        banner,
        { ...nav, y: 32 },
        { label: "Main Content",        y: 96,   h: 684, color: "#475569" },
        footer,
      ],
    };
    return maps[pageName] || maps.page;
  }, [pageName]);

  // Normalise click coordinates to canvas size
  const normalised = useMemo(() => {
    return clicks.map((c) => ({
      x: (c.x / (c.viewport_width  || W)) * W,
      y: (c.y / (c.viewport_height || H)) * H,
      raw: c,
    }));
  }, [clicks]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);

    // ── Background ────────────────────────────────────────────────────────
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, W, H);

    // ── Draw page wireframe sections ──────────────────────────────────────
    sections.forEach((s) => {
      // Section fill
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = s.color;
      ctx.fillRect(0, s.y, W, s.h);
      ctx.globalAlpha = 1;

      // Left border accent
      ctx.fillStyle = s.color;
      ctx.fillRect(0, s.y, 4, s.h);

      // Section label
      ctx.font = "bold 13px -apple-system, sans-serif";
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.7;
      ctx.fillText(s.label, 16, s.y + Math.min(s.h / 2 + 5, s.h - 4));
      ctx.globalAlpha = 1;

      // Separator line
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = 0.15;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, s.y + s.h);
      ctx.lineTo(W, s.y + s.h);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    if (normalised.length === 0) return;

    // ── Density grid for heat blobs ───────────────────────────────────────
    const CELL = 50;
    const cols = Math.ceil(W / CELL);
    const rows = Math.ceil(H / CELL);
    const density = new Array(cols * rows).fill(0);

    normalised.forEach(({ x, y }) => {
      // Spread influence over 3×3 cells for smoother heat
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const col = Math.floor(x / CELL) + dc;
          const row = Math.floor(y / CELL) + dr;
          if (col >= 0 && col < cols && row >= 0 && row < rows) {
            density[row * cols + col] += (dr === 0 && dc === 0) ? 2 : 0.5;
          }
        }
      }
    });

    const maxD = Math.max(...density, 1);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = density[r * cols + c];
        if (d < 0.1) continue;
        const t = Math.min(d / maxD, 1);
        // Gradient: cool blue → yellow → hot red
        let red, green, blue;
        if (t < 0.5) {
          const tt = t / 0.5;
          red   = Math.round(255 * tt);
          green = Math.round(200 * tt);
          blue  = Math.round(255 * (1 - tt));
        } else {
          const tt = (t - 0.5) / 0.5;
          red   = 255;
          green = Math.round(200 * (1 - tt));
          blue  = 0;
        }
        ctx.globalAlpha = 0.12 + 0.5 * t;
        ctx.fillStyle = `rgb(${red},${green},${blue})`;
        ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
      }
    }
    ctx.globalAlpha = 1;

    // ── Individual click dots ─────────────────────────────────────────────
    normalised.forEach(({ x, y }) => {
      // Glow
      const grd = ctx.createRadialGradient(x, y, 0, x, y, 22);
      grd.addColorStop(0, "rgba(239,68,68,0.55)");
      grd.addColorStop(1, "rgba(239,68,68,0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();

      // Ring
      ctx.strokeStyle = "rgba(239,68,68,0.7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.stroke();

      // Core
      ctx.fillStyle = "rgba(239,68,68,0.95)";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();

      // Centre white
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // ── Legend (top-right) ────────────────────────────────────────────────
    const lx = W - 160;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(lx - 8, 8, 156, 74, 8) : ctx.rect(lx - 8, 8, 156, 74);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.stroke();

    [
      { color: "rgba(239,68,68,0.85)", label: "High density" },
      { color: "rgba(255,200,0,0.75)", label: "Medium density" },
      { color: "rgba(59,130,246,0.6)", label: "Low density" },
    ].forEach((l, i) => {
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.arc(lx + 6, 26 + i * 20, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "11px -apple-system, sans-serif";
      ctx.fillStyle = "#334155";
      ctx.fillText(l.label, lx + 18, 30 + i * 20);
    });

    // ── Click count watermark ─────────────────────────────────────────────
    ctx.font = "bold 12px -apple-system, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(`${normalised.length} click${normalised.length !== 1 ? "s" : ""} recorded`, 12, H - 10);
  }, [normalised, sections]);

  return (
    <div className="overflow-auto rounded-xl border border-slate-200 shadow-inner bg-slate-100 p-2">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="rounded-lg block"
        style={{ maxWidth: "100%", height: "auto" }}
      />
    </div>
  );
}

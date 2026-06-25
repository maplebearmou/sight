const STORAGE_KEY = "crosshair-preview-config";

const defaults = {
  enabled: true,
  color: "#ff0000",
  size: 11,
  width: 2,
  style: "custom",
  gap: 8,
  opacity: 100,
};

const state = { ...defaults, ...loadSavedState() };

const controls = {
  enabled: document.querySelector("#enabledInput"),
  size: document.querySelector("#sizeInput"),
  width: document.querySelector("#widthInput"),
  gap: document.querySelector("#gapInput"),
  opacity: document.querySelector("#opacityInput"),
  color: document.querySelector("#colorInput"),
  styleButtons: [...document.querySelectorAll(".style-button")],
  swatches: [...document.querySelectorAll(".swatches button")],
  reset: document.querySelector("#resetButton"),
  downloadConfig: document.querySelector("#downloadConfigButton"),
};

const display = {
  size: document.querySelector("#sizeValue"),
  width: document.querySelector("#widthValue"),
  gap: document.querySelector("#gapValue"),
  opacity: document.querySelector("#opacityValue"),
  config: document.querySelector("#configOutput"),
  status: document.querySelector("#statusPill"),
  offHint: document.querySelector("#offHint"),
  screen: document.querySelector("#screen"),
  svg: document.querySelector("#crosshairSvg"),
  canvas: document.querySelector("#sceneCanvas"),
};

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function syncControls() {
  controls.enabled.checked = state.enabled;
  controls.size.value = state.size;
  controls.width.value = state.width;
  controls.gap.value = state.gap;
  controls.opacity.value = state.opacity;
  controls.color.value = state.color;

  controls.styleButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.style === state.style));
  });

  controls.swatches.forEach((button) => {
    button.classList.toggle("is-active", normalizeColor(button.dataset.color) === normalizeColor(state.color));
  });
}

function normalizeColor(value) {
  return String(value).trim().toLowerCase();
}

function setState(nextState) {
  Object.assign(state, nextState);
  persistState();
  render();
}

function render() {
  syncControls();
  renderValues();
  renderConfig();
  renderCrosshair();
}

function renderValues() {
  display.size.textContent = state.size;
  display.width.textContent = state.width;
  display.gap.textContent = state.gap;
  display.opacity.textContent = `${state.opacity}%`;
  display.status.textContent = state.enabled ? "准心开启" : "准心关闭";
  display.status.classList.toggle("is-off", !state.enabled);
  display.offHint.classList.toggle("is-visible", !state.enabled);
}

function getPythonLikeConfig() {
  return {
    color: state.color,
    size: Number(state.size),
    width: Number(state.width),
    style: state.style,
    gap: Number(state.gap),
    opacity: Number(state.opacity),
    enabled: Boolean(state.enabled),
  };
}

function renderConfig() {
  display.config.textContent = JSON.stringify(getPythonLikeConfig(), null, 2);
}

function clearSvg() {
  while (display.svg.firstChild) {
    display.svg.removeChild(display.svg.firstChild);
  }
}

function svgEl(tag, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

function renderCrosshair() {
  const rect = display.screen.getBoundingClientRect();
  const width = Math.max(rect.width, 1);
  const height = Math.max(rect.height, 1);
  const cx = width / 2;
  const cy = height / 2;
  const s = Number(state.size);
  const w = Number(state.width);
  const g = Number(state.gap);

  display.svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  clearSvg();

  if (!state.enabled) {
    return;
  }

  const common = {
    stroke: state.color,
    "stroke-width": w,
    "stroke-linecap": "round",
    opacity: state.opacity / 100,
  };

  if (state.style === "cross") {
    display.svg.append(
      svgEl("line", { x1: cx - s, y1: cy, x2: cx + s, y2: cy, ...common }),
      svgEl("line", { x1: cx, y1: cy - s, x2: cx, y2: cy + s, ...common }),
    );
  }

  if (state.style === "circle") {
    display.svg.append(svgEl("circle", { cx, cy, r: s, fill: "none", ...common }));
  }

  if (state.style === "dot") {
    display.svg.append(svgEl("circle", { cx, cy, r: s, fill: state.color, ...common }));
  }

  if (state.style === "custom") {
    display.svg.append(
      svgEl("circle", {
        cx,
        cy,
        r: 1,
        fill: state.color,
        stroke: state.color,
        opacity: state.opacity / 100,
      }),
      svgEl("line", { x1: cx - g - s, y1: cy, x2: cx - g, y2: cy, ...common }),
      svgEl("line", { x1: cx + g, y1: cy, x2: cx + s + g, y2: cy, ...common }),
      svgEl("line", { x1: cx, y1: cy - g - s, x2: cx, y2: cy - g, ...common }),
      svgEl("line", { x1: cx, y1: cy + g, x2: cx, y2: cy + s + g, ...common }),
    );
  }
}

function drawScene() {
  const rect = display.screen.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(Math.floor(rect.width), 1);
  const height = Math.max(Math.floor(rect.height), 1);
  const canvas = display.canvas;
  const ctx = canvas.getContext("2d");

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#152225");
  sky.addColorStop(0.52, "#1f3431");
  sky.addColorStop(1, "#151719");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#0d1214";
  ctx.fillRect(0, height * 0.64, width, height * 0.36);

  ctx.strokeStyle = "rgba(216, 224, 230, 0.14)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i += 1) {
    const y = height * 0.66 + i * (height * 0.032);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y + i * 2.2);
    ctx.stroke();
  }

  const vanishingX = width * 0.5;
  const vanishingY = height * 0.58;
  for (let i = -7; i <= 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(vanishingX, vanishingY);
    ctx.lineTo(width * 0.5 + i * width * 0.11, height);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(213, 155, 25, 0.18)";
  ctx.fillRect(width * 0.1, height * 0.16, width * 0.13, height * 0.25);
  ctx.fillStyle = "rgba(22, 168, 122, 0.18)";
  ctx.fillRect(width * 0.77, height * 0.19, width * 0.12, height * 0.22);

  drawTarget(ctx, width * 0.5, height * 0.5, Math.min(width, height) * 0.14);
  drawTarget(ctx, width * 0.25, height * 0.53, Math.min(width, height) * 0.07);
  drawTarget(ctx, width * 0.75, height * 0.51, Math.min(width, height) * 0.08);
}

function drawTarget(ctx, x, y, r) {
  ctx.save();
  ctx.strokeStyle = "rgba(235, 242, 244, 0.18)";
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x, y, (r / 3) * i, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(231, 49, 49, 0.26)";
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r);
  ctx.lineTo(x, y + r);
  ctx.stroke();
  ctx.restore();
}

controls.enabled.addEventListener("change", () => setState({ enabled: controls.enabled.checked }));
controls.size.addEventListener("input", () => setState({ size: Number(controls.size.value) }));
controls.width.addEventListener("input", () => setState({ width: Number(controls.width.value) }));
controls.gap.addEventListener("input", () => setState({ gap: Number(controls.gap.value) }));
controls.opacity.addEventListener("input", () => setState({ opacity: Number(controls.opacity.value) }));
controls.color.addEventListener("input", () => setState({ color: controls.color.value }));

controls.styleButtons.forEach((button) => {
  button.addEventListener("click", () => setState({ style: button.dataset.style }));
});

controls.swatches.forEach((button) => {
  button.addEventListener("click", () => setState({ color: button.dataset.color }));
});

controls.reset.addEventListener("click", () => setState({ ...defaults }));

controls.downloadConfig.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(getPythonLikeConfig(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "crosshair_config_preview.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.enabled) {
    setState({ enabled: false });
  }
});

const resizeObserver = new ResizeObserver(() => {
  drawScene();
  renderCrosshair();
});

resizeObserver.observe(display.screen);
render();
drawScene();

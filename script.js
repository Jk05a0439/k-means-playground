// Simple K-means implementation for 2D points.
// Everything is done client-side in this file.

const canvas = document.getElementById("plot");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const kSlider = document.getElementById("k");
const kValue = document.getElementById("k-value");
const runBtn = document.getElementById("run-btn");
const stepBtn = document.getElementById("step-btn");
const resetBtn = document.getElementById("reset-btn");

let points = [];
let centers = [];
let assignments = [];
let iteration = 0;
let autoRunning = false;

const POINT_RADIUS = 5;
const CENTER_RADIUS = 8;

function randomColor(seedIndex) {
// Simple deterministic color list
const palette = [
"#42e8ff",
"#ffb347",
"#9b5dff",
"#4ade80",
"#f97373",
"#facc15"
];
return palette[seedIndex % palette.length];
}

function clearCanvas() {
ctx.clearRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = "#050814";
ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawPoints() {
points.forEach((p, i) => {
const clusterIndex = assignments[i];
const color =
clusterIndex !== undefined && centers[clusterIndex]
? randomColor(clusterIndex)
: "#42e8ff";

ctx.beginPath();
ctx.arc(p.x, p.y, POINT_RADIUS, 0, Math.PI * 2);
ctx.fillStyle = color;
ctx.fill();
});
}

function drawCenters() {
centers.forEach((c, idx) => {
if (!c) return;
ctx.beginPath();
ctx.arc(c.x, c.y, CENTER_RADIUS, 0, Math.PI * 2);
ctx.fillStyle = "#ffb347";
ctx.strokeStyle = randomColor(idx);
ctx.lineWidth = 2;
ctx.fill();
ctx.stroke();
});
}

function render() {
clearCanvas();
drawPoints();
drawCenters();
}

function distanceSquared(a, b) {
const dx = a.x - b.x;
const dy = a.y - b.y;
return dx * dx + dy * dy;
}

function initializeCenters(k) {
centers = [];
assignments = [];
iteration = 0;

if (points.length === 0) return;

// Simple init: pick k random points as centers
const chosenIndices = new Set();
while (centers.length < k && centers.length < points.length) {
const idx = Math.floor(Math.random() * points.length);
if (!chosenIndices.has(idx)) {
chosenIndices.add(idx);
centers.push({ x: points[idx].x, y: points[idx].y });
}
}
}

function assignPoints() {
if (centers.length === 0) return;

assignments = points.map((p) => {
let bestIndex = 0;
let bestDist = Infinity;
centers.forEach((c, i) => {
const d = distanceSquared(p, c);
if (d < bestDist) {
bestDist = d;
bestIndex = i;
}
});
return bestIndex;
});
}

function recomputeCenters() {
if (centers.length === 0) return false;

const k = centers.length;
const sums = Array.from({ length: k }, () => ({ x: 0, y: 0, count: 0 }));

points.forEach((p, i) => {
const cluster = assignments[i];
if (cluster === undefined) return;
sums[cluster].x += p.x;
sums[cluster].y += p.y;
sums[cluster].count += 1;
});

let changed = false;

sums.forEach((s, i) => {
if (s.count > 0) {
const newX = s.x / s.count;
const newY = s.y / s.count;
if (newX !== centers[i].x || newY !== centers[i].y) {
centers[i] = { x: newX, y: newY };
changed = true;
}
}
});

return changed;
}

function stepKMeans() {
if (!points.length) {
statusEl.textContent = "Add some points first.";
return;
}

if (!centers.length) {
const k = Number(kSlider.value);
initializeCenters(k);
statusEl.textContent = `Initialized ${centers.length} cluster center(s).`;
render();
return;
}

assignPoints();
const changed = recomputeCenters();
iteration += 1;

if (!changed) {
statusEl.textContent = `Converged after ${iteration} iterations.`;
autoRunning = false;
} else {
statusEl.textContent = `Iteration ${iteration}: reassigned points and updated centers.`;
}

render();
}

function resetAll() {
points = [];
centers = [];
assignments = [];
iteration = 0;
autoRunning = false;
statusEl.textContent = "Canvas cleared. Click to add new points.";
render();
}

canvas.addEventListener("click", (event) => {
const rect = canvas.getBoundingClientRect();
const x = event.clientX - rect.left;
const y = event.clientY - rect.top;

points.push({ x, y });
if (centers.length === 0) {
statusEl.textContent =
"Points added. Choose K and click 'Run K-Means' or 'Step Iteration'.";
}
render();
});

kSlider.addEventListener("input", () => {
kValue.textContent = kSlider.value;
});

runBtn.addEventListener("click", () => {
if (!points.length) {
statusEl.textContent = "Add some points first.";
return;
}
autoRunning = true;
initializeCenters(Number(kSlider.value));
render();
statusEl.textContent = "Running K-means until convergence...";

// Run a few iterations with a timeout for a visible effect
function loop() {
if (!autoRunning) return;
const previousIteration = iteration;
stepKMeans();
if (!autoRunning || iteration === previousIteration) return;
setTimeout(loop, 300);
}

setTimeout(loop, 300);
});

stepBtn.addEventListener("click", () => {
autoRunning = false;
stepKMeans();
});

resetBtn.addEventListener("click", () => {
resetAll();
});

// Initial render
render();
kValue.textContent = kSlider.value;
statusEl.textContent = "Click on the canvas to add data points.";

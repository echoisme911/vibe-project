// Symbolic dot-pattern empty-state illustrations. Pure SVG, no images.
// Color comes from currentColor (use text-muted-foreground / text-foreground).

type Variant = "disc" | "film" | "cube" | "heart" | "spark";

interface Props {
  variant?: Variant;
  size?: number;
  className?: string;
}

export function EmptyIllustration({ variant = "disc", size = 132, className = "" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="currentColor"
      className={`text-foreground/35 ${className}`}
      aria-hidden
    >
      {variant === "disc" && <DiscDots />}
      {variant === "film" && <FilmDots />}
      {variant === "cube" && <CubeDots />}
      {variant === "heart" && <HeartDots />}
      {variant === "spark" && <SparkDots />}
    </svg>
  );
}

// 5x5 quasi-grid dot helper
function dot(x: number, y: number, r = 1.4, key?: string | number) {
  return <circle key={key} cx={x} cy={y} r={r} />;
}

function DiscDots() {
  // concentric rings of dots
  const cx = 60, cy = 60;
  const dots: React.ReactElement[] = [];
  const rings = [12, 22, 32, 42];
  rings.forEach((R, ri) => {
    const count = 8 + ri * 4;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dots.push(dot(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 1.5, `${ri}-${i}`));
    }
  });
  // center
  dots.push(<circle key="c" cx={cx} cy={cy} r={3.5} />);
  return <>{dots}</>;
}

function FilmDots() {
  // 3x4 frames of micro dot grids
  const cells: React.ReactElement[] = [];
  const cols = 3, rows = 4;
  const w = 28, h = 22, gx = 8, gy = 6;
  const totalW = cols * w + (cols - 1) * gx;
  const totalH = rows * h + (rows - 1) * gy;
  const ox = (120 - totalW) / 2;
  const oy = (120 - totalH) / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = ox + c * (w + gx);
      const y0 = oy + r * (h + gy);
      // micro 3x3 dots inside frame
      for (let dx = 0; dx < 4; dx++) {
        for (let dy = 0; dy < 3; dy++) {
          cells.push(dot(x0 + 3 + dx * 7, y0 + 3 + dy * 7, 1.2, `${r}-${c}-${dx}-${dy}`));
        }
      }
    }
  }
  return <>{cells}</>;
}

function CubeDots() {
  // isometric cube made of dots
  const dots: React.ReactElement[] = [];
  const cx = 60, cy = 62, s = 6;
  // top face (rhombus)
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      const x = cx + (i - j) * s;
      const y = cy - 18 + (i + j) * s * 0.5;
      dots.push(dot(x, y, 1.4, `t-${i}-${j}`));
    }
  }
  // left face
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      const x = cx - 24 + i * s * 0.0001 - j * s;
      const y = cy + 2 + i * s + j * s * 0.5;
      dots.push(dot(cx - j * s, cy + 2 + j * s * 0.5 + i * s, 1.4, `l-${i}-${j}`));
    }
  }
  // right face
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      dots.push(dot(cx + j * s, cy + 2 + j * s * 0.5 + i * s, 1.4, `r-${i}-${j}`));
    }
  }
  return <>{dots}</>;
}

function HeartDots() {
  // dotted heart silhouette using parametric curve
  const dots: React.ReactElement[] = [];
  const samples = 320;
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    // Map to canvas
    const cx = 60 + x * 2.4;
    const cy = 58 - y * 2.4;
    // sample every few points so it looks like dot pattern
    if (i % 6 === 0) dots.push(dot(cx, cy, 1.6, i));
  }
  // Fill interior with soft grid clipped to heart shape — emulate by random sampling
  for (let gx = 16; gx <= 104; gx += 4) {
    for (let gy = 18; gy <= 96; gy += 4) {
      // approximate inside test: scale back to parametric space
      const X = (gx - 60) / 2.4;
      const Y = (58 - gy) / 2.4;
      const inside =
        Math.pow(X * X + Y * Y - 200, 3) - X * X * Y * Y * Y < 0;
      if (inside) dots.push(dot(gx, gy, 1.1, `f-${gx}-${gy}`));
    }
  }
  return <>{dots}</>;
}

function SparkDots() {
  // Small four-pointed star burst of dots
  const dots: React.ReactElement[] = [];
  const cx = 60, cy = 60;
  for (let i = -5; i <= 5; i++) {
    dots.push(dot(cx + i * 5, cy, Math.max(0.9, 2 - Math.abs(i) * 0.3), `h-${i}`));
    dots.push(dot(cx, cy + i * 5, Math.max(0.9, 2 - Math.abs(i) * 0.3), `v-${i}`));
  }
  return <>{dots}</>;
}

const turn = 2 * Math.PI;
const palette = ['#2c75ff', '#40adff', '#57c6ff', '#b1f5ff'];

function buildCircuits() {
  let seed = 417;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const circuits = [];
  // Tilted lattices, each cut into short conductive traces.
  for (let shell = 0; shell < 5; shell++) {
    const radius = [184, 172, 145, 100, 54][shell];
    const tilt = [-.24, .89, -.97, .52, -1.4][shell];
    const density = shell < 3 ? 180 : 75;
    for (let index = 0; index < density; index++) {
      const meridian = index % 3 === 0;
      const band = (Math.floor(random() * 23) - 11) * .127;
      const start = random() * turn;
      const length = .025 + random() ** 2 * .95;
      const points = [];
      const steps = Math.ceil(length / .065) + 1;
      for (let step = 0; step <= steps; step++) {
        const angle = start + length * step / steps;
        const latitude = meridian ? angle : band;
        const longitude = meridian ? band * 2.2 : angle;
        const x = radius * Math.cos(latitude) * Math.cos(longitude);
        const height = radius * Math.sin(latitude);
        const z = radius * Math.cos(latitude) * Math.sin(longitude);
        points.push([x, height * Math.cos(tilt) - z * Math.sin(tilt), height * Math.sin(tilt) + z * Math.cos(tilt)]);
      }
      const bright = random() > .78;
      circuits.push({ points, shell, bright, color: palette[bright ? 3 : Math.floor(random() * 3)],
        weight: .25 + random() * .86, phase: random() * turn });
    }
  }
  return circuits;
}

export function mountHologram(canvas, hero) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const circuits = buildCircuits();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  let frame = 0;
  let size = 0;
  let elapsed = 0;
  let previous = 0;
  let previousState;
  let stateStart = 0;

  function paint(now) {
    frame = 0;
    if (!size) return;
    const state = hero.dataset.assistantState;
    if (previousState !== state) {
      previousState = state;
      stateStart = now;
    }
    elapsed += motion.matches ? 0 : Math.min(36, now - (previous || now)) / 1000;
    previous = now;
    const speaking = state === 'speaking';
    const listening = state === 'listening';
    const phase = ((now - stateStart) % 1080) / 1080;
    const heartbeat = speaking && !motion.matches
      ? Math.exp(-((phase - .14) ** 2) / .003) + .66 * Math.exp(-((phase - .34) ** 2) / .004)
      : 0;
    ctx.setTransform(size / 480, 0, 0, size / 480, size / 2, size / 2);
    ctx.clearRect(-240, -240, 480, 480);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const light = ctx.createRadialGradient(0, 0, 12, 0, 0, 220);
    light.addColorStop(0, '#1074d846');
    light.addColorStop(.59, '#1249cd29');
    light.addColorStop(.82, '#194a9c23');
    light.addColorStop(1, '#16477800');
    ctx.fillStyle = light;
    ctx.fillRect(-240, -240, 480, 480);

    const rotation = [.16, -.21, .25, -.36, .45].map(speed => {
      const angle = elapsed * speed * (speaking || listening ? 1.5 : 1) + .6;
      return [Math.sin(angle), Math.cos(angle)];
    });
    ctx.globalCompositeOperation = 'lighter';
    for (const { points, shell, bright, color, weight, phase } of circuits) {
      const [sin, cos] = rotation[shell];
      let depth = 0;
      let lastX = 0;
      let lastY = 0;
      ctx.beginPath();
      points.forEach(([x, y, z], index) => {
        const spun = z * cos - x * sin;
        const perspective = (1 + heartbeat * .074) * 650 / (650 - spun);
        lastX = (x * cos + z * sin) * perspective;
        lastY = (y * .974 - spun * .226) * perspective;
        depth += spun;
        if (index === 0) ctx.moveTo(lastX, lastY);
        else ctx.lineTo(lastX, lastY);
      });
      const flicker = .84 + .16 * Math.cos(elapsed * 2.2 + phase);
      const alpha = Math.min(1, (.23 + depth / points.length / 970 + (bright ? .29 : 0)) * flicker + heartbeat * .23);
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha * .26;
      ctx.lineWidth = weight + 3.3;
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = weight;
      ctx.stroke();
      if (bright) {
        ctx.fillStyle = color;
        ctx.fillRect(lastX - .8, lastY - .8, 1.6, 1.6);
      }
    }
    if (visible && !document.hidden && !motion.matches && (speaking || listening)) {
      frame = requestAnimationFrame(paint);
    }
  }

  function refresh() {
    if (!frame && visible && !document.hidden) {
      previous = 0;
      frame = requestAnimationFrame(paint);
    }
  }

  new ResizeObserver(([entry]) => {
    size = Math.round(entry.contentRect.width * Math.min(devicePixelRatio, 2));
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
    refresh();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  new MutationObserver(refresh).observe(hero, { attributes: true, attributeFilter: ['data-assistant-state'] });
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
}

(function attachOpeningAnimation(global) {
  "use strict";

  const DEFAULT_CONFIG = {
    text: "Flow in Life",
    eyebrow: "OPENING ANIMATION",
    tagline: "Design your life as a living system.",
    meta: "2026",
    duration: 6000,
    maxParticles: 11000,
    densityGap: 3,
    fontFamily: '"Avenir Next", "Helvetica Neue", ui-sans-serif, system-ui, sans-serif',
    fontWeight: 780,
    textWidth: 0.72,
    textY: 0.5,
    showCoverText: true,
    colors: {
      background: "#050507",
      primary: [238, 244, 255],
      accentA: [148, 104, 255],
      accentB: [88, 255, 178],
      textA: "#f4f6ff",
      textB: "#e7dcff",
      textC: "#b6ffd9"
    }
  };

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuad = (t) => 1 - (1 - t) * (1 - t);
  const smootherStep = (t) => t * t * t * (t * (t * 6 - 15) + 10);

  function mergeConfig(config) {
    return {
      ...DEFAULT_CONFIG,
      ...config,
      colors: {
        ...DEFAULT_CONFIG.colors,
        ...(config && config.colors ? config.colors : {})
      }
    };
  }

  function rgba(rgb, alpha) {
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
  }

  function createOpeningAnimation(userConfig) {
    const config = mergeConfig(userConfig || {});
    const canvas = config.canvas;
    if (!canvas) throw new Error("OpeningAnimation requires a canvas element.");

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is not available.");

    const stage = canvas.parentElement || canvas;
    let width = 0;
    let height = 0;
    let particles = [];
    let ambient = [];
    let startedAt = performance.now();
    let frameId = null;
    let destroyed = false;
    let reducedMotion = false;

    function pathWriteProgress(elapsed) {
      return easeOutQuad(clamp((elapsed - 120) / 2450, 0, 1));
    }

    function colorFor(kind) {
      if (kind === 1) return config.colors.accentB;
      if (kind === 2) return [197, 167, 255];
      return config.colors.primary;
    }

    function setTextFont(context) {
      let fontSize = Math.round(clamp(width * 0.15, 72, height * 0.28));
      do {
        context.font = `${config.fontWeight} ${fontSize}px ${config.fontFamily}`;
        if (context.measureText(config.text).width <= width * config.textWidth) break;
        fontSize -= 2;
      } while (fontSize > 36);
      return fontSize;
    }

    function drawTextMask(context) {
      setTextFont(context);
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(config.text, width / 2, height * config.textY);
    }

    function sampleTextTargets() {
      const mask = document.createElement("canvas");
      mask.width = width;
      mask.height = height;
      const mctx = mask.getContext("2d", { willReadFrequently: true });
      if (!mctx) return [];

      mctx.clearRect(0, 0, width, height);
      mctx.fillStyle = "#fff";
      drawTextMask(mctx);

      const pixels = mctx.getImageData(0, 0, width, height).data;
      const gap = width > 1400 ? Math.max(4, config.densityGap) : config.densityGap;
      const targets = [];

      for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
          if (pixels[(y * width + x) * 4 + 3] > 80) {
            targets.push({
              x: x + (Math.random() - 0.5) * 1.15,
              y: y + (Math.random() - 0.5) * 1.15
            });
          }
        }
      }

      targets.sort((a, b) => a.x - b.x || a.y - b.y);
      const maxTargets = Math.min(config.maxParticles, targets.length);
      if (targets.length <= maxTargets) return targets;
      if (maxTargets <= 1) return targets.slice(0, maxTargets);

      return Array.from({ length: maxTargets }, (_, index) => {
        const targetIndex = Math.round(index * (targets.length - 1) / (maxTargets - 1));
        return targets[targetIndex];
      });
    }

    function pathPoint(progress) {
      const baseRadius = Math.min(width, height);
      const centerX = width * 0.5;
      const centerY = height * 0.49;
      const t = progress * Math.PI * 2;

      return {
        x: centerX + Math.sin(t) * baseRadius * 0.44,
        y: centerY + Math.sin(t) * Math.cos(t) * baseRadius * 0.27,
        z: Math.cos(t) * 0.7
      };
    }

    function buildParticles() {
      const targets = sampleTextTargets();
      const lastIndex = Math.max(1, targets.length - 1);

      particles = targets.map((target, index) => {
        const order = index / lastIndex;
        const pathSeed = 0.025 + order * 0.95;
        const anchor = pathPoint(pathSeed);
        const theta = Math.random() * Math.PI * 2;

        return {
          start: {
            x: anchor.x + Math.cos(theta) * (1 + Math.random() * 5),
            y: anchor.y + Math.sin(theta) * (1 + Math.random() * 5)
          },
          target,
          order,
          pathSeed,
          phase: Math.random() * Math.PI * 2,
          driftSpeed: 0.00066 + Math.random() * 0.00072,
          pathSpeed: 0.12 + Math.random() * 0.08,
          direction: Math.random() > 0.5 ? 1 : -1,
          size: 0.34 + Math.pow(Math.random(), 2) * 1.72,
          alpha: 0.32 + Math.random() * 0.52,
          colorKind: Math.random() < 0.7 ? 0 : (Math.random() < 0.64 ? 1 : 2),
          glow: Math.random() < 0.09
        };
      });
    }

    function buildAmbient() {
      const count = Math.round(clamp((width * height) / 7600, 120, 260));
      ambient = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        phase: Math.random() * Math.PI * 2,
        speed: 0.00016 + Math.random() * 0.00028,
        size: 0.36 + Math.random() * 1.25,
        alpha: 0.035 + Math.random() * 0.12,
        colorKind: Math.random() < 0.52 ? 1 : 2
      }));
    }

    function resize() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      buildAmbient();
    }

    function drawBackground(elapsed) {
      const breath = Math.sin(elapsed * 0.00065) * 0.5 + 0.5;
      const accentA = config.colors.accentA;
      const accentB = config.colors.accentB;

      ctx.fillStyle = config.colors.background;
      ctx.fillRect(0, 0, width, height);

      const violet = ctx.createRadialGradient(
        width * (0.18 + breath * 0.035), height * 0.21, 0,
        width * 0.2, height * 0.22, Math.min(width, height) * 0.74
      );
      violet.addColorStop(0, rgba(accentA, 0.24));
      violet.addColorStop(0.5, rgba(accentA, 0.07));
      violet.addColorStop(1, rgba(accentA, 0));
      ctx.fillStyle = violet;
      ctx.fillRect(0, 0, width, height);

      const green = ctx.createRadialGradient(
        width * (0.76 - breath * 0.03), height * 0.58, 0,
        width * 0.76, height * 0.58, Math.min(width, height) * 0.65
      );
      green.addColorStop(0, rgba(accentB, 0.145));
      green.addColorStop(0.52, rgba(accentB, 0.04));
      green.addColorStop(1, rgba(accentB, 0));
      ctx.fillStyle = green;
      ctx.fillRect(0, 0, width, height);

      const centerGlow = ctx.createRadialGradient(
        width * 0.5, height * 0.5, 0,
        width * 0.5, height * 0.5, Math.min(width, height) * 0.58
      );
      centerGlow.addColorStop(0, rgba(config.colors.primary, 0.05));
      centerGlow.addColorStop(0.56, rgba(accentB, 0.02));
      centerGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, width, height);

      const floorFade = ctx.createLinearGradient(0, height * 0.48, 0, height);
      floorFade.addColorStop(0, "rgba(5,5,7,0)");
      floorFade.addColorStop(0.64, "rgba(5,5,7,0.08)");
      floorFade.addColorStop(1, "rgba(5,5,7,0.66)");
      ctx.fillStyle = floorFade;
      ctx.fillRect(0, 0, width, height);
    }

    function drawAmbient(elapsed) {
      const fieldT = 1 - clamp((elapsed - config.duration * 0.7) / 1500, 0, 1) * 0.44;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const dot of ambient) {
        const x = dot.x + Math.sin(elapsed * dot.speed + dot.phase) * 18;
        const y = dot.y + Math.cos(elapsed * dot.speed * 0.82 + dot.phase) * 10;
        const twinkle = 0.55 + Math.sin(elapsed * 0.001 + dot.phase) * 0.45;
        ctx.beginPath();
        ctx.fillStyle = rgba(colorFor(dot.colorKind), dot.alpha * fieldT * (0.45 + twinkle * 0.55));
        ctx.arc(x, y, dot.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function pointAt(particle, elapsed) {
      const flowT = smootherStep(clamp((elapsed - 360) / 1900, 0, 1));
      const pressureT = smootherStep(clamp((elapsed - 1520) / 1120, 0, 1));
      const gatherStart = config.duration * 0.45 + smootherStep(particle.order) * 860;
      const gatherT = smootherStep(clamp((elapsed - gatherStart) / 1450, 0, 1));
      const settleT = smootherStep(clamp((elapsed - config.duration * 0.78) / 760, 0, 1));
      const pathWriteT = pathWriteProgress(elapsed);
      const birthT = smootherStep(clamp((pathWriteT - particle.order * 0.82 - 0.012) / 0.15, 0, 1));
      const travelT = smootherStep(clamp((elapsed - 430) / 2500, 0, 1));
      const pathDrift = Math.sin(elapsed * 0.0005 + particle.phase) * 0.006 * (1 - gatherT);
      const pathProgress = (particle.pathSeed + travelT * particle.pathSpeed + pathDrift) % 1;
      const orbit = pathPoint(pathProgress);

      let x = lerp(particle.start.x, orbit.x, birthT);
      let y = lerp(particle.start.y, orbit.y, birthT);
      let z = lerp(-0.25, orbit.z, birthT);

      const cloudBreath = 1 - gatherT;
      const flow = flowT * cloudBreath;
      x += particle.direction * Math.sin(elapsed * particle.driftSpeed + particle.phase) * 6 * flow;
      y += Math.cos(elapsed * (particle.driftSpeed * 0.82) + particle.phase) * 5.2 * flow;
      z += Math.sin(elapsed * (particle.driftSpeed * 0.65) + particle.phase) * 0.1 * flow;

      const pressure = pressureT * cloudBreath;
      x = width * 0.5 + (x - width * 0.5) * (1 + pressure * 0.045);
      y = height * 0.5 + (y - height * 0.5) * (1 - pressure * 0.075);
      x += Math.sin(elapsed * 0.0017 + particle.phase) * 5.8 * pressure;
      z += pressure * 0.09;

      if (gatherT > 0) {
        const slip = Math.pow(1 - gatherT, 2);
        const curve = Math.sin(particle.order * Math.PI * 2 + elapsed * 0.001);
        const magneticX = particle.target.x + Math.sin(elapsed * 0.0065 + particle.phase) * 7 * slip + curve * 4 * slip;
        const magneticY = particle.target.y + Math.cos(elapsed * 0.0058 + particle.phase) * 3 * slip;
        x = lerp(x, magneticX, gatherT);
        y = lerp(y, magneticY, gatherT);
        z = lerp(z, 0.35, gatherT);
      }

      if (settleT > 0) {
        const shimmer = 1 - settleT;
        const finalX = particle.target.x + Math.sin(elapsed * 0.002 + particle.phase) * shimmer * 0.3;
        const finalY = particle.target.y + Math.cos(elapsed * 0.0018 + particle.phase) * shimmer * 0.24;
        x = lerp(x, finalX, settleT);
        y = lerp(y, finalY, settleT);
        z = lerp(z, 0.45, settleT);
      }

      return { x, y, z };
    }

    function drawFlowWake(elapsed) {
      const fadeIn = clamp(elapsed / 760, 0, 1);
      const fadeOut = 1 - smootherStep(clamp((elapsed - config.duration * 0.47) / 900, 0, 1));
      const alpha = fadeIn * fadeOut;
      if (alpha <= 0) return;

      const writeProgress = pathWriteProgress(elapsed);
      function strokePathSegment(strokeAlpha, strokeWidth, from, to) {
        const start = clamp(from, 0, 1);
        const end = clamp(to, 0, 1);
        if (end <= start) return;

        ctx.beginPath();
        const steps = Math.max(4, Math.round(240 * (end - start)));
        for (let i = 0; i <= steps; i += 1) {
          const point = pathPoint(start + (i / steps) * (end - start));
          if (i === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        }
        ctx.strokeStyle = rgba(config.colors.accentB, strokeAlpha * alpha);
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      strokePathSegment(0.11, 1.4, Math.max(0, writeProgress - 0.3), writeProgress);
      strokePathSegment(0.052, 7.5, Math.max(0, writeProgress - 0.12), writeProgress);
      strokePathSegment(0.03, 15.5, Math.max(0, writeProgress - 0.055), writeProgress);
      ctx.restore();
    }

    function drawSoftWord(elapsed) {
      const textT = smootherStep(clamp((elapsed - config.duration * 0.76) / 900, 0, 1));
      if (textT <= 0) return;

      ctx.save();
      ctx.globalAlpha = textT * 0.16;
      const wordGradient = ctx.createLinearGradient(width * 0.2, height * config.textY, width * 0.8, height * config.textY);
      wordGradient.addColorStop(0, config.colors.textA);
      wordGradient.addColorStop(0.48, config.colors.textB);
      wordGradient.addColorStop(1, config.colors.textC);
      ctx.fillStyle = wordGradient;
      ctx.shadowBlur = 28;
      ctx.shadowColor = rgba(config.colors.accentA, 0.35);
      drawTextMask(ctx);
      ctx.globalAlpha = textT * 0.05;
      ctx.shadowBlur = 34;
      ctx.shadowColor = rgba(config.colors.accentB, 0.3);
      drawTextMask(ctx);
      ctx.restore();
    }

    function drawCoverText(elapsed) {
      if (!config.showCoverText) return;
      const metaT = smootherStep(clamp((elapsed - 580) / 900, 0, 1));
      const finalT = smootherStep(clamp((elapsed - config.duration * 0.7) / 1000, 0, 1));

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.44 * metaT;
      ctx.font = `500 ${Math.round(clamp(width * 0.011, 12, 18))}px ${config.fontFamily}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#dce7f5";
      ctx.fillText(config.eyebrow, width * 0.06, height * 0.075);

      ctx.globalAlpha = 0.28 * metaT;
      ctx.font = `400 ${Math.round(clamp(width * 0.0095, 10, 15))}px ${config.fontFamily}`;
      ctx.fillText("DYNAMIC APP OPENING / CANVAS MOTION", width * 0.06, height * 0.105);

      ctx.globalAlpha = 0.32 * finalT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `420 ${Math.round(clamp(width * 0.018, 18, 30))}px ${config.fontFamily}`;
      ctx.fillStyle = "rgba(236,246,255,0.84)";
      ctx.shadowBlur = 18;
      ctx.shadowColor = rgba(config.colors.accentB, 0.16);
      ctx.fillText(config.tagline, width * 0.5, height * 0.68);

      ctx.globalAlpha = 0.28 * metaT;
      ctx.textAlign = "right";
      ctx.font = `400 ${Math.round(clamp(width * 0.0095, 10, 14))}px ${config.fontFamily}`;
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(236,246,255,0.76)";
      ctx.fillText(config.meta, width * 0.94, height * 0.9);
      ctx.restore();
    }

    function renderAt(elapsed) {
      drawBackground(elapsed);
      drawAmbient(elapsed);
      drawFlowWake(elapsed);

      const writeProgress = pathWriteProgress(elapsed);
      const gatherT = clamp((elapsed - config.duration * 0.45) / 2100, 0, 1);
      const finalT = clamp((elapsed - config.duration * 0.78) / 760, 0, 1);
      const trailT = smootherStep(clamp((elapsed - 580) / 1500, 0, 1)) * (1 - finalT * 0.9);

      if (trailT > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        for (let i = 0; i < particles.length; i += 4) {
          const particle = particles[i];
          const from = pointAt(particle, elapsed - 154);
          const mid = pointAt(particle, elapsed - 76);
          const to = pointAt(particle, elapsed);
          const front = clamp((to.z + 1) / 2, 0, 1);
          const rgb = colorFor(particle.colorKind);
          ctx.beginPath();
          ctx.strokeStyle = rgba(rgb, 0.024 * trailT * (0.38 + front));
          ctx.lineWidth = 0.24 + front * 0.5;
          ctx.moveTo(from.x, from.y);
          ctx.quadraticCurveTo(mid.x, mid.y, to.x, to.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const particle of particles) {
        const particleBirth = smootherStep(clamp((writeProgress - particle.order * 0.82 - 0.012) / 0.15, 0, 1));
        if (particleBirth <= 0) continue;

        const point = pointAt(particle, elapsed);
        const front = clamp((point.z + 1) / 2, 0, 1);
        const depthScale = 0.68 + front * 0.76;
        const pulse = 1 + Math.sin(elapsed * 0.0014 + particle.phase) * 0.016 * (1 - finalT);
        const size = particle.size * depthScale * pulse * (1 + finalT * 0.02);
        const alpha = particle.alpha * particleBirth * (0.42 + front * 0.58) * (0.8 + gatherT * 0.2);
        const rgb = colorFor(particle.colorKind);

        if (particle.glow && alpha > 0.2) {
          ctx.beginPath();
          ctx.fillStyle = rgba(rgb, alpha * 0.06);
          ctx.arc(point.x, point.y, size * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.fillStyle = rgba(rgb, alpha);
        ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      drawSoftWord(elapsed);
      drawCoverText(elapsed);
    }

    function render(now) {
      if (destroyed) return;
      const elapsed = reducedMotion ? config.duration : Math.min(now - startedAt, config.duration);
      renderAt(elapsed);
      frameId = requestAnimationFrame(render);
    }

    function replay() {
      startedAt = performance.now();
      buildParticles();
      if (frameId === null) frameId = requestAnimationFrame(render);
    }

    function stop() {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
    }

    function destroy() {
      destroyed = true;
      stop();
      global.removeEventListener("resize", resize);
      canvas.removeEventListener("click", replay);
      if (motionQuery && motionQuery.removeEventListener) motionQuery.removeEventListener("change", updateReducedMotion);
    }

    function updateReducedMotion() {
      reducedMotion = !!(motionQuery && motionQuery.matches);
    }

    const motionQuery = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : null;
    updateReducedMotion();
    if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener("change", updateReducedMotion);

    global.addEventListener("resize", resize);
    canvas.addEventListener("click", replay);
    resize();

    const params = new URLSearchParams(global.location.search);
    const frame = params.get("frame");
    const freezeTime = {
      entry: 420,
      flow: 1500,
      gather: 3550,
      final: config.duration - 550
    }[frame];

    if (typeof freezeTime === "number") {
      requestAnimationFrame(() => {
        resize();
        renderAt(freezeTime);
      });
    } else {
      frameId = requestAnimationFrame(render);
    }

    return {
      replay,
      stop,
      destroy,
      resize,
      renderAt,
      config
    };
  }

  global.OpeningAnimation = {
    createOpeningAnimation
  };
})(window);

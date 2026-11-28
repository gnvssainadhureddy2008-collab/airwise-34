import { useEffect, useRef, useState } from "react";
import { buildCloudTexture, buildGrainTexture, mulberry32 } from "@/components/air/sky/cloudTexture";
import { MOON_SRC } from "@/lib/sky-assets";

const LAYERS = [
  {
    id: "cirrus",
    top: "-2%",
    height: "30vh",
    dur: "140s",
    seed: 7,
    threshold: 0.44,
    soft: 0.14,
    center: 0.42,
    spread: 0.5,
    opacity: 0.6,
  },
  {
    id: "mid",
    top: "4%",
    height: "38vh",
    dur: "90s",
    seed: 23,
    threshold: 0.5,
    soft: 0.16,
    center: 0.48,
    spread: 0.46,
    opacity: 0.8,
  },
  {
    id: "near",
    top: "10%",
    height: "50vh",
    dur: "60s",
    seed: 51,
    threshold: 0.52,
    soft: 0.18,
    center: 0.5,
    spread: 0.44,
    opacity: 0.92,
  },
];

const BIRDS = [
  { top: "15%", dur: "34s", delay: "-4s", scale: 1 },
  { top: "22%", dur: "42s", delay: "-16s", scale: 0.72 },
  { top: "11%", dur: "38s", delay: "-25s", scale: 0.58 },
  { top: "28%", dur: "48s", delay: "-9s", scale: 0.84 },
  { top: "19%", dur: "54s", delay: "-31s", scale: 0.48 },
];

export default function Sky({ paused = false }) {
  const [masks, setMasks] = useState({});
  const [tile, setTile] = useState(512);
  const [grain, setGrain] = useState(null);
  const [stars, setStars] = useState([]);
  const [hidden, setHidden] = useState(false);
  const smogRef = useRef(null);

  useEffect(() => {
    const small = window.innerWidth < 700;
    const size = small ? 320 : 512;
    setTile(size);

    const timers = LAYERS.map((layer, index) =>
      window.setTimeout(() => {
        const url = buildCloudTexture({ ...layer, size });
        if (url) setMasks((prev) => ({ ...prev, [layer.id]: url }));
      }, 60 + index * 180),
    );

    const grainTimer = window.setTimeout(() => {
      const url = buildGrainTexture(96);
      if (url) setGrain(url);
    }, 40);

    const random = mulberry32(5);
    setStars(
      Array.from({ length: 64 }, () => ({
        left: `${(random() * 100).toFixed(2)}%`,
        top: `${(random() * 58).toFixed(2)}%`,
        size: 1 + random() * 2,
        delay: `${(random() * 4).toFixed(2)}s`,
        dur: `${(2.6 + random() * 3.4).toFixed(2)}s`,
      })),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(grainTimer);
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    let frame = 0;
    const apply = () => {
      frame = 0;
      const el = smogRef.current;
      if (!el) return;
      const fade = Math.max(0, 0.34 - window.scrollY / 900);
      el.style.opacity = String(fade);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="air-sky" data-paused={paused || hidden ? "true" : "false"} aria-hidden="true">
      <div className="air-sky-gradient" />

      {LAYERS.map((layer) => {
        const mask = masks[layer.id];
        if (!mask) return null;
        return (
          <div
            key={layer.id}
            className="air-cloud"
            style={{
              top: layer.top,
              height: layer.height,
              "--dur": layer.dur,
              "--tile": `${tile}px`,
              "--drift": `${-tile * 4}px`,
              "--cloud-opacity": layer.opacity,
              WebkitMaskImage: `url(${mask})`,
              maskImage: `url(${mask})`,
            }}
          />
        );
      })}

      <div className="air-stars">
        {stars.map((star, index) => (
          <span
            key={index}
            className="air-star"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              "--tw-dur": star.dur,
            }}
          />
        ))}
      </div>

      <div className="air-sun">
        <div className="air-sun-rays" />
        <div className="air-sun-core" />
      </div>

      <div className="air-moon">
        <img className="air-moon-img" src={MOON_SRC} alt="" decoding="async" />
      </div>

      <div className="air-birds">
        {BIRDS.map((bird, index) => (
          <div
            key={index}
            className="air-bird"
            style={{
              top: bird.top,
              "--fly-dur": bird.dur,
              animationDelay: bird.delay,
            }}
          >
            <svg
              width={Math.round(34 * bird.scale)}
              height={Math.round(16 * bird.scale)}
              viewBox="0 0 40 18"
              fill="none"
            >
              <path
                d="M2 12C8 3 14 3 20 10C26 3 32 3 38 12"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        ))}
      </div>

      <div ref={smogRef} className="air-smog" />
      {grain ? <div className="air-grain" style={{ backgroundImage: `url(${grain})` }} /> : null}
    </div>
  );
}
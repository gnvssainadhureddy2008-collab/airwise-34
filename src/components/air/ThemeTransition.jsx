import { MOON_SRC } from "@/lib/sky-assets";

export default function ThemeTransition({ mode }) {
  if (!mode) return null;
  const nightfall = mode === "nightfall";

  return (
    <div className="air-transition" data-mode={mode} aria-hidden="true">
      <div className="air-transition-bg" />
      <div className="air-transition-stars">
        <span style={{ left: "18%", top: "26%" }} />
        <span style={{ left: "32%", top: "18%" }} />
        <span style={{ left: "47%", top: "30%" }} />
        <span style={{ left: "63%", top: "20%" }} />
        <span style={{ left: "76%", top: "33%" }} />
        <span style={{ left: "86%", top: "24%" }} />
        <span style={{ left: "40%", top: "40%" }} />
        <span style={{ left: "69%", top: "42%" }} />
      </div>

      <div className="air-orb air-orb-sun" />
      <div className="air-orb air-orb-moon">
        <img src={MOON_SRC} alt="" decoding="async" />
      </div>

      <div className="air-bar air-bar-top" />
      <div className="air-bar air-bar-bottom" />

      <p className="air-title">{nightfall ? "Nightfall" : "Sunrise"}</p>
    </div>
  );
}
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import { SCENES, SCENE_MS } from "@/components/air/tutorial-scenes";

export default function Tutorial({ onClose }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [finished, setFinished] = useState(false);
  const [ready, setReady] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const closeRef = useRef(null);

  const scene = SCENES[index];
  const last = index === SCENES.length - 1;

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Load every scene photo up front, so a step never sits blank while its image downloads.
  useEffect(() => {
    let alive = true;
    const photos = SCENES.map((item) => {
      const photo = new window.Image();
      photo.src = item.image;
      return photo;
    });

    const unlock = () => {
      if (alive) setReady(true);
    };

    if (photos[0].complete) unlock();
    else {
      photos[0].onload = unlock;
      photos[0].onerror = unlock;
    }

    return () => {
      alive = false;
    };
  }, []);

  // A deadline-driven tick: if the browser throttles a timer, the step still
  // advances as soon as it can instead of stopping on the first scene.
  useEffect(() => {
    if (!playing || finished || !ready) return undefined;

    const deadline = Date.now() + SCENE_MS;
    let timer = 0;

    const step = () => {
      const left = deadline - Date.now();
      if (left > 0) {
        timer = window.setTimeout(step, left);
        return;
      }
      if (last) setFinished(true);
      else setIndex((value) => value + 1);
    };

    timer = window.setTimeout(step, SCENE_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, finished, last, ready, runKey]);

  const restart = () => {
    setIndex(0);
    setFinished(false);
    setPlaying(true);
    setRunKey((key) => key + 1);
  };

  const toggle = () => {
    if (finished) {
      restart();
      return;
    }
    if (!playing) setRunKey((key) => key + 1);
    setPlaying(!playing);
  };

  return (
    <div className="air-tutorial" role="dialog" aria-modal="true" aria-label="AirWise tutorial">
      <div className="air-tutorial-card" style={{ "--scene-ms": `${SCENE_MS}ms` }}>
        <div className="air-tutorial-stage">
          <img
            key={scene.image}
            className="air-tutorial-photo"
            src={scene.image}
            alt=""
            loading="eager"
            decoding="async"
          />
          <div className="air-tutorial-veil" />

          <div key={index} className="air-tutorial-copy">
            <p className="air-tutorial-kicker">{scene.kicker}</p>
            <h2 className="air-tutorial-title">{scene.title}</h2>
            <p className="air-tutorial-text">{scene.body}</p>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="air-tutorial-close air-focus"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="air-tutorial-controls">
          <div className="air-tutorial-progress">
            {SCENES.map((item, position) => (
              <span key={item.title} className="air-tutorial-seg">
                <span
                  key={`${position}-${index}-${runKey}`}
                  className="air-tutorial-fill"
                  data-state={position < index || finished ? "full" : position === index ? "active" : "idle"}
                  style={{ animationPlayState: playing ? "running" : "paused" }}
                />
              </span>
            ))}
          </div>

          <div className="air-tutorial-actions">
            <button
              type="button"
              onClick={toggle}
              aria-label={finished ? "Replay tutorial" : playing ? "Pause tutorial" : "Play tutorial"}
              className="air-tutorial-play air-focus"
            >
              {finished ? (
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
              ) : playing ? (
                <Pause className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Play className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <p className="air-tutorial-step" aria-live="polite">
              {finished ? "Tour complete" : `Step ${index + 1} of ${SCENES.length}`}
            </p>

            <button type="button" onClick={onClose} className="air-btn air-focus h-11 px-5 text-[14px]">
              {finished ? "Start exploring" : "Skip tour"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
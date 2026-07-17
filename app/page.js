"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { matchDish, suggestionsFor, genericSteps } from "../lib/recipes";
import { todayISO, formatTime, buildTimeline } from "../lib/time";

const STORAGE_KEY = "dinnerCountdownState_v2";

function uid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function buildDishSteps(templateSteps) {
  return templateSteps.map((s) => ({
    id: uid(),
    label: s.label,
    offset: s.offset ?? s.offsetMinutes ?? 0,
    done: false
  }));
}

async function fetchAiSteps(query) {
  const res = await fetch("/api/parse-dish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error(data.error || "AI request failed");
  }
  return { steps: data.steps };
}

async function fetchAiStepsFromUrl(url) {
  const res = await fetch("/api/parse-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error(data.error || "AI request failed");
  }
  return { steps: data.steps, name: data.name };
}

const URL_PATTERN = /^https?:\/\/\S+$/i;

export default function Home() {
  const [hydrated, setHydrated] = useState(false);
  const [mealDate, setMealDate] = useState("");
  const [mealTime, setMealTime] = useState("19:00");
  const [dishes, setDishes] = useState([]);
  const [dishInput, setDishInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [now, setNow] = useState(new Date());
  const [micSupported, setMicSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  // ---------- Load / save state ----------
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setMealDate(parsed.mealDate || todayISO());
        setMealTime(parsed.mealTime || "19:00");
        setDishes(Array.isArray(parsed.dishes) ? parsed.dishes : []);
      } else {
        setMealDate(todayISO());
      }
    } catch {
      setMealDate(todayISO());
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mealDate, mealTime, dishes }));
  }, [mealDate, mealTime, dishes, hydrated]);

  // ---------- Live clock for past/next highlighting ----------
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  // ---------- Voice input ----------
  useEffect(() => {
    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setMicSupported(false);
      return;
    }
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setDishInput(transcript);
      setSuggestions(suggestionsFor(transcript));
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setMicSupported(true);
  }, []);

  const toggleMic = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    if (listening) {
      recognition.stop();
      return;
    }
    try {
      recognition.start();
      setListening(true);
    } catch {
      // recognition already running
    }
  };

  // ---------- Add dish flow ----------
  const applyAiResult = useCallback((dishId, { steps, name }) => {
    setDishes((prev) =>
      prev.map((d) =>
        d.id === dishId
          ? {
              ...d,
              name: name || d.name,
              status: "ready",
              aiGenerated: true,
              estimated: false,
              aiError: null,
              steps: buildDishSteps(steps)
            }
          : d
      )
    );
  }, []);

  const applyAiFailure = useCallback((dishId, message, fallbackName) => {
    setDishes((prev) =>
      prev.map((d) =>
        d.id === dishId
          ? {
              ...d,
              status: "ready",
              aiGenerated: false,
              estimated: true,
              aiError: message,
              steps: d.steps.length ? d.steps : buildDishSteps(genericSteps(fallbackName))
            }
          : d
      )
    );
  }, []);

  const addDish = useCallback(async () => {
    const query = dishInput.trim();
    if (!query) return;
    setDishInput("");
    setSuggestions([]);

    if (URL_PATTERN.test(query)) {
      const tempId = uid();
      setDishes((prev) => [
        ...prev,
        {
          id: tempId,
          name: query,
          course: "Custom",
          status: "loading",
          estimated: false,
          aiGenerated: false,
          aiError: null,
          sourceUrl: query,
          steps: []
        }
      ]);
      try {
        const result = await fetchAiStepsFromUrl(query);
        applyAiResult(tempId, result);
      } catch (err) {
        applyAiFailure(tempId, err.message, query);
      }
      return;
    }

    const matched = matchDish(query);
    if (matched) {
      setDishes((prev) => [
        ...prev,
        {
          id: uid(),
          name: matched.name,
          course: matched.course,
          status: "ready",
          estimated: false,
          aiGenerated: false,
          aiError: null,
          sourceUrl: null,
          steps: buildDishSteps(matched.steps)
        }
      ]);
      return;
    }

    const tempId = uid();
    setDishes((prev) => [
      ...prev,
      { id: tempId, name: query, course: "Custom", status: "loading", estimated: false, aiGenerated: false, aiError: null, sourceUrl: null, steps: [] }
    ]);

    try {
      const result = await fetchAiSteps(query);
      applyAiResult(tempId, result);
    } catch (err) {
      applyAiFailure(tempId, err.message, query);
    }
  }, [dishInput, applyAiResult, applyAiFailure]);

  const regenerateWithAi = useCallback(
    async (dish) => {
      setDishes((prev) => prev.map((d) => (d.id === dish.id ? { ...d, status: "loading" } : d)));
      try {
        const result = dish.sourceUrl ? await fetchAiStepsFromUrl(dish.sourceUrl) : await fetchAiSteps(dish.name);
        applyAiResult(dish.id, result);
      } catch (err) {
        applyAiFailure(dish.id, err.message, dish.name);
      }
    },
    [applyAiResult, applyAiFailure]
  );

  const removeDish = (dishId) => setDishes((prev) => prev.filter((d) => d.id !== dishId));

  const removeStep = (dishId, stepId) =>
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, steps: d.steps.filter((s) => s.id !== stepId) } : d))
    );

  const addStep = (dishId) =>
    setDishes((prev) =>
      prev.map((d) =>
        d.id === dishId ? { ...d, steps: [...d.steps, { id: uid(), label: "New step", offset: 30, done: false }] } : d
      )
    );

  const updateStepLabel = (dishId, stepId, label) =>
    setDishes((prev) =>
      prev.map((d) =>
        d.id === dishId ? { ...d, steps: d.steps.map((s) => (s.id === stepId ? { ...s, label } : s)) } : d
      )
    );

  const updateStepOffset = (dishId, stepId, offset) =>
    setDishes((prev) =>
      prev.map((d) =>
        d.id === dishId ? { ...d, steps: d.steps.map((s) => (s.id === stepId ? { ...s, offset } : s)) } : d
      )
    );

  const toggleStepDone = (dishId, stepId, done) =>
    setDishes((prev) =>
      prev.map((d) =>
        d.id === dishId ? { ...d, steps: d.steps.map((s) => (s.id === stepId ? { ...s, done } : s)) } : d
      )
    );

  const resetAll = () => {
    if (!confirm("Clear all dishes and reset the meal time?")) return;
    setMealDate(todayISO());
    setMealTime("19:00");
    setDishes([]);
  };

  const timelineGroups = buildTimeline(dishes, mealDate, mealTime, now);

  return (
    <>
      <header className="app-header">
        <div className="logo">
          <svg
            className="logo-icon"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M19 6H29" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M24 6V10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M9 13L12.5 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M39 13L35.5 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="24" cy="27" r="15" stroke="currentColor" strokeWidth="3" />
            <path d="M24 27L24 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M24 27L29.5 30" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <h1>Plan my cook</h1>
        </div>
        <p className="tagline">Work backwards from your eating time to a full cooking runsheet</p>
      </header>

      <main>
        <section className="card">
          <h2>When do you want to eat?</h2>
          <div className="meal-row">
            <div>
              <label htmlFor="mealDate">Date</label>
              <input
                type="date"
                id="mealDate"
                value={mealDate}
                onChange={(e) => setMealDate(e.target.value || todayISO())}
              />
            </div>
            <div>
              <label htmlFor="mealTime">Time</label>
              <input
                type="time"
                id="mealTime"
                value={mealTime}
                onChange={(e) => setMealTime(e.target.value || "19:00")}
              />
            </div>
          </div>
        </section>

        <section className="card editor-section">
          <h2>Add a dish</h2>
          <div className="add-row-free">
            <div className="input-with-mic">
              <input
                type="text"
                placeholder="e.g. roast lamb, apple pie, or paste a recipe link..."
                autoComplete="off"
                value={dishInput}
                onChange={(e) => {
                  setDishInput(e.target.value);
                  setSuggestions(suggestionsFor(e.target.value));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addDish();
                  }
                }}
              />
              <button
                type="button"
                className={`mic-btn${listening ? " listening" : ""}`}
                onClick={toggleMic}
                disabled={!micSupported}
                title={micSupported ? "Speak dish name" : "Voice input isn't supported in this browser"}
              >
                🎤
              </button>
            </div>
            <button className="btn-primary" onClick={addDish}>
              Add
            </button>
          </div>

          {suggestions.length > 0 && (
            <ul className="suggestions">
              {suggestions.map((d) => (
                <li
                  key={d.name}
                  onClick={() => {
                    setDishInput(d.name);
                    setSuggestions([]);
                  }}
                >
                  {d.name}
                </li>
              ))}
            </ul>
          )}

          {!micSupported && hydrated && (
            <p className="small-note">Voice input isn&rsquo;t supported in this browser — try Chrome (Android/desktop) or Safari on iOS 14.5+.</p>
          )}
          <p className="small-note">
            Type or say a dish, or paste a link to a recipe page. Known dishes get matched instantly; anything else
            (including recipe links) is sent to Claude to generate a timeline, editable afterwards.
          </p>
        </section>

        <section className="card editor-section">
          <h2>Your dishes</h2>
          <div>
            {dishes.length === 0 && <div className="empty-state">No dishes added yet. Add one above to get started.</div>}
            {dishes.map((dish) => (
              <div className="dish-card" key={dish.id}>
                <div className="dish-card-head">
                  <div>
                    <div className="dish-course-tag">{dish.course}</div>
                    <h3>
                      {dish.name}
                      {dish.estimated && <span className="badge badge-estimated">Estimated</span>}
                      {dish.aiGenerated && <span className="badge badge-ai">AI generated</span>}
                    </h3>
                    {dish.sourceUrl && (
                      <a className="source-link" href={dish.sourceUrl} target="_blank" rel="noopener noreferrer">
                        🔗 View original recipe
                      </a>
                    )}
                  </div>
                  <div className="dish-card-actions">
                    <button className="btn-danger-ghost" onClick={() => removeDish(dish.id)}>
                      Remove dish
                    </button>
                    {dish.status !== "loading" && (
                      <button className="btn-ghost" onClick={() => regenerateWithAi(dish)}>
                        ✨ Ask AI for steps
                      </button>
                    )}
                  </div>
                </div>

                {dish.status === "loading" ? (
                  <div className="loading-row">
                    <span className="spinner" />
                    {dish.sourceUrl ? "Reading recipe & asking AI..." : "Asking AI for steps..."}
                  </div>
                ) : (
                  <>
                    {dish.steps.map((step) => (
                      <div className="step-row" key={step.id}>
                        <input
                          type="text"
                          value={step.label}
                          onChange={(e) => updateStepLabel(dish.id, step.id, e.target.value)}
                        />
                        <div className="step-offset-wrap">
                          <input
                            type="number"
                            min="0"
                            value={step.offset}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              updateStepOffset(dish.id, step.id, isNaN(v) ? 0 : Math.max(0, v));
                            }}
                          />
                          <span>min</span>
                        </div>
                        <button className="btn-danger-ghost" title="Remove step" onClick={() => removeStep(dish.id, step.id)}>
                          ✕
                        </button>
                      </div>
                    ))}
                    <button className="btn-ghost" style={{ marginTop: 6 }} onClick={() => addStep(dish.id)}>
                      + Add step
                    </button>
                    {dish.aiError && <p className="error-note">Couldn&rsquo;t reach AI: {dish.aiError}. Showing placeholder steps instead.</p>}
                  </>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>Cooking timeline</h2>
          {timelineGroups.length === 0 ? (
            <div className="empty-state">Your step-by-step runsheet will appear here once you add dishes.</div>
          ) : (
            <ul className="timeline">
              {timelineGroups.map((group) => (
                <li key={group.timeKey}>
                  <div className="timeline-time">
                    <span className={group.isServeTime ? "serve-marker" : ""}>
                      {formatTime(group.time)}
                      {group.isServeTime ? " — Serve!" : ""}
                    </span>
                    {group.tag && <span className="day-tag">{group.tag}</span>}
                  </div>
                  <ul className="timeline" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {group.items.map((item) => {
                      let className = "timeline-item";
                      if (item.step.done) className += " done";
                      else if (item.isPast) className += " past";
                      if (item.isNextUp) className += " now-next";
                      return (
                        <li className={className} key={item.step.id}>
                          <input
                            type="checkbox"
                            checked={!!item.step.done}
                            onChange={(e) => toggleStepDone(item.dishId, item.step.id, e.target.checked)}
                          />
                          <div className="step-text">
                            <span className="step-label">{item.step.label}</span>
                            <span className="dish-label">{item.dishName}</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          )}
          <div className="footer-actions no-print">
            <button className="btn-secondary" onClick={() => window.print()}>
              🖨️ Print runsheet
            </button>
            <button className="btn-secondary" onClick={resetAll}>
              Reset
            </button>
          </div>
        </section>
      </main>
    </>
  );
}

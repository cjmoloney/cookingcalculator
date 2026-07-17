export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function getMealDateTime(mealDate, mealTime) {
  const [y, mo, d] = (mealDate || todayISO()).split("-").map(Number);
  const [h, mi] = (mealTime || "19:00").split(":").map(Number);
  return new Date(y, mo - 1, d, h, mi, 0, 0);
}

export function formatTime(d) {
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  let h12 = h % 12;
  if (h12 === 0) h12 = 12;
  const mm = String(m).padStart(2, "0");
  return `${h12}:${mm} ${ampm}`;
}

export function dayTag(stepDate, mealDate) {
  const strip = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((strip(mealDate) - strip(stepDate)) / 86400000);
  if (diffDays <= 0) return null;
  if (diffDays === 1) return "Day before";
  return `${diffDays} days before`;
}

// Flattens all dishes' steps into one sorted timeline, grouped by clock time.
// Returns an array of { timeKey, time, tag, isServeTime, items: [{dishId, dishName, step}] }
export function buildTimeline(dishes, mealDate, mealTime, now) {
  const mealDateTime = getMealDateTime(mealDate, mealTime);
  const flat = [];

  dishes.forEach((dish) => {
    if (dish.status === "loading") return;
    dish.steps.forEach((step) => {
      const time = new Date(mealDateTime.getTime() - step.offset * 60000);
      flat.push({ dishId: dish.id, dishName: dish.name, step, time });
    });
  });

  flat.sort((a, b) => a.time - b.time);

  const futureNotDone = flat.filter((i) => !i.step.done && i.time >= now);
  const nextUpId = futureNotDone.length > 0 ? futureNotDone[0].step.id : null;

  const groups = [];
  let lastKey = null;
  flat.forEach((item) => {
    const key = item.time.getTime();
    const isServeTime = item.step.offset === 0 && key === mealDateTime.getTime();
    const isPast = item.time < now;
    const isNextUp = item.step.id === nextUpId;

    if (key !== lastKey) {
      groups.push({
        timeKey: key,
        time: item.time,
        tag: dayTag(item.time, mealDateTime),
        isServeTime,
        items: []
      });
      lastKey = key;
    }
    groups[groups.length - 1].items.push({ ...item, isPast, isNextUp });
  });

  return groups;
}

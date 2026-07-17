// Built-in recipe library: dish name -> steps, each step is
// { label, offset } where offset = minutes before the meal is served.

export const RECIPES = {
  "Mains": [
    { name: "Roast Lamb Leg (slow-roasted, pull-apart)", steps: [
      { label: "Marinate/season lamb", offset: 240 },
      { label: "Preheat oven to 220°C", offset: 215 },
      { label: "Put lamb in oven", offset: 210 },
      { label: "Reduce oven to 160°C", offset: 195 },
      { label: "Baste lamb", offset: 90 },
      { label: "Remove lamb, rest covered (20 min)", offset: 20 },
      { label: "Carve & serve lamb", offset: 0 }
    ]},
    { name: "Roast Lamb Leg (quick roast, pink)", steps: [
      { label: "Season lamb, bring to room temp", offset: 90 },
      { label: "Preheat oven to 220°C", offset: 80 },
      { label: "Put lamb in oven", offset: 75 },
      { label: "Reduce oven to 190°C", offset: 65 },
      { label: "Remove lamb, rest covered (20 min)", offset: 20 },
      { label: "Carve & serve lamb", offset: 0 }
    ]},
    { name: "Roast Chicken (whole, ~1.8kg)", steps: [
      { label: "Season/butter chicken", offset: 100 },
      { label: "Preheat oven to 200°C", offset: 95 },
      { label: "Put chicken in oven", offset: 90 },
      { label: "Baste chicken", offset: 45 },
      { label: "Remove, rest covered (15 min)", offset: 15 },
      { label: "Carve & serve chicken", offset: 0 }
    ]},
    { name: "Roast Turkey (~5-6kg, Christmas)", steps: [
      { label: "Prep & stuff turkey", offset: 240 },
      { label: "Preheat oven to 180°C", offset: 220 },
      { label: "Put turkey in oven", offset: 210 },
      { label: "Baste turkey", offset: 120 },
      { label: "Baste turkey again", offset: 60 },
      { label: "Check internal temp reaches 74°C", offset: 30 },
      { label: "Remove, rest loosely covered (30 min)", offset: 30 },
      { label: "Carve & serve turkey", offset: 0 }
    ]},
    { name: "Roast Beef (rib/sirloin, medium-rare)", steps: [
      { label: "Bring beef to room temp, season", offset: 60 },
      { label: "Preheat oven to 220°C", offset: 50 },
      { label: "Sear beef in hot oven", offset: 45 },
      { label: "Reduce oven to 180°C", offset: 35 },
      { label: "Remove, rest covered (20 min)", offset: 20 },
      { label: "Carve & serve beef", offset: 0 }
    ]},
    { name: "Roast Pork (leg/belly, crackling)", steps: [
      { label: "Score skin & salt (dry brine)", offset: 180 },
      { label: "Pat skin dry, preheat oven to 220°C", offset: 125 },
      { label: "Put pork in oven (high heat for crackling)", offset: 120 },
      { label: "Reduce oven to 180°C", offset: 100 },
      { label: "Remove, rest tented (don't cover crackling)", offset: 15 },
      { label: "Carve & serve pork", offset: 0 }
    ]},
    { name: "Glazed Ham", steps: [
      { label: "Preheat oven to 180°C", offset: 50 },
      { label: "Score & glaze ham", offset: 45 },
      { label: "Bake ham, basting every 15 min", offset: 40 },
      { label: "Rest briefly & serve ham", offset: 5 }
    ]}
  ],
  "Roast Veg & Sides": [
    { name: "Roast Potatoes", steps: [
      { label: "Peel & cut potatoes", offset: 100 },
      { label: "Parboil potatoes (10 min)", offset: 90 },
      { label: "Drain, fluff, toss in fat; preheat oven to 200°C", offset: 75 },
      { label: "Roast potatoes in oven", offset: 65 },
      { label: "Turn potatoes", offset: 30 },
      { label: "Remove & serve potatoes", offset: 0 }
    ]},
    { name: "Roast Pumpkin", steps: [
      { label: "Peel & cut pumpkin", offset: 60 },
      { label: "Toss in oil & season; oven to 200°C", offset: 50 },
      { label: "Roast pumpkin", offset: 45 },
      { label: "Remove & serve pumpkin", offset: 0 }
    ]},
    { name: "Mashed Potato", steps: [
      { label: "Peel & chop potatoes", offset: 45 },
      { label: "Boil potatoes", offset: 35 },
      { label: "Drain, mash with butter & milk", offset: 8 },
      { label: "Serve mash", offset: 0 }
    ]},
    { name: "Green Beans", steps: [
      { label: "Trim beans", offset: 20 },
      { label: "Blanch/steam beans (5 min)", offset: 8 },
      { label: "Toss with butter & serve", offset: 0 }
    ]},
    { name: "Yorkshire Puddings", steps: [
      { label: "Rest batter (30 min)", offset: 45 },
      { label: "Heat fat in tin; oven to 220°C", offset: 20 },
      { label: "Bake Yorkshire puddings (18-20 min)", offset: 18 },
      { label: "Serve immediately", offset: 0 }
    ]},
    { name: "Stuffing (baked separately)", steps: [
      { label: "Prepare stuffing mix", offset: 50 },
      { label: "Bake stuffing at 180°C (30 min)", offset: 35 },
      { label: "Remove & serve stuffing", offset: 0 }
    ]},
    { name: "Gravy", steps: [
      { label: "Make gravy from pan juices", offset: 12 },
      { label: "Keep warm & serve gravy", offset: 0 }
    ]},
    { name: "Cranberry Sauce (make ahead)", steps: [
      { label: "Simmer cranberry sauce (20 min)", offset: 240 },
      { label: "Cool & refrigerate until serving", offset: 0 }
    ]},
    { name: "Warm Bread Rolls", steps: [
      { label: "Warm rolls in oven (8-10 min)", offset: 10 },
      { label: "Serve rolls", offset: 0 }
    ]}
  ],
  "Salads": [
    { name: "Pumpkin Salad (roast pumpkin, feta, greens)", steps: [
      { label: "Peel & cut pumpkin", offset: 65 },
      { label: "Roast pumpkin at 200°C (40 min)", offset: 50 },
      { label: "Toast nuts/seeds", offset: 20 },
      { label: "Make dressing", offset: 15 },
      { label: "Assemble salad (leaves, feta, pumpkin, nuts, dressing)", offset: 8 },
      { label: "Serve salad", offset: 0 }
    ]},
    { name: "Green Garden Salad", steps: [
      { label: "Wash & prepare leaves/veg", offset: 20 },
      { label: "Make dressing", offset: 15 },
      { label: "Toss & serve salad", offset: 2 }
    ]}
  ],
  "Desserts": [
    { name: "Apple Pie", steps: [
      { label: "Make pastry & filling, assemble pie", offset: 90 },
      { label: "Preheat oven to 190°C", offset: 55 },
      { label: "Bake apple pie (45-50 min)", offset: 50 },
      { label: "Cool pie slightly", offset: 5 },
      { label: "Serve (warm, with cream/custard)", offset: 0 }
    ]},
    { name: "Pavlova", steps: [
      { label: "Preheat oven to 150°C, make meringue", offset: 150 },
      { label: "Bake pavlova (75-90 min), cool in oven with door ajar", offset: 120 },
      { label: "Whip cream & prep fruit", offset: 15 },
      { label: "Assemble pavlova (cream & fruit)", offset: 8 },
      { label: "Serve pavlova", offset: 0 }
    ]},
    { name: "Christmas Pudding (pre-made)", steps: [
      { label: "Start steaming/reheating pudding (~90 min)", offset: 120 },
      { label: "Make brandy butter/custard", offset: 20 },
      { label: "Turn out & serve", offset: 0 }
    ]},
    { name: "Trifle (assembled ahead)", steps: [
      { label: "Assemble trifle layers", offset: 240 },
      { label: "Chill in fridge", offset: 235 },
      { label: "Add final cream/topping", offset: 10 },
      { label: "Serve trifle", offset: 0 }
    ]},
    { name: "No-Bake Cheesecake", steps: [
      { label: "Make base & filling, assemble", offset: 300 },
      { label: "Chill in fridge (4+ hours)", offset: 295 },
      { label: "Add toppings", offset: 10 },
      { label: "Serve cheesecake", offset: 0 }
    ]}
  ]
};

export const FLAT_RECIPES = [];
Object.keys(RECIPES).forEach((course) => {
  RECIPES[course].forEach((dish) => {
    FLAT_RECIPES.push({ name: dish.name, course, steps: dish.steps });
  });
});

// Shorthand/alias patterns checked in order, first match wins.
const ALIASES = [
  [/quick.*lamb|lamb.*quick|pink lamb|medium.rare lamb/, "Roast Lamb Leg (quick roast, pink)"],
  [/\blamb\b/, "Roast Lamb Leg (slow-roasted, pull-apart)"],
  [/\bturkey\b/, "Roast Turkey (~5-6kg, Christmas)"],
  [/\bchicken\b/, "Roast Chicken (whole, ~1.8kg)"],
  [/\bbeef\b|prime rib|sirloin/, "Roast Beef (rib/sirloin, medium-rare)"],
  [/\bpork\b|crackling/, "Roast Pork (leg/belly, crackling)"],
  [/\bham\b/, "Glazed Ham"],
  [/yorkshire/, "Yorkshire Puddings"],
  [/stuffing/, "Stuffing (baked separately)"],
  [/\bgravy\b/, "Gravy"],
  [/cranberr/, "Cranberry Sauce (make ahead)"],
  [/\broll(s)?\b/, "Warm Bread Rolls"],
  [/\bmash(ed)?\b/, "Mashed Potato"],
  [/pumpkin.*salad|salad.*pumpkin/, "Pumpkin Salad (roast pumpkin, feta, greens)"],
  [/\bpumpkin\b/, "Roast Pumpkin"],
  [/potato|spud|roasties/, "Roast Potatoes"],
  [/green bean|\bbeans\b|\bgreens\b/, "Green Beans"],
  [/\bsalad\b/, "Green Garden Salad"],
  [/apple.*pie|pie.*apple/, "Apple Pie"],
  [/\bpav(lova)?\b/, "Pavlova"],
  [/xmas pud|christmas pud/, "Christmas Pudding (pre-made)"],
  [/\btrifle\b/, "Trifle (assembled ahead)"],
  [/cheesecake/, "No-Bake Cheesecake"]
];

export function normalize(s) {
  return (s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

export function findDishByName(name) {
  return FLAT_RECIPES.find((d) => d.name === name);
}

export function matchDish(query) {
  const norm = normalize(query);
  if (!norm) return null;

  const exact = FLAT_RECIPES.find((d) => normalize(d.name) === norm);
  if (exact) return exact;

  for (const [pattern, dishName] of ALIASES) {
    if (pattern.test(norm)) {
      const aliasMatch = findDishByName(dishName);
      if (aliasMatch) return aliasMatch;
    }
  }

  const substr = FLAT_RECIPES.find((d) => {
    const dn = normalize(d.name);
    return dn.indexOf(norm) !== -1 || norm.indexOf(dn) !== -1;
  });
  if (substr) return substr;

  const queryTokens = norm.split(" ").filter(Boolean);
  let best = null;
  let bestScore = 0;
  FLAT_RECIPES.forEach((d) => {
    const dishTokens = normalize(d.name).split(" ").filter(Boolean);
    const overlap = queryTokens.filter((t) => dishTokens.includes(t)).length;
    const score = overlap / queryTokens.length;
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  });
  if (best && bestScore >= 0.5) return best;

  return null;
}

export function suggestionsFor(query) {
  const norm = normalize(query);
  if (!norm) return [];
  const matches = [];

  ALIASES.forEach(([pattern, dishName]) => {
    if (pattern.test(norm)) {
      const d = findDishByName(dishName);
      if (d && !matches.includes(d)) matches.push(d);
    }
  });

  FLAT_RECIPES.forEach((d) => {
    if (matches.length >= 5) return;
    const dn = normalize(d.name);
    if ((dn.indexOf(norm) !== -1 || norm.indexOf(dn) !== -1) && !matches.includes(d)) {
      matches.push(d);
    }
  });

  return matches.slice(0, 4);
}

export function genericSteps(query) {
  const label = query.trim();
  return [
    { label: "Prep " + label, offset: 60 },
    { label: "Cook " + label, offset: 30 },
    { label: "Plate & serve " + label, offset: 0 }
  ];
}

// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: cloud-sun;
// Build: 2026-12-18 15:56:44 d01f698-dirty

// widget/shim.ts
var log = globalThis.console;
var join = (messages) => messages.map(String).join(" ");
var console = {
  log: (...messages) => log.log(join(messages)),
  warn: (...messages) => log.warn(join(messages)),
  error: (...messages) => log.error(join(messages))
};
var AbortSignal = {
  timeout: (ms) => ({ timeout: ms })
};
async function fetch(url, init) {
  const request = new Request(url);
  if (init?.signal) request.timeoutInterval = init.signal.timeout / 1e3;
  const body = await request.loadString();
  const status = request.response.statusCode ?? 0;
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => JSON.parse(body),
    text: async () => body
  };
}
var URLSearchParams = class {
  entries;
  constructor(init = {}) {
    this.entries = Object.entries(init);
  }
  toString() {
    return this.entries.map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join("&");
  }
};

// widget/app.ts
var APP = "https://ozerogames.com/w/";
var OPEN_IN = "web view";
var placeParams = ({ latitude, longitude, name }) => ({ lat: String(latitude), lon: String(longitude), name });
var appUrl = (place) => place ? `${APP}?${new URLSearchParams(placeParams(place))}` : APP;
function tapUrl(place) {
  if (OPEN_IN === "browser") return appUrl(place);
  const params = { open: "app", ...place ? placeParams(place) : {} };
  return `scriptable:///run/${encodeURIComponent(Script.name())}?${new URLSearchParams(params)}`;
}
async function openApp({ lat, lon, name }) {
  const latitude = Number(lat);
  const longitude = Number(lon);
  const place = lat && lon && Number.isFinite(latitude) && Number.isFinite(longitude) ? { name: name ?? "", latitude, longitude } : void 0;
  if (OPEN_IN === "safari view") await Safari.openInApp(appUrl(place), true);
  else await WebView.loadURL(appUrl(place), void 0, true);
}

// src/weather.ts
var WEATHER = [
  [0, "\u2600\uFE0F", "Clear"],
  [1, "\u{1F324}\uFE0F", "Mostly clear"],
  [2, "\u26C5", "Partly cloudy"],
  [3, "\u2601\uFE0F", "Overcast"],
  [45, "\u{1F32B}\uFE0F", "Fog"],
  [51, "\u{1F327}\uFE0F", "Drizzle"],
  [56, "\u{1F327}\uFE0F", "Freezing drizzle"],
  [61, "\u{1F327}\uFE0F", "Rain"],
  [66, "\u{1F327}\uFE0F", "Freezing rain"],
  [71, "\u{1F328}\uFE0F", "Snow"],
  [80, "\u{1F326}\uFE0F", "Rain showers"],
  [85, "\u{1F328}\uFE0F", "Snow showers"],
  [95, "\u26C8\uFE0F", "Thunderstorm"]
];
var AT_NIGHT = { "\u2600\uFE0F": "\u{1F319}", "\u{1F324}\uFE0F": "\u{1F319}", "\u26C5": "\u2601\uFE0F", "\u{1F326}\uFE0F": "\u{1F327}\uFE0F" };
function describeWeather(code, isDay) {
  const [, icon, text] = WEATHER.findLast(([start]) => code >= start) ?? WEATHER[0];
  return { icon: !isDay && AT_NIGHT[icon] || icon, text };
}
function evenOut(values) {
  return values.map((value, i) => ((values[i - 1] ?? value) + 2 * value + (values[i + 1] ?? value)) / 4);
}

// widget/chart.ts
var HOUR = 36e5;
var PAST = 6 * HOUR;
var FUTURE = 48 * HOUR;
var SIMPLE_PAST = 4 * HOUR;
var SIMPLE_FUTURE = 24 * HOUR;
var NIGHT = "#0d131e";
var RAIN = "#38a5e0";
var SNOW = "#f2f6ff";
var RAIN_NUMBER = "#a9ddff";
var TEMP_COLORS = [
  [-0.5, "#f2f6ff"],
  [0.5, "#1e59cd"],
  [10, "#337ee3"],
  [15, "#83cafb"],
  [20, "#6fcf8f"],
  [25, "#6fcf8f"],
  [28, "#e9ba36"],
  [30, "#e9ba36"],
  [35, "#f53e36"],
  [40, "#a50e19"]
];
var RAIN_FULL_LEAST = 3;
var RAIN_FULL_MOST = 10;
var RAIN_PART = 0.75;
var RAIN_PART_FLOATING = 0.45;
var RAIN_VISIBLE = 1.5;
var RAIN_NUMBER_FROM = 0.5;
var RAIN_SIZE = 10;
var UNLIKELY = 0.25;
var LABELS = 15;
var LABEL_SPACE = 24;
var PAST_ICON = 36;
var LABEL_EDGE = 7;
var ICON_EVERY = 4;
var ICON_SIZE = 15;
var ICON_MIDDLE = 0.585;
var SIMPLE_ICON_SIZE = 20;
var SIMPLE_ICON_HEIGHT = SIMPLE_ICON_SIZE * 1.15;
var SIMPLE_CLOUDS = 18;
var TEMP_SIZE = 12;
var ROOM = TEMP_SIZE + 1;
var WIND_TOP_LEAST = 20;
var WIND_SOLID = 10;
var WIND_COLOR = "#ffffff";
var WIND_DOT = 1.8;
var UV_COLORS = [
  [8, "#ff6257"],
  [4, "#ffd43b"]
];
var CLOUD = "#364050";
var CLOUD_MIN = 0.05;
var HIGH_CLOUDS = 0.5;
var FLOATING_MIDDLE = 0.85;
var FLOATING_HEIGHT = 0.15;
var FILL = 0.45;
var rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function mix(from, to, share) {
  const b = rgb(to);
  return `#${rgb(from).map((v, i) => Math.round(v + (b[i] - v) * share).toString(16).padStart(2, "0")).join("")}`;
}
function tempColor(temp) {
  const after = TEMP_COLORS.findIndex(([t]) => t >= temp);
  if (after <= 0) return TEMP_COLORS[after === 0 ? 0 : TEMP_COLORS.length - 1][1];
  const [t0, c0] = TEMP_COLORS[after - 1];
  const [t1, c1] = TEMP_COLORS[after];
  return mix(c0, c1, (temp - t0) / (t1 - t0));
}
var degrees = (t) => `${Math.round(t) || 0}\xB0`;
function drawChart(forecast, now, width, height, clouds, onClouds) {
  const isSimple = !clouds;
  const from = now - (isSimple ? SIMPLE_PAST : PAST);
  const to = now + (isSimple ? SIMPLE_FUTURE : FUTURE);
  const context = new DrawContext();
  context.size = new Size(width, height);
  context.respectScreenScale = true;
  context.opaque = false;
  const hours = forecast.hours.filter((h) => h.time >= from - HOUR && h.time <= to + HOUR);
  const shown = hours.filter((h) => h.time >= from && h.time <= to);
  if (shown.length < 2) return context.getImage();
  const iconTop = 4;
  const top = isSimple ? SIMPLE_ICON_HEIGHT + 1 : iconTop + ICON_SIZE + 5;
  const bottom = height - LABELS;
  const x = (time) => (time - from) / (to - from) * width;
  const hourWidth = x(from + HOUR);
  const temps = forecast.hours.map((h) => h.temp);
  let low = Math.min(...temps) - 1;
  let high = Math.max(...temps) + 1;
  if (high - low < 8) {
    const middle = (high + low) / 2;
    low = middle - 4;
    high = middle + 4;
  }
  const simpleMiddle = SIMPLE_ICON_HEIGHT / 2;
  const tempTop = (isSimple ? simpleMiddle + SIMPLE_CLOUDS / 2 + 1 : top) + ROOM;
  const tempBottom = bottom - ROOM;
  const y = (temp) => tempTop + (high - temp) / (high - low) * (tempBottom - tempTop);
  const fill = (color, points) => {
    const path = new Path();
    path.addLines(points.map(([px, py]) => new Point(px, py)));
    path.closeSubpath();
    context.addPath(path);
    context.setFillColor(color);
    context.fillPath();
  };
  const isFloating = clouds === "floating";
  const cloudMiddle = isSimple ? simpleMiddle : isFloating ? bottom - (bottom - top) * FLOATING_MIDDLE : top / 2 + 1.5;
  const overcast = isSimple ? SIMPLE_CLOUDS : isFloating ? (bottom - top) * FLOATING_HEIGHT : top;
  {
    const halfOf = (h) => {
      const cover = 1 - (1 - h.cloudLow / 100) * (1 - h.cloudMid / 100) * (1 - h.cloudHigh / 100 * HIGH_CLOUDS);
      return cover > CLOUD_MIN ? cover * overcast / 2 : 0;
    };
    const wave = pairs(hours).flatMap(
      ([a, b]) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const t = i / 6;
        return { left: x(a.time) + t * hourWidth, half: halfOf(a) + (halfOf(b) - halfOf(a)) * t * t * (3 - 2 * t) };
      })
    );
    fill(new Color(CLOUD), [
      ...wave.map(({ left, half }) => [left, cloudMiddle - half]),
      ...wave.toReversed().map(({ left, half }) => [left, cloudMiddle + half])
    ]);
  }
  const hourOf = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: forecast.timeZone });
  const midnights = shown.filter((h) => Number(hourOf.format(h.time)) === 0).map((h) => x(h.time));
  context.setFillColor(new Color("#ffffff", 0.2));
  for (const line of midnights) context.fillRect(new Rect(line - 0.5, top, 1, bottom - top));
  const colorTemps = new Map(evenOut(hours.map((h) => h.temp)).map((temp, i) => [hours[i], temp]));
  const colorOf = (a, b) => tempColor((colorTemps.get(a) + colorTemps.get(b)) / 2);
  pairs(hours).forEach(([a, b]) => {
    const color = new Color(mix(NIGHT, colorOf(a, b), FILL));
    fill(color, [[x(a.time), y(a.temp)], [x(b.time) + 0.5, y(b.temp)], [x(b.time) + 0.5, bottom], [x(a.time), bottom]]);
  });
  context.setLineWidth(2);
  pairs(hours).forEach(([a, b]) => {
    const path = new Path();
    path.move(new Point(x(a.time), y(a.temp)));
    path.addLine(new Point(x(b.time), y(b.temp)));
    context.addPath(path);
    context.setStrokeColor(new Color(colorOf(a, b)));
    context.strokePath();
  });
  const wetOf = (h) => h.rain + h.snow;
  const wettest = hours.filter((h) => h.time > from && h.time - HOUR < to).reduce((a, b) => wetOf(b) > wetOf(a) ? b : a);
  const full = Math.min(Math.max(RAIN_FULL_LEAST, ...forecast.hours.map(wetOf)), RAIN_FULL_MOST);
  const rainMost = isFloating ? (bottom - tempTop) * RAIN_PART_FLOATING : (bottom - cloudMiddle - overcast / 2) * RAIN_PART;
  const rainHeight = (mm) => Math.max(Math.min(mm, full) / full * rainMost, mm >= 0.1 ? RAIN_VISIBLE : 0);
  for (const h of hours) {
    const gap = Math.min(hourWidth * 0.15, 1);
    const left = x(h.time - HOUR) + gap;
    const barWidth = hourWidth - 2 * gap;
    const opacity = UNLIKELY + (h.chance ?? 100) / 100 * (1 - UNLIKELY);
    const all = rainHeight(wetOf(h));
    const rain = wetOf(h) ? all * h.rain / wetOf(h) : 0;
    const snow = all - rain;
    if (rain > 0) {
      context.setFillColor(new Color(RAIN, opacity));
      context.fillRect(new Rect(left, bottom - rain, barWidth, rain));
    }
    if (snow > 0) {
      context.setFillColor(new Color(SNOW, opacity));
      context.fillRect(new Rect(left, bottom - rain - snow, barWidth, snow));
    }
  }
  if (!isSimple) {
    const strongest = Math.max(WIND_TOP_LEAST, ...forecast.hours.map((h) => h.wind));
    for (const h of hours) {
      const px = x(h.time);
      const py = bottom - h.wind / strongest * (bottom - top);
      context.setFillColor(new Color(WIND_COLOR, Math.min(h.wind / WIND_SOLID, 1)));
      context.fillEllipse(new Rect(px - WIND_DOT / 2, py - WIND_DOT / 2, WIND_DOT, WIND_DOT));
    }
  }
  context.setFillColor(new Color("#ffffff", 0.75));
  if (!isSimple) context.fillRect(new Rect(0, 0, width, 1));
  const nowTop = isSimple ? simpleMiddle : 1;
  context.fillRect(new Rect(x(now) - 0.5, nowTop, 1, bottom - nowTop));
  const dayOf = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: forecast.timeZone });
  const days = /* @__PURE__ */ new Map();
  for (const h of forecast.hours) {
    const day = dayOf.format(h.time);
    days.set(day, [...days.get(day) ?? [], h]);
  }
  const highs = [];
  const lows = [];
  for (const day of isSimple ? [shown] : days.values()) {
    const highest = day.reduce((a, b) => b.temp > a.temp ? b : a);
    const lowest = day.reduce((a, b) => b.temp < a.temp ? b : a);
    if (shown.includes(highest)) highs.push(highest);
    if (shown.includes(lowest) && degrees(lowest.temp) !== degrees(highest.temp)) lows.push(lowest);
  }
  context.setFont(Font.systemFont(TEMP_SIZE));
  context.setTextColor(Color.white());
  context.setTextAlignedCenter();
  const numbers = [];
  const addNumbers = (sorted, lines, topOf) => {
    const taken = [{ middle: x(now), half: 0 }];
    const lineSpaces = lines.map((middle) => ({ middle, half: 0 }));
    for (const h of sorted) {
      const text = degrees(h.temp);
      if (isSimple && topOf(h) < top) taken.push({ middle: x(now), half: SIMPLE_ICON_HEIGHT / 2 });
      const half = text.length * 3.5 + 1;
      const first = half + 4;
      const wanted = Math.min(Math.max(x(h.time), first), width - first);
      const closest = (avoid) => [wanted, ...[...avoid, ...midnights.map((middle2) => ({ middle: middle2, half: 0 }))].flatMap((t) => [t.middle + t.half + half, t.middle - t.half - half])].filter((m) => m >= first && m <= width - first && Math.abs(m - wanted) < (isSimple ? PAST_ICON : LABEL_SPACE)).filter((m) => avoid.every((t) => Math.abs(m - t.middle) >= half + t.half - 0.01)).sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0];
      const middle = closest([...taken, ...lineSpaces]) ?? (isSimple ? closest(taken) : void 0);
      if (middle === void 0) continue;
      taken.push({ middle, half });
      numbers.push({ middle, half, top: topOf(h) });
      context.drawTextInRect(text, new Rect(middle - 16, topOf(h), 32, TEMP_SIZE + 3));
    }
  };
  addNumbers(highs.sort((a, b) => b.temp - a.temp), midnights, (h) => y(h.temp) - TEMP_SIZE - 2);
  addNumbers(lows.sort((a, b) => a.temp - b.temp), [], (h) => y(h.temp));
  if (isFloating && wetOf(wettest) >= RAIN_NUMBER_FROM) {
    const mm = wetOf(wettest);
    const text = mm.toFixed(mm < 10 ? 1 : 0);
    const half = text.length * 2.8 + 1;
    const numberTop = bottom - rainHeight(mm) - RAIN_SIZE - 2;
    const first = half + 4;
    const wanted = Math.min(Math.max(x(wettest.time - HOUR / 2), first), width - first);
    const taken = [{ middle: x(now), half: 0 }, ...numbers.filter((n) => Math.abs(n.top - numberTop) < TEMP_SIZE)];
    const middle = [wanted, ...taken.flatMap((t) => [t.middle + t.half + half, t.middle - t.half - half])].filter((m) => m >= first && m <= width - first && Math.abs(m - wanted) < LABEL_SPACE).filter((m) => taken.every((t) => Math.abs(m - t.middle) >= half + t.half - 0.01)).sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0];
    if (middle !== void 0) {
      context.setFont(Font.mediumSystemFont(RAIN_SIZE));
      context.setTextColor(new Color(RAIN_NUMBER));
      context.drawTextInRect(text, new Rect(middle - 16, numberTop, 32, RAIN_SIZE + 3));
    }
  }
  if (isSimple) {
    const current = hours.find((h) => Math.abs(h.time - now) <= HOUR / 2);
    const size = SIMPLE_ICON_SIZE;
    context.setFont(Font.systemFont(size));
    if (current) context.drawTextInRect(describeWeather(current.code, current.isDay).icon, new Rect(x(now) - size, simpleMiddle - size * ICON_MIDDLE, 2 * size, size + 6));
    onClouds?.(context, x(now) + SIMPLE_ICON_HEIGHT / 2, simpleMiddle);
    context.setTextAlignedCenter();
  } else {
    context.setFont(Font.systemFont(ICON_SIZE));
    for (const h of hours) {
      if (Number(hourOf.format(h.time)) % ICON_EVERY) continue;
      context.drawTextInRect(describeWeather(h.code, h.isDay).icon, new Rect(x(h.time) - ICON_SIZE, iconTop, 2 * ICON_SIZE, ICON_SIZE + 5));
    }
  }
  const every = hourWidth * 6 >= LABEL_SPACE ? 6 : 12;
  for (const { time, uv: uvNow = 0 } of shown) {
    const hour = Number(hourOf.format(time));
    const isDay = !hour && !isSimple;
    const half = isDay ? 13 : 7;
    if (hour % every || x(time) < LABEL_EDGE || x(time) > width - LABEL_EDGE) continue;
    const middle = Math.min(Math.max(x(time), half + LABEL_EDGE), width - half - LABEL_EDGE);
    const text = isDay ? dayOf.format(time) : String(hour);
    const uv = hour === 12 ? Math.max(...days.get(dayOf.format(time)).map((h) => h.uv ?? 0)) : uvNow;
    const uvColor = isDay || isSimple ? void 0 : UV_COLORS.find(([least]) => uv >= least)?.[1];
    context.setFont(isDay ? Font.boldSystemFont(12) : uvColor ? Font.boldSystemFont(11) : Font.systemFont(11));
    context.setTextColor(uvColor ? new Color(uvColor) : new Color("#ffffff", isDay ? 1 : 0.7));
    context.drawTextInRect(text, new Rect(middle - 16, bottom + (isDay ? 1 : 2), 32, LABELS));
  }
  return context.getImage();
}
var pairs = (items) => items.slice(1).map((item, i) => [items[i], item]);

// src/api.ts
var MINUTE = 6e4;
var MODELS = [
  {
    id: "chmi_aladin_seamless",
    name: "CHMI ALADIN",
    sources: ["chmi_aladin_cz_1km", "chmi_aladin_central_europe_2km"]
  },
  { id: "best_match", name: "best match", sources: [] }
];
var VARIABLES = {
  temp: "temperature_2m",
  feels: "apparent_temperature",
  rain: "rain",
  // mm, sum of the preceding hour
  snow: "snowfall_water_equivalent",
  // mm of water, so it can be stacked with rain
  snowCm: "snowfall",
  // cm of fresh snow
  cloudLow: "cloud_cover_low",
  cloudMid: "cloud_cover_mid",
  cloudHigh: "cloud_cover_high",
  wind: "wind_speed_10m",
  gust: "wind_gusts_10m",
  windDir: "wind_direction_10m",
  // where the wind comes FROM
  code: "weather_code",
  isDay: "is_day"
};
var CHANCE = "precipitation_probability";
var VISIBILITY = "visibility";
var HUMIDITY = "relative_humidity_2m";
async function fetchForecast(place) {
  const [forecast, uv] = await Promise.all([fetchCovered(place), fetchUv(place)]);
  return { ...forecast, hours: forecast.hours.map((hour) => ({ ...hour, uv: uv.get(hour.time) })) };
}
async function fetchCovered(place) {
  let failure;
  for (const model of MODELS) {
    try {
      return await fetchModel(place, model);
    } catch (error) {
      if (!(error instanceof NotCovered)) throw error;
      failure = error;
    }
  }
  throw failure;
}
var NotCovered = class extends Error {
};
var DAYS = {
  past_days: "1",
  forecast_days: "4"
  // today and 3 more: the 48h we show, plus at least 24h for when offline
};
async function fetchUv(place) {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    models: "best_match",
    hourly: "uv_index",
    ...DAYS,
    timezone: "auto",
    timeformat: "unixtime"
  });
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: AbortSignal.timeout(1e4) });
    const { hourly } = await response.json();
    return new Map(hourly.time.map((time, i) => [time * 1e3, hourly.uv_index[i] ?? 0]));
  } catch (error) {
    console.warn("No UV index this time", error);
    return /* @__PURE__ */ new Map();
  }
}
async function fetchModel(place, model) {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    models: model.id,
    hourly: [...Object.values(VARIABLES), CHANCE, HUMIDITY, VISIBILITY].join(),
    daily: "sunrise,sunset",
    ...DAYS,
    timezone: "auto",
    timeformat: "unixtime",
    wind_speed_unit: "ms"
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: AbortSignal.timeout(2e4) });
  if (response.status === 400) throw new NotCovered((await response.json()).reason);
  if (!response.ok) throw new Error(`Open-Meteo returned ${response.status}`);
  const { hourly, daily, timezone } = await response.json();
  const names = Object.keys(VARIABLES);
  const hours = hourly.time.map((time, i) => {
    const values = names.map((name) => [name, hourly[VARIABLES[name]][i]]);
    return {
      time: time * 1e3,
      chance: hourly[CHANCE][i] ?? void 0,
      humidity: hourly[HUMIDITY]?.[i] ?? void 0,
      visibility: hourly[VISIBILITY]?.[i] ?? void 0,
      ...Object.fromEntries(values)
    };
  }).filter((hour) => names.every((name) => hour[name] !== null));
  if (!hours.length) throw new NotCovered("No data is available for this location");
  return {
    hours,
    sun: daily.sunrise.map((rise, i) => ({ rise: rise * 1e3, set: daily.sunset[i] * 1e3 })),
    timeZone: timezone,
    model: model.name,
    fetchedAt: Date.now(),
    updateAfter: await nextUpdate(model.sources)
  };
}
async function nextUpdate(sources) {
  const now = Date.now();
  const unknown = now + 60 * MINUTE;
  if (!sources.length) return unknown;
  try {
    const updates = await Promise.all(
      sources.map(async (source) => {
        const url = `https://api.open-meteo.com/data/${source}/static/meta.json`;
        const response = await fetch(url, { signal: AbortSignal.timeout(5e3) });
        const meta = await response.json();
        const everywhere = meta.last_run_availability_time * 1e3 + 10 * MINUTE;
        return everywhere > now ? everywhere : everywhere + meta.update_interval_seconds * 1e3;
      })
    );
    return Math.max(Math.min(...updates), now + 30 * MINUTE) || unknown;
  } catch (error) {
    console.warn("Could not find out when the next forecast comes", error);
    return unknown;
  }
}

// widget/files.ts
var files = FileManager.local();
var filePath = (name) => files.joinPath(files.documentsDirectory(), `pocko-${name}.json`);
function load(name) {
  try {
    return files.fileExists(filePath(name)) ? JSON.parse(files.readString(filePath(name))) : void 0;
  } catch {
    return void 0;
  }
}
var save = (name, value) => files.writeString(filePath(name), JSON.stringify(value));

// widget/debug.ts
var KEEP = 20;
var runs = [];
var run = { start: Date.now(), where: "", steps: [] };
function startRun(where) {
  run = { start: Date.now(), where, steps: [] };
  runs = [...load("runs") ?? [], run].slice(-KEEP);
  save("runs", runs);
}
var seconds = (from, to = Date.now()) => `${((to - from) / 1e3).toFixed(1)}s`;
function step(text) {
  run.steps.push(`${text} ${seconds(run.start)}`);
  save("runs", runs);
}
function endRun(error) {
  run.end = Date.now();
  if (error !== void 0) run.error = error instanceof Error ? error.message : String(error);
  save("runs", runs);
}
var thisRun = () => run;
var earlierRuns = () => runs.slice(0, -1).reverse();
var allRuns = () => runs;
var mark = (r) => r.end === void 0 ? "\u2620" : r.error ? "\u2717" : "\u2713";
function describeRun(r, clock) {
  const at = `${clock(r.start)} ${r.where}`;
  if (r.end === void 0) return `${at} \u2620 after: ${r.steps.at(-1) ?? "start"}`;
  if (r.error) return `${at} \u2717 ${seconds(r.start, r.end)} ${r.error}`;
  return `${at} \u2713 ${seconds(r.start, r.end)}`;
}
function withTimeout(promise, ms, what) {
  return new Promise((resolve, reject) => {
    const timer = Timer.schedule(ms, false, () => reject(new Error(`${what} took over ${ms / 1e3} s`)));
    promise.then(
      (value) => (timer.invalidate(), resolve(value)),
      (error) => (timer.invalidate(), reject(error))
    );
  });
}

// widget/text.ts
var DAY = 24 * HOUR;
var WET = 0.1;
function clockOf(timeZone, withSeconds = false) {
  const format = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: withSeconds ? "2-digit" : void 0,
    hourCycle: "h23",
    timeZone
  });
  return (time) => format.format(time);
}
var ARROWS = ["\u2191", "\u2197", "\u2192", "\u2198", "\u2193", "\u2199", "\u2190", "\u2196"].map((arrow) => `${arrow}\uFE0E`);
function currentValues(hours, at, now) {
  const values = [
    { value: degrees(at.feels) },
    { before: ARROWS[Math.round((at.windDir + 180) / 45) % 8], value: String(Math.round(at.wind)), unit: "m/s" }
  ];
  const running = hours.find((h) => h.time > now);
  if (running) {
    const mm = running.rain + running.snow;
    values.push({ value: mm ? mm.toFixed(1) : "0", unit: "mm" });
    if (running.chance !== void 0) values.push({ value: String(Math.round(running.chance)), unit: "%" });
  }
  return values;
}
var WIDTHS = [
  [/[ .,:il]/, 0.26],
  [/1/, 0.47],
  [/[rtf/°-]/, 0.39],
  [/[mwMW%]/, 0.87],
  [/[A-Z]/, 0.69],
  [/[←-↙]/, 0.95],
  [/[\uFE0E\uFE0F]/, 0],
  [new RegExp("\\p{Extended_Pictographic}", "u"), 1.3],
  [/\d/, 0.62],
  [/./, 0.57]
];
var widthOf = (text) => [...text].reduce((sum, c) => sum + WIDTHS.find(([chars]) => chars.test(c))[1], 0);
function describeWet(hours, now, timeZone, isShort = false) {
  const coming = hours.filter((h) => h.time > now && h.time <= now + FUTURE);
  const first = coming.find((h) => h.rain + h.snow >= WET);
  if (!first) return `${usualSky(coming)} Dry${isShort ? "" : ` ${FUTURE / DAY} days`}`.trimStart();
  const isSnow = first.snow > first.rain;
  const icon = isSnow ? "\u{1F328}\uFE0F" : "\u{1F327}\uFE0F";
  const start = first.time - HOUR;
  const format = new Intl.DateTimeFormat("en-CA", { timeZone });
  const dayOf = (time) => format.format(time);
  const sameDay = hours.filter((h) => dayOf(h.time - HOUR) === dayOf(start));
  const sum = sameDay.reduce((all, h) => all + (isSnow ? h.snowCm : h.rain + h.snow), 0);
  const total = `${sum.toFixed(sum < 1 ? 1 : 0)} ${isSnow ? "cm" : "mm"}`;
  if (first === coming[0]) return `${icon} ${total}${isShort ? "" : " today"}`;
  const isSoon = dayOf(start) === dayOf(now) || start - now < 12 * HOUR;
  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone });
  return `${icon} ${isSoon ? clockOf(timeZone)(start) : weekday.format(start)}${isShort ? "" : `, ${total}`}`;
}
function usualSky(hours) {
  const skies = hours.filter((h) => h.code < 51);
  const inDaylight = skies.filter((h) => h.isDay);
  const counts = /* @__PURE__ */ new Map();
  for (const h of inDaylight.length ? inDaylight : skies) {
    const { icon } = describeWeather(h.code, h.isDay);
    counts.set(icon, (counts.get(icon) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

// widget/data.ts
var round = (angle) => Math.round(angle * 100) / 100;
async function findPlace(parameter) {
  const [latitude, longitude, ...name] = parameter.split(",").map((part) => part.trim());
  if (latitude && longitude && Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude))) {
    step("place: parameter");
    return { name: name.join(", ") || "Pinned place", latitude: Number(latitude), longitude: Number(longitude) };
  }
  return searchPlace(parameter);
}
async function searchPlace(name) {
  const found = load("places") ?? {};
  if (found[name]) {
    step("place: saved search");
    return found[name];
  }
  const params = new URLSearchParams({ name, count: "1", language: "en" });
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  const result = (await response.json()).results?.[0];
  if (!result) throw new Error(`Could not find ${name}`);
  const place = { name: result.name, latitude: result.latitude, longitude: result.longitude };
  save("places", { ...found, [name]: place });
  step("place: searched");
  return place;
}
async function locateDevice() {
  const last = load("location");
  try {
    Location.setAccuracyToThreeKilometers();
    const { latitude, longitude } = await withTimeout(Location.current(), 1e4, "GPS");
    const place = { name: last?.name ?? "My location", latitude: round(latitude), longitude: round(longitude) };
    step(`gps ${isSame(place, last) ? "same" : "moved"}`);
    if (!isSame(place, last)) {
      const [found] = await withTimeout(Location.reverseGeocode(latitude, longitude, "en"), 5e3, "Naming").catch((error) => {
        step(`name failed: ${error}`);
        return [];
      });
      place.name = found?.locality ?? "My location";
      step(`named ${place.name}`);
    }
    save("location", place);
    return { place, isLast: false };
  } catch (error) {
    step(`gps failed: ${error instanceof Error ? error.message : error}`);
    if (last) return { place: last, isLast: true };
    throw new Error("No location. Allow it for Scriptable, or give the widget a place as its parameter.");
  }
}
var DOUBTFUL_AFTER = 6 * HOUR;
function statusOf(forecast, failed, isLastPlace) {
  if (isLastPlace || failed && Date.now() - forecast.fetchedAt >= DOUBTFUL_AFTER) return "doubtful";
  return failed ? "late" : "current";
}
var isSame = (a, b) => a.latitude === b?.latitude && a.longitude === b.longitude;
var dueAt = (forecast) => Math.min(forecast.updateAfter, forecast.fetchedAt + HOUR);
var loadForecasts = () => load("forecasts") ?? [];
var SAVED_PLACES = 5;
async function getForecast(place) {
  const saved = loadForecasts().find((s) => isSame(s.place, place));
  if (saved && Date.now() < dueAt(saved.forecast)) {
    step(`forecast saved, new after ${clockOf()(dueAt(saved.forecast))}`);
    return { forecast: saved.forecast, failed: false };
  }
  try {
    step(saved ? "forecast due" : "forecast for a new place");
    const forecast = await fetchForecast(place);
    const others = loadForecasts().filter((s) => !isSame(s.place, place));
    save("forecasts", [{ place, forecast }, ...others].slice(0, SAVED_PLACES));
    step(`forecast fetched, new after ${clockOf()(dueAt(forecast))}`);
    return { forecast, failed: false };
  } catch (error) {
    console.error(error);
    step(`fetch failed: ${error instanceof Error ? error.message : error}`);
    if (saved) return { forecast: saved.forecast, failed: true };
    throw error;
  }
}

// widget/layouts/parts.ts
var GRAY = new Color("#ffffff", 0.6);
function addText(stack, text, font, color = Color.white()) {
  const widgetText = stack.addStack().addText(text);
  widgetText.font = font;
  widgetText.textColor = color;
  widgetText.lineLimit = 1;
  widgetText.minimumScaleFactor = 0.7;
  return widgetText;
}
function fullWidth() {
  const { width, height } = Device.screenSize();
  return Math.ceil(Math.min(width, height) * 0.88);
}
var MEDIUM_SIZES = {
  "375x667": [321, 148],
  "375x812": [329, 155],
  "390x844": [338, 158],
  "393x852": [338, 158],
  "428x926": [364, 170],
  "430x932": [364, 170]
};
function mediumSize() {
  const { width, height } = Device.screenSize();
  return MEDIUM_SIZES[`${Math.min(width, height)}x${Math.max(width, height)}`];
}
var FADED = 0.75;
var STATUS_COLORS = {
  current: new Color("#30d158", FADED),
  late: new Color("#ffd60a", FADED),
  doubtful: new Color("#ff7a1a", FADED),
  broken: new Color("#ff3b30", FADED)
};
var DOT = 8;
function addStatus(widget, status, padding) {
  const context = new DrawContext();
  context.size = new Size(DOT, DOT / 2);
  context.respectScreenScale = true;
  context.opaque = false;
  context.setFillColor(STATUS_COLORS[status]);
  context.fillEllipse(new Rect(0, -DOT / 2, DOT, DOT));
  const row = widget.addStack();
  row.addSpacer();
  row.addImage(context.getImage()).imageSize = new Size(DOT, DOT / 2);
  row.addSpacer();
  widget.addSpacer(padding - DOT / 2);
}
var HEADER = 62;
function addHeader(widget, { place, forecast, now, at }, height) {
  const weather = describeWeather(at.code, at.isDay);
  const values = currentValues(forecast.hours, at, now);
  const wet = describeWet(forecast.hours, now, forecast.timeZone);
  const space = (mediumSize()?.[0] ?? fullWidth() * 0.96) - 2 * 14 - widthOf(degrees(at.temp)) * 34 - 10 - 2 * SPACER;
  const scale = Math.min(Math.max((space - SPARE) / (widthOfValues(values) + widthOf(wet) * WET_SIZE), 0.7), 1);
  const left = widthOf(weather.text) * WEATHER_SIZE + 29;
  const nameSize = Math.min(Math.max((space - left) / widthOf(place.name), 10), NAME_SIZE);
  const header = widget.addStack();
  if (height) header.size = new Size(0, height);
  header.layoutHorizontally();
  header.centerAlignContent();
  header.setPadding(0, 14, 0, 14);
  const temp = header.addText(degrees(at.temp));
  temp.font = Font.semiboldRoundedSystemFont(34);
  temp.textColor = Color.white();
  temp.lineLimit = 1;
  header.addSpacer(10);
  const rows = header.addStack();
  rows.layoutVertically();
  const title = rows.addStack();
  title.centerAlignContent();
  const current = title.addStack();
  current.size = new Size(Math.min(left, space - widthOf(place.name) * nameSize) + SPACER, 0);
  current.centerAlignContent();
  const icon = current.addText(weather.icon);
  icon.font = Font.systemFont(18);
  icon.lineLimit = 1;
  current.addSpacer(4);
  const texts = [addText(current, weather.text, Font.semiboldSystemFont(WEATHER_SIZE))];
  current.addSpacer();
  title.addSpacer();
  texts.push(addText(title, place.name, Font.semiboldSystemFont(nameSize)));
  if (nameSize === NAME_SIZE) for (const text of texts) text.minimumScaleFactor = 1;
  rows.addSpacer(1);
  const details = rows.addStack();
  details.bottomAlignContent();
  const row = addValues(details, values, VALUE_SIZE * scale);
  row.size = new Size(widthOfValues(values) * scale + SPARE + SPACER, 0);
  row.addSpacer();
  details.addSpacer();
  addText(details, wet, Font.systemFont(WET_SIZE * scale), GRAY);
}
var SPACER = 8;
var SPARE = 4;
var WEATHER_SIZE = 16;
var NAME_SIZE = 18;
var VALUE_SIZE = 14;
var WET_SIZE = 13;
var UNIT = 0.78;
var VALUE_GAP = 7;
function addValues(stack, values, size) {
  const row = stack.addStack();
  row.bottomAlignContent();
  const add = (to, text, font, color) => {
    const widgetText = to.addText(text);
    widgetText.font = font;
    widgetText.textColor = color;
    widgetText.lineLimit = 1;
  };
  values.forEach(({ before, value, unit }, i) => {
    if (i) row.addSpacer(VALUE_GAP * size / VALUE_SIZE);
    if (before) add(row, before, Font.systemFont(size), GRAY);
    add(row, value, Font.systemFont(size), new Color("#ffffff", 0.95));
    if (!unit) return;
    row.addSpacer(unit === "%" ? 1 : 2);
    const raised = row.addStack();
    raised.setPadding(0, 0, size * (1 - UNIT) * 0.24, 0);
    add(raised, unit, Font.systemFont(size * UNIT), GRAY);
  });
  return row;
}
var widthOfValues = (values) => values.reduce((sum, { before = "", value, unit = "" }) => sum + (widthOf(before + value) + widthOf(unit) * UNIT) * VALUE_SIZE + (unit ? 2 : 0), (values.length - 1) * VALUE_GAP);
function addChart(widget, { forecast, now }, width, height, clouds, onClouds) {
  widget.addStack().addImage(drawChart(forecast, now, width, height, clouds, onClouds));
}

// widget/layouts/large.ts
function buildLarge(widget, view) {
  widget.setPadding(0, 0, 3, 0);
  addStatus(widget, view.status, 7);
  addHeader(widget, view);
  const width = fullWidth();
  const screen = Device.screenSize();
  const isShort = Math.max(screen.width, screen.height) < 2 * Math.min(screen.width, screen.height);
  widget.addSpacer();
  addChart(widget, view, width, Math.floor(width * (isShort ? 1 : 1.04)) - HEADER, "floating");
}

// widget/layouts/medium.ts
var TOP = 7;
var TEXTS = 43;
var GAP = 2;
var BOTTOM = 3;
function buildMedium(widget, view) {
  widget.setPadding(0, 0, BOTTOM, 0);
  addStatus(widget, view.status, TOP);
  const size = mediumSize();
  if (size) {
    addHeader(widget, view, TEXTS);
    widget.addSpacer(GAP);
    addChart(widget, view, size[0], size[1] - TOP - TEXTS - GAP - BOTTOM, "behind icons");
  } else {
    addHeader(widget, view);
    widget.addSpacer();
    const width = fullWidth();
    addChart(widget, view, width, Math.floor(width * 0.46) - HEADER, "behind icons");
  }
}

// widget/layouts/small.ts
var TOP2 = 6;
var TEXTS2 = 30;
var BOTTOM2 = 3;
var SIDE = 12;
var TEMP_SIZE2 = 34;
var TEMP_LONG = 30;
var NAME_SIZE2 = 14;
var WET_SIZE2 = 12;
var WET_LEAST = 9.5;
var VALUE_SIZE2 = 12;
var UNIT2 = 0.78;
var UNIT_GAP = 1.5;
var VALUE_GAP2 = 7;
function buildSmall(widget, view) {
  const { place, forecast, status, now, at } = view;
  widget.setPadding(0, 0, BOTTOM2, 0);
  addStatus(widget, status, TOP2);
  const size = mediumSize();
  const { width, height } = Device.screenSize();
  const screen = Math.min(width, height);
  const widgetWidth = size ? size[1] : screen * 0.39;
  const texts = widget.addStack();
  texts.size = new Size(0, TEXTS2);
  texts.layoutHorizontally();
  texts.centerAlignContent();
  texts.setPadding(0, SIDE, 0, SIDE);
  const tempText = degrees(at.temp);
  const tempSize = tempText.length > 3 ? TEMP_LONG : TEMP_SIZE2;
  const temp = texts.addText(tempText);
  temp.font = Font.semiboldRoundedSystemFont(tempSize);
  temp.textColor = Color.white();
  temp.lineLimit = 1;
  const rows = texts.addStack();
  rows.layoutVertically();
  const first = rows.addStack();
  first.addSpacer();
  addText(first, place.name, Font.semiboldSystemFont(NAME_SIZE2)).minimumScaleFactor = 0.6;
  rows.addSpacer(1);
  const second = rows.addStack();
  second.addSpacer();
  const space = widgetWidth - 2 * SIDE - widthOf(tempText) * tempSize - 8;
  const wet = describeWet(forecast.hours, now, forecast.timeZone);
  const fits = widthOf(wet) * WET_LEAST <= space;
  addText(second, fits ? wet : describeWet(forecast.hours, now, forecast.timeZone, true), Font.systemFont(WET_SIZE2), GRAY);
  const values = currentValues(forecast.hours, at, now).filter(({ unit }) => unit !== "%");
  const onClouds = drawValues(values, widgetWidth - SIDE);
  const above = TOP2 + TEXTS2;
  if (size) {
    addChart(widget, view, size[1], size[1] - above - BOTTOM2, void 0, onClouds);
  } else {
    widget.addSpacer();
    addChart(widget, view, Math.ceil(screen * 0.42), Math.floor(screen * 0.39) - above - BOTTOM2 - 8, void 0, onClouds);
  }
}
var drawValues = (values, right) => (context, iconRight, middle) => {
  const left = iconRight + 5;
  const widthAt = (size2) => ({ before = "", value, unit }) => widthOf(before + value) * size2 + (unit ? UNIT_GAP + widthOf(unit) * size2 * UNIT2 : 0);
  const sumAt = (size2) => values.map(widthAt(size2)).reduce((a, b) => a + b, 0);
  const gaps = values.length - 1;
  const size = Math.min(VALUE_SIZE2, VALUE_SIZE2 * (right - left - gaps * VALUE_GAP2) / sumAt(VALUE_SIZE2));
  const gap = (right - left - sumAt(size)) / gaps;
  const write = (text, textSize, color, at, isRight) => {
    context.setFont(Font.systemFont(textSize));
    context.setTextColor(color);
    if (isRight) context.setTextAlignedRight();
    else context.setTextAlignedLeft();
    const top = middle + size * 0.35 - textSize * 0.95;
    context.drawTextInRect(text, new Rect(isRight ? at - 60 : at, top, 60, textSize * 1.3));
  };
  let start = left;
  for (const item of values) {
    const { before = "", value, unit } = item;
    const end = start + widthOf(before + value) * size;
    if (before) write(before, size, GRAY, end - widthOf(value) * size, true);
    write(value, size, new Color("#ffffff", 0.95), end, true);
    if (unit) write(unit, size * UNIT2, GRAY, end + UNIT_GAP, false);
    start += widthAt(size)(item) + gap;
  }
};

// widget/main.ts
var LAYOUTS = { small: buildSmall, medium: buildMedium, large: buildLarge };
var REFRESH = 30 * 6e4;
var DEBUG = new Color("#ffd479");
var BUILD = "2026-12-18 15:56:44 d01f698-dirty";
var SHOW_DEBUG = false;
function createWidget(place) {
  const widget = new ListWidget();
  widget.backgroundColor = new Color(NIGHT);
  widget.refreshAfterDate = new Date(Date.now() + REFRESH);
  widget.url = tapUrl(place);
  return widget;
}
function buildWidget(family, place, forecast, status) {
  const now = Date.now();
  const widget = createWidget(place);
  const at = forecast.hours.find((h) => Math.abs(h.time - now) <= HOUR / 2);
  if (at) {
    LAYOUTS[family](widget, { place, forecast, status, now, at });
  } else {
    addMessage(widget, place.name, "The forecast is too old");
  }
  addDebug(widget, family);
  return widget;
}
function addDebug(widget, family) {
  if (!SHOW_DEBUG) return;
  const clock = clockOf(void 0, true);
  const run2 = thisRun();
  const earlier = earlierRuns();
  const wrong = earlier.find((r) => mark(r) !== "\u2713");
  const lines = [
    `${clock(run2.start)} ${run2.steps.join(" \xB7 ")}`,
    `before: ${earlier.slice(0, family === "small" ? 3 : 8).map((r) => clockOf()(r.start) + mark(r)).join(" ")}`,
    wrong ? `last bad: ${describeRun(wrong, clockOf())}` : "no bad runs"
  ];
  widget.addSpacer(2);
  for (const line of lines) {
    const text = widget.addText(line);
    text.font = Font.regularMonospacedSystemFont(family === "small" ? 7 : 8);
    text.textColor = DEBUG;
    text.lineLimit = 2;
    text.minimumScaleFactor = 0.8;
  }
}
function addMessage(widget, title, message) {
  widget.setPadding(0, 14, 14, 14);
  addStatus(widget, "broken", 14);
  widget.addSpacer();
  addText(widget, title, Font.semiboldSystemFont(13));
  const text = widget.addText(message);
  text.font = Font.systemFont(12);
  text.textColor = GRAY;
  widget.addSpacer();
}
function buildError(message) {
  const widget = createWidget();
  addMessage(widget, "Po\u010Dko", message);
  addDebug(widget, "small");
  return widget;
}
async function build(family) {
  const { width, height } = Device.screenSize();
  step(`build ${BUILD}`);
  step(`${Device.model()}, iOS ${Device.systemVersion()}, screen ${width}x${height}`);
  try {
    const parameter = String(args.widgetParameter ?? "").trim();
    const { place, isLast } = parameter ? { place: await findPlace(parameter), isLast: false } : await locateDevice();
    const { forecast, failed } = await getForecast(place);
    const status = statusOf(forecast, failed, isLast);
    step(`status: ${status}`);
    const widget = buildWidget(family, place, forecast, status);
    endRun();
    return widget;
  } catch (error) {
    console.error(error);
    endRun(error);
    return buildError(error instanceof Error ? error.message : String(error));
  }
}
if (config.runsInWidget) {
  const family = config.widgetFamily;
  startRun(`widget ${family}`);
  Script.setWidget(await build(family === "small" || family === "large" ? family : "medium"));
} else if (args.queryParameters.open === "app") {
  await openApp(args.queryParameters);
} else {
  startRun("app");
  const widget = await build("medium");
  for (const run2 of allRuns()) console.log(`${describeRun(run2, clockOf(void 0, true))}
  ${run2.steps.join("\n  ")}`);
  await widget.presentMedium();
}
Script.complete();

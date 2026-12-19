// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: cloud-sun;
// Build: 2026-12-19 12:13:42 ca341d3-dirty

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
  [0, "clear-day", "clear-night", "\u2600\uFE0F", "Clear"],
  [1, "partly-cloudy-day", "partly-cloudy-night", "\u{1F324}\uFE0F", "Mostly clear"],
  [2, "overcast-day", "overcast-night", "\u26C5", "Partly cloudy"],
  [3, "cloudy", "cloudy", "\u2601\uFE0F", "Overcast"],
  [45, "fog", "fog", "\u{1F32B}\uFE0F", "Fog"],
  [51, "drizzle", "drizzle", "\u{1F327}\uFE0F", "Drizzle"],
  [56, "sleet", "sleet", "\u{1F327}\uFE0F", "Freezing drizzle"],
  [61, "rain", "rain", "\u{1F327}\uFE0F", "Rain"],
  [66, "sleet", "sleet", "\u{1F327}\uFE0F", "Freezing rain"],
  [71, "snow", "snow", "\u{1F328}\uFE0F", "Snow"],
  [80, "partly-cloudy-day-rain", "partly-cloudy-night-rain", "\u{1F326}\uFE0F", "Rain showers"],
  [85, "partly-cloudy-day-snow", "partly-cloudy-night-snow", "\u{1F328}\uFE0F", "Snow showers"],
  [95, "thunderstorms-rain", "thunderstorms-rain", "\u26C8\uFE0F", "Thunderstorm"]
];
var AT_NIGHT = { "\u2600\uFE0F": "\u{1F319}", "\u{1F324}\uFE0F": "\u{1F319}", "\u26C5": "\u2601\uFE0F", "\u{1F326}\uFE0F": "\u{1F327}\uFE0F" };
function describeWeather(code, isDay) {
  const [, day, night, emoji, text] = WEATHER.findLast(([start]) => code >= start) ?? WEATHER[0];
  return { icon: isDay ? day : night, emoji: !isDay && AT_NIGHT[emoji] || emoji, text };
}
function evenOut(values) {
  return values.map((value, i) => ((values[i - 1] ?? value) + 2 * value + (values[i + 1] ?? value)) / 4);
}

// widget/icons.ts
var ICON_PIXELS = 90;
var ICONS = {
  "clear-day": { png: "iVBORw0KGgoAAAANSUhEUgAAAEQAAABECAMAAAAPzWOAAAAANlBMVEVMaXH5tRz6uSD5viL5sRv/tR35uR/8vST7vyT5shn7viP6tx75th35tx37vyP5sxr7vyT6vCL6MwtdAAAAEHRSTlMAv2coFgv6Hnrj3amI80HRMBJWKQAAAAlwSFlzAAAD6AAAA+gBtXtSawAAAWtJREFUWMPtmNuWgzAIRc39ZpT8/8+OtbVjp8SEypqHtudRca8ECBCHoSGVkhrOKgLEswwHi9wX8h4QJ1U/ZPJoCroMIHshHsBiFH8xf6KYAlAMausRyAQoxSPWKwMmbD8jTnEOZ3jcsxUKidFJaTC6KLLFuFFio740GFeKeIix1g8RFm3GsuU437NISxFWCanv5VJESTg2OgVbbrIh6VeO3viLuGJGMsKIXP4oC0NkzLY8yc40ikAYC0WQ/JELqkzwiw6lotAfo2RrEJvOL4SwFGnrENubrqIcqBIgt2nLgnAECVsmbV9d9qfWsw27KmGOIWZXmlZFNSTYybX8unnW7b9KPBCW7bA4linEpGTLkiPtzX8eQJ5SwFKUeMojT6FmaRk8zetcG5VRYA3dUBq6ZxgtPMOQ4xnGLQ/Qudi6URejYVZ5SRqGJ/wVbSzHh37iBUFZ7DnxqjIoP52+NH1vox8KYfkJ0/U76AfF20fGxihCQAAAAABJRU5ErkJggg==", box: [11, 11, 79, 79] },
  "clear-night": { png: "iVBORw0KGgoAAAANSUhEUgAAAC8AAAAwCAMAAAC2edPQAAAAP1BMVEVMaXHhzILdyIXgy4Lo1o/m04vhzIHizoTizYPk0IfhzYPezIHhzYLhzYPizYPizoPgy4HizYPu3Zrt25fr2ZQbsKuHAAAAEnRSTlMARws0+O5f4dbpyBh2hZWkJ7iEzDmnAAAACXBIWXMAAAPoAAAD6AG1e1JrAAABR0lEQVRIx5WW67KFIAiFMzW8lBXy/s+63bPndLqg0vr9oQsG0GF4aJuWcZBK7eCNF/LjDDYjopPhExj8Ku8SOgaLP1GSGAfCP34RePF4iKZXONLcNXPG+342OOOY1w7v8oXv1X8xVxyhXXi44eh1i1/pzjcTHh/HtxOYzZO3DUPuibc6LnqGb2Q8GY7PoVqdzPFoaz0UkFfNkavwGSLLQ4VHcuMrvgTEV3yxpF/xmP0izvcn47SwnscVQV34RNiJsJDUf6mUwa7IggtrWtKq2Pbn7yEiUzZTyCgWjLUG5a/YK/NYkVXsOqke76oD3zi+ZGBFOB1DvZOoOEe7jk5QU6/OC7obcB1o7TsB9tbZun2Df6yL6Exj0BQzmanmyQZ+VWzBMhEG6s+lDv7qirxrP65xDuXDQV+ZMiVJC576Tc2pTNOkmYX1AdTOUmV6uwKqAAAAAElFTkSuQmCC", box: [22, 21, 69, 69] },
  "cloudy": { png: "iVBORw0KGgoAAAANSUhEUgAAAD4AAAAoCAMAAACRkLnwAAAAP1BMVEVMaXHm8Pvo8Pzk7//s8/3n8v/n8Pzn8Pzo8fzq8fzo7/zm7/rm7/zn7/zh8//n7/zn7/3o8fzn8P3x9v7u9P205zgdAAAAE3RSTlMAQ8Qf9hSiVePs2TFgdQe1gc6NBsI9wgAAAAlwSFlzAAAD6AAAA+gBtXtSawAAARtJREFUSMe9leuSwyAIhaMhBjR3eP9nrbPNZrspbdHM9Pz/BI54bJqPapNzbVOlafCIRIS4jl0xvCHwrwRD2QEu/sH3A4YCeiA+i4KZHp9pZvjAd0PwPgxd4zQ611/ewQFB8pCAM7IuSi/pHuWwSV7gshZ4pZV3Op1MNLPX8WijGdXt6cGIg9q9N9Ism4ajFedZu3I7rnnXfguX5713K4IZH89ze2K7BDGGh81PKFwoobkrN+1fD3sDXrhK+BO/PXGl4pTxtZZmGGsn38sXPDQ9uBapx/MCbVfwcK16aNyF2WUpeedqbPl6HPPeOLowetZca949sbtYx1O/p0WscZ+O0JlCcWAAPn4W7RwJxCggjMt0jlrXW5WOX+4GiEiAIC5ML5gAAAAASUVORK5CYII=", box: [14, 25, 76, 65] },
  "drizzle": { png: "iVBORw0KGgoAAAANSUhEUgAAAD4AAAA6CAMAAADfjhpgAAAAb1BMVEVMaXHo8PxFsvVFsvXq8fyDzP/s8/3n8Pzo8fxGsfbt8/1FsvXm8v/n7/zo8Pzo8Pzm7/vm7/9FsvVHsvXm7/3m8PtFsvVDsO/n7/xFsvVFsvXn7/zn8P3n7/3m7/xFsvXm8Pzx9v5GsvXu9P3w9f4L2ujCAAAAIXRSTlMA4Ery6gfxVeUc+b8TpMTUORpwMydHkQ91oNy1koFihFtSPOrCAAAACXBIWXMAAAPoAAAD6AG1e1JrAAABv0lEQVRIx92V25KDIBBERVERFfGuq7kg/v83Lhp1LUMSwKqt2u2neciRoaeHWNZHpbSkqWUk90oAgp6HQNJof8LtAR7ZQyNGcaRFU4DZXhzdNegrZEfBWJlunmnGvA98dI8Jia+RRWW04C/vZhQj4dUobOoAkwsWL2kf8c0m/gIfEw2vZO2XL+akRLORyPGEqQlJ0+N7iri8e6JIM97LcKCKs06WF6SMy7wrlHGp9ak6/pz7kiCsbF1zvDeBTF1cPD39LvkF4ExTHHbr25UCZiAO6JKXkRkJzRe4e2a0WF132hTDwxnDjc68nwXEomFzHFLrws1xEaD+DN6fOl2kv/ROnH7R2XPps0VODE7kpoTGvc+L35ma93ixI8PYQn/Z2MQgeSPcHh03hroNYLD/syg6AD3M1YQ9lFzc40tNfVXRyPqfcrOwzeeqvoVVMFdBFd5qNbwahsGZqVBUX5PD7peoQjXcET8dsunIqRhsUdlzFfwGfmi+1mx+Z10Vtot1bVjVf2f6gZ1vVaBN28L/dq6yZQ5actaZBRoz+2l9WIdvb8PX0TToYbp97Wwx0FAuqNvqgpPp712+nljnbwLzDZeO7Q/TG6PVAAAAAElFTkSuQmCC", box: [14, 25, 76, 83] },
  "fog": { png: "iVBORw0KGgoAAAANSUhEUgAAAD4AAAA7CAMAAAAU0snFAAAATlBMVEVMaXHf5/Xd4uzs8/3S1dno8Pzq8fzm7/vS1dvS1dvn8Pzo8Pzt8/3h6PfX6fHo8Pzm7/vn7/zm8PvS1Nvm7/zn8P3n7/zx9v7S1dvu9P6Um6YJAAAAF3RSTlMAFCjxROPqVamHotT5GwfEOXdH4mCItQVmwbsAAAAJcEhZcwAAA+gAAAPoAbV7UmsAAAFgSURBVEjH7ZZbcsMgDAABVzgFbPAjVrj/RUsmj6aGNBL0o9PpfntBSEJGiJcMYQ6DqGJcPYDuOgA7sZcYj+DwhgMjWXawn/JlgZVhrxr3aEO2p9xG7F74cjXem1WKULKTf/yuRgZcRIwONsAyWj21e4i3r2J8okfLyFUp/PlJnUg2oi/rlmYjFLun74h6OXpPtDEWawdUHbdSv9D1Uu6UbtIH8u4x7/vZgyPr0/7cnh75+dqDNQ+dryAik6i3gX3qLwtAuPZLxCpAsZo1w46Mm1LI4VR78mv4KXZXr+sgjrFeTw3UpJtWfe6agpcNmT+PLd9QuNQ3s244emKrTd5lYktb5+v+emNtTefp+9AZjeYG4ODxZ6G29ABykYbr0kNp3E/q0FMJUvzzW+iXE5mlz37vJxb7wg88PXucHzj2ofC8eCOj/ljd5TuD7MKOCyfzSzYseHVXP7u7UAcG980/ADu4vSKb2U19AAAAAElFTkSuQmCC", box: [14, 25, 76, 84] },
  "overcast-day": { png: "iVBORw0KGgoAAAANSUhEUgAAAEsAAAAxCAMAAAClKaR/AAABHVBMVEVMaXHn8P33vCT7viP7vCPt8/zq8fzn8Pzp8fyHj5vq8fvn7PLr8/3o8Pz5tBuDi5fk7//7uB/7vyP/uyHM3u/5uB/6viP7uh36viT6viOBi5mGjZr4sBnn8Pv/vSP/sRjn7/j6viOEi5jm7/yQl6Pn7/2GjZvm7/vn7/z5tx36th36viL6viPo7/zn7/uwuMX4sBiLk5/s48v6uR/4sRjo8Pz6uR/n8P2EjJWFjJmHjZr3sRiHjZuGjZqHjZnn7/zp7e/7vyT7vyPy1JbL09/f5/K/xda4wczx9v6Yn6v6vCL7vyTu9P3v9f7h6fWTmqaWnanx9f6lrLjY4OzO1eH0zm7s7u3q6uS9xNHCydbu3rD4wTb2x07r59r5vy9pwq85AAAASHRSTlMAFSLaHf3rVebl+zzx4ewxH1WEDwf8qBaw4hbY2EcKBMh1R2H4gbCm2L5FL/VznPqh6/tmsM6Rjg5qw3uXhXa088TKL+P0Iz7QKofbAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACkElEQVRIx83Wx3baQBQGYARIjJrpxgnV9GoTmmtcsxihAhgcYqe8/2NkBBJq2BkGL/IvWMw5fOdOuxqfz5XWfcz3UTmU5dRHWUey7P9/rNxWK58joO7l4y2WP9Bu7kzFZXmDjeS2UY3/kywT7GnMwnL9lkUFSLZUx/qOkZROBYkWH2EPjoGok4rwPB/BxY4DUX3nmqNBt6/PLN5omFSiVBABIwhAHHYo7OqimYPxeJw86NoOQ+JM5GZwnRkNTjC1K13Sk8zEzTG+zkF7aFDCqsqkENYwxkoAusOc/JvKZ8ZWDqKrsQ4DveG+XVYvPr9rNTdl/Xl+7fVqJcrHb6MQ9jIts1Wv1jrUE8v7fF1D+vm6pFU4UzlQuIPboz1J0oQtuq0HeRU0pcaael4q5l9U5Q1LnUsobPi8eFG0lTdaUW10cQZr6jvECHeKrCnLlidosucbLOhH0Y/AVRJRv7Aoo7Cp/iNN0t6VC+pr/xviRZOsTC+9GzlIYs7QnKSZL2FvG8ske5gUVF5s1uSrt7BUZolrwYV9klWXE0XrT91hW3O7xd4kbBTqokeoSwFcama3JKmcDtup3Sx14bBQaSYWXDXk7BBw2Gv/Q3JhxsHIBxD1WGAgfhRNmy+eJO/BiLflAC8qcMeoml2b3BjtJvYoQoKomoVNrs3FL6iQKBa2ObAhgYwyLrnjIg1nhBakjQ2dps0vKYDEMTrG5nyFuD0sfcVsDbuikFvKKcumr612eLaHpbo+l/vUpdacVlbYY44Vp0XtsY9C1tVRC+SWmHBZWYb4rNY8rf6WJrSA9z1G1ckuNxPa8sqh6gSVqUxn65MpUQO7lsaJ2bceYJFbEQi0ghdOAPVK4r33XIQP4Yb3LPpfURhUZ4JCdz4AAAAASUVORK5CYII=", box: [9, 16, 84, 65] },
  "overcast-night": { png: "iVBORw0KGgoAAAANSUhEUgAAAEcAAAAvCAMAAACGyScaAAAA4VBMVEVMaXHq8fzo8PzV2cbl6eTp8fzizoTn8PyHj5vt8/zk0Ijo1o+Ci5jq8fuDi5fr8/3o7/3m7vvizoTk7//n8Pzm7/zm7/vfyIGEi5iQl6OGjZuHjprn8Pvn7/ywuMXn7/vhzIOGjZvn7/yLk5/hzIKGjZnn8P3izYPhzIHn7/rhzYPo8PyHjZqFjJnizoPizoPm7/vgzoTgzoPL09/gyoOGjZrx9v7u3ZqYn6vu9P3w9f6Tmqbq8PTh6fWWnant25jr2ZSlrLjU2+jp7e7s5Lvu36Tb5PDI0Nzp6+K+xdLs4a4khnIMAAAANnRSTlMA6+EIFebcVeX96fUT+zHxeT3HH8VgpSVH+LDaR9j6nISRtet8eourRy+4z8NqlLJRbjrjXc1us89BAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACL0lEQVRIx6XWWXuiMBQGYFmigKUsIu5d7LR2b2cLmywurXb+/w8aRJaAMhOT78IbfN7nnENI0mgg6d036NObNSWJXtGlyLKatMyVFFpxdEpm1t4pVvhGxzzuGSt8pGsqZSj7+iFlTM2cOw+a1vm/o4e5I/WqD7muwQJGUQD7pPL/ZO6LcqzotaLcsbIL93FFcMnjlVNtTJvIEI0IurUM10QYq/0dedQFsBrmsratNupYTS5/ojLwMPLP5+HL2RHnW1RyIr1rGobZ5RvaMSaGvoKBMDyUXkvOx3YVD9Z1ZTBl4fH4C9v2hH7VeUPHvJ472d8dp8ZxP+04wvlZ/6WPlDWLUAZiRL6InUAQBh7a4FXh/MFioLvcFRTsfmxvlEG/ive1gnjx7SLBc+rw+XJei5hO0liWm/MUytfhFpOBzgZxvOtsAbVPbAvCJdrYsPJhfMzJHOGWKxWE77ioY9uDUToiPTrR2ZScuKQ9xDdDa72ai9hz/rIr0O/08JK2+MOJHd//3Czsw5f/wDrwxDj+EpG822QfZyFBHH9RWUSGC4lSQEk9LYWMSXeQfD5PhOXE+3764oLRbjoAEictKFk/7zK5k0wo3WTvHHLHuRCE0fV+K6NykONMpXBcs3DGCkU9auHwFO9LGSMnmEHusBzijBnidWiWjtSpSOiA8n2In5B9GUyrcsbzE4KKXEY9vEyZ4NSSZHZ89E46ZYEiOniRFTBRubqbWUdrYeZdO7hw/gU1IdDyVB2TfwAAAABJRU5ErkJggg==", box: [13, 18, 84, 65] },
  "partly-cloudy-day": { png: "iVBORw0KGgoAAAANSUhEUgAAAEMAAAAxCAMAAAC2/uSLAAAAyVBMVEVMaXH9uyDt8/3t8/zq8fv7viPr8/3n8Pzp8fz4vCTo8Pz/uyP6uh/l8Pz7uR/5tBvm7v/o7/nm8Pv/uBv7vyPn7/zo7/zm7vvh8//5uiD5uB/m7/r7vCHo8fz6viTn8P3n7/zn7/34sBn5sxvk8f/6th36viL6viP6uR/m7vzn8Pv4sBjm7/v6viPn7/vm7/vm8fzy1Jbp7Ovq48/v3LHx9v76vCL7vyTu9P3w9f70zm7q6uLs7u35wDL2x07t37Pu3azs48fs48kaAEETAAAANXRSTlMAGPb9693wVeUh4A6qE1bsGsVHBoZ12D0HefwvyM2vjLV/2pkkRS/1bWOavKS6oKhbL/XyQoZ7XjwAAAAJcEhZcwAAA+gAAAPoAbV7UmsAAAIcSURBVEjHxZXZlppAEIaRzbYFFEVARsd91DHOkqQExuzv/1DpVppNiA1c5L/y1JHvVNfylyDk9DSxhKbSfL/VlPHo+53/x+gWMobDCoiJvytgdJTthj8L3/fH0W/L33YZIolyyEogQ+MpQShVWkQhu0ykVRVxgUwyASOL6D84Tv8eZKwY9CWb1UHb0W+7xyNDuHsTI1lVEZ6O7nIEY9k7nU5eb5VqqjvDYghXhRJ60e/kQglU3jIeGMcWIS0Jvf0zC4YgkEMU28uQl/xcjhguT4l6xiU2ukUAiC+ljE2cxvePX7+/vO51wSlCAKiLnF9oVBYp4ooRfp6lEEJSP/MzFEt+yK3KRST1wxXxcQ7YX4OghBFOM4zVBbElA65dEd+AQ+ogA+lQ0VaOPYL4wYWA0CyuaYfW9Ax8QiWjpnmcL7l9TGIjS+8PJwKCWcmEtCa8TwGYF31vkLrqMjejoKjEtR4FYY14EQWNocZ3JE7Dz/hUhFBagykSuWs6ym8sRbybKvBLQth+Tm9Nd+srX3EAFRXI85Q1bqx3DDUU4HQqZgi1hNYx4k2th4DQdhljWjMNYoysQfxzcSscMdpifQbzxVlQn8GmrREjOjeLBgy2OQO1QR7RsdEb9CV2RbNBb9mQDeS6CCkxkrlUk5E6Erpdb9rldmpx+3aNTEI5a2fuK6qaiohvLtV6jmVVCvgkqcheuEVXau20eeXExfwLcTeFxZAsumkAAAAASUVORK5CYII=", box: [9, 16, 76, 65] },
  "partly-cloudy-day-rain": { png: "iVBORw0KGgoAAAANSUhEUgAAAEMAAABCCAMAAAA7SJvkAAAA5FBMVEVMaXFFsvb6viREsvXq8fv7viOUzP/n8Pzo8fz4vCTr8vxFsfXn8Pvs8/39uyDt8/3/uyNGsvRFsvZFsvXo8P36uyD7uR/n7/xFsfVFsvXm8Pv/uBv7vyPm7vtFsvTo7/lGsvX5uiDn7/xFsvVFsvP4sBj5uB/n6+3n8Pzl7v/5wjnn8P3m7/xFsfXn7/1FsfX5sxro8fz6th36viPh8P/q7ev5tRzm8PpFsvT4sBn6uR/m7/v5tx74sBnq48/v3LHx9v5GsvX6vCL7vyTu9P3w9f70zm7q6uL3xELu3rDt8fXs48jMeUOcAAAAQHRSTlMANawP6d0GVeMh73+h9Rj8Dltp4xbDVtm6+kcGhD2ruo53dVAkqfwpxh0vjGHUf6DpzkX1EfzxMkbckVFq0fJCaYYEDQAAAAlwSFlzAAAD6AAAA+gBtXtSawAAArpJREFUWMPFlWt3ojAQhlERI4p4p94v9a7Vql1bbbsNArpt////2QSJioY1gT2776c5HOZh8k5mEIQLjQpVIajChpH6C4z4/2OkqYxKhQNRMFoURjy6XLBXYRhHyMZYpgnCMDh6VD1BKsXRCRHlaRGGvLmepHgRNqTgelB0I4bPtdrwFqQVLeKTLDbd7hvOTRcKBCFNBgDIsgzAvJ2/WU1xvdput73H7llTpTFQLHiQpYLk041aHrcH9d6PF6amKfBcKpj8sQqCQBBizkSElxKT3ojKenvSqmg/a18jIFS8IYsVARi7z++fyUleqNEQEMrTi30RxqoiE7sO4dfn/suCFvKv8QPSJfYvRsUWKr1wQOz2JnnVND0Y1tzF2NiI5YjUsfP6tvs0ZRckjoVb2erhgzAhoDWgexrHrd1DNgGPq9btbXdfjAyl7LFG1r1vRgQ0xx43JPXOehQIG7T8IvI1LwZhoK0VRluCmUFpDF58mAGYGUkaIpoqz4HC7Gn7cmIxYjSQIbtUALTk+dSkl0b0A5iQU6bYOFuNi2ofQB8ywfNZKQML+hI4nScm+0NAS5MIY+6zDDQ4pEFDAH0LOIxXxT9DdGwdm/4Z5LYFYji3fhqAQSanHMAP0/nZ5AP05bjiBwF6Sy5ZWQxqKVJD9VvGaXSfNH+3XYydDW5e81GJJbrXmZQUeUtRwNWfqt/QRFk12aTKQJtKtL9UvxZj1GstL/wLde4jV1HoReJBvJT0UsiOsrqe69hRU9cfeCB3uq7P7CiHogQOIiUU3XMwcoQR0QkjpPMxaJlZHHU47KBkIjv0EocftExs0QOHHbRMbFGdsy0XmdLRIo621CnmZny3xc7M4CjEzqBlJnAUYWfQMusoyAmcrbUzZ8dMbPMdByNUIu/jipoCqSjLNbazpnP0TD3h3M1s3QPxG05rBYqJXN71AAAAAElFTkSuQmCC", box: [9, 16, 76, 82] },
  "partly-cloudy-day-snow": { png: "iVBORw0KGgoAAAANSUhEUgAAAEMAAABGCAMAAACg2dnyAAAAvVBMVEVMaXH/26L4vCT6uyHs8/zp8fzq8v7o8fzt8/vr8fvo+v/r7/bq8vvq8frq8f3r8fzp8fvq8fvp8fzu8/r/uyHs8vvt8vvt8/zr8vz9uyDp8Pzq8v3s8/rr8vz7viTq6+b5tBvq8fzp7v/u8/r7vyP5uiDq8Pv6th76uh/6vyn7vyPr8/z4sBj7uiD6tx76th36viLs48v4sBn7viPy1Jb6viTx9v7u8/z6vCH7vyTu9P3w9f70zm7u3rD2x05nwNvpAAAANnRSTlMAAyGt8eUWVf3qBz1HxR3XpCng9w2Uu/h/GHSKMs3a/uy0Dmvhd2JUwPmEXJ5kzkUv+9yOL39ZDxbXAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADJElEQVRYw8WYi3KiMBSGQQMSLiKggtdWrbdata3dHIF23/+xNkEQUFwj7Mz+44wzZ8LHueUEEIQLva9ehaqq+37vHzBq/4/RLmSIbX6CuPLnBYzaeL3n98L3z5CDv47vXnvx/V/8jrymkPb2PUWMHykRg2xzlt6jiAiyyxm2eURzqGlN8Q5kPl6y7O4P9bctu7a9WiUIdWHYEkZIskd9+a43y8/nI9XzW6ao6sB2Q3JSqEitO5R5RGDanSGa6ZKsFGnzVy/OiONxFdsWmFwKd27nRfxMEcfnZWTrXyMIQa2bjP3ZjfX3z8dHayELWhGCQryLeVFneqXuvSWEnyclJGHoSsYTKRa2coydH4m6vjohvp+CZGkQ3GCEoxzjECHWtMHrMYJwCOk5SI2JlXLOEL+5ECQ0inNaozn1+RCESNMbI4xG4nAyLoJJx8jn8YMTQYLBjQ7p7XhDIWRSdP2S5lXG3IxuQUJf/DqdEhIvoqAwbPA9xmgVIcY9fSS53DntX+7YMUV8GYjwS5Fss5PdNe21P9ZsIA8qwJPMUNsfvmxSQoE9zLhihKSUpDSeDSqHIKGpJoxRSTcIcZMC8ffFteyY0XDLM3Cc1kFQnpF0WyVG58TwKjCSnaOjCn7Eh41coS7nqWhUqG3SZDoui4B0kEyUkgwp3bpTs1y340Zm48pmiV4NcX6cqS3pUVdc++qksiY2RkrAJxdJpqcWnVKW1uCVdv8RUeQ23pTmFByGFjIeoXigXC+fATQ5r5cnHdkDEBvdRbZsrSZj6N0+D2MDgLoABoCdGnUAhxrpD/EwphM4CTWyfsRGZ8YXjY7pYmWSr54mMYTBmRHdjO7odrIPXdooMiotmQvBwqCr6U2jFGtRXZXI6AKYXL2hON4AYGhA9LBjAsuA5TiDPoDWhRFXLE1ZYLUVLFWgO8IBOrlVZoz6w5ry9tgMMPvr0PApQzcRO4ka4Ewf6FN1Fh1ftEeQCzZNEHvzERdaiffvZjduCk8USksc0HoA1it8QRiemoK2ilqaQRHYBZP6sijN8PBgSusy7NpWpS8iUX9UlAGbygz1Xhh/AO8Nsq9hb+aoAAAAAElFTkSuQmCC", box: [9, 16, 76, 86] },
  "partly-cloudy-night": { png: "iVBORw0KGgoAAAANSUhEUgAAAD8AAAAvCAMAAABjV+J2AAAAeFBMVEVMaXHm7/vn8PvizoXr8v3o8Pzt8/zn8Pzp8fzl8P/m7/vi5s7o1o/n7/zizoTk0IfhzYLfyIHo7/zizYPn8P3m7/zo8Pzn7/zhzIHn8Pzo8fzgzITjzYTx9v7u3Zrt9P3w9f7q7/Ps2pXp7Onu36Ts5Lzs4rLp6ttr3uOiAAAAHXRSTlMAQqHf8OH6VecWKwf1d8rpgiHYs4hgwrVDx89ln7CT1cUAAAAJcEhZcwAAA+gAAAPoAbV7UmsAAAGZSURBVEjHpZbZgoIgFIZFgUBzzaWaAdGWef83HK00MJ3B43+LH2c/4jia0qMDV3rw4hhOR3ErZQTFk56G84e9fOiwDQfyyYDD/D/GAy692Q+4jxBf5qMRl3E6PQyKE2EYY0bOIf/PvGyTCZ0TqsRTijKX/21+GgDKqNBFSfGBB57O77+0o4KJqbD74f5eGg4E40n4ic9ckLQG30aFW5ZuwR00h3cX5Cb/bfDXn6ZLmOpyVRExL+abvafjt2bItlD1Aq/Oi/ZvjbAQRgvx361woUqd/3rn/yLsRPQ2Ssf2u1FL3gzAW2te1Pns9Da2vKjmGvhqz5dz68OeNwvQTWC7kp/MQOq18n5pauv8hdPl713sg+94RjJXnwKfKLFSilVjF3EiAFJkcOGkBEivC3YYhguVPZbVGWi+26d9ITgTYJHefQrn+12W13C+76Rcwfm+k7fyCG/gw235f2yy04b69Q2EwA7Uz0VQQSv4WuQ8g5WA7YYBzgA9qNh7DQUuW+sCJcZfxK+6ZxKt7UQxy8Jg+hLx0c5W7+fcL7m739WQZgkMAAAAAElFTkSuQmCC", box: [13, 18, 76, 65] },
  "partly-cloudy-night-rain": { png: "iVBORw0KGgoAAAANSUhEUgAAAD8AAABACAMAAACa9V/5AAAArlBMVEVMaXHo8PxGsvTs8/1GsvWDxOqfwefn8Pzp8fzr8vzn8PtFsfXk5N3m8Pvk0Ijo8PxFsvbo8PxFsvRFsvVFsfXk8v9EsvPm7vtFsvRGsvXhzYPm8PtFsvVFsvXm7/zn7/zo1Y7izoXfyoHizYPizoTizYNFsfVFsfXp15Hn7/3n8P3jzoThy4Lo7/zn7vzhzYPx9v7u3ZpGsvXu9P3s25bq7/Pp6+Tu36Ts5Lzs4rJezcnmAAAAMHRSTlMA4TD4VgoEVefvoX8aK+nEadT+47oTFT2rjoRH+UJgtfS7K8vhqdSg+X+M2Uxyd3PyiegPAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACVUlEQVRIx7WW7XKqMBCGCYgGRBGtolZFq9bv04Sgtfd/YydRQELjzBKn76+dgYfsvtksMYyCvKOhr4/1qt2ua9PLdkLpQRcfC5rShR5dX88FTZO1Hr+44zTRW3+c4pQutaxrZ/gT/7xWGHrPd2aZ5Hz7o/zQnvkIO46DUXDylPjxsTxNxiV6jyySycJuX7U8LeggpRkGD1qIodnvvVsV+flX4dEMk7Ict+zDcV7k6crOn5x+47wIt8R/JRK/Xcxc33dnfSNU4TyDncyvJf77crYYL9TCESJq4Zbce0X+ema5V+wJz4Kn61/PBCDnXWreB/8DwgnxJf+3OQ/ECSq2kZe335UBeUsq4JDxFyBO2F4yYFsxfUIi6YykDfwN533V+NDm0wEA51npDHirhP5czgzM/ytPsNUFnjzn+TByi6eghRipKIajfJx5iGiIoSwFnxEtpR9oOERTwW2YBbo4scRGeFibJ0ikb+nzYpbtmT7PTi/yvJN3L/Lvzgs8/xn0X/D/Nor9F/ZPNJB+AekgiHQdTAd5P9D7gNPIDnCg04P4MYZsF1dNwULSX6QV8WsSA8pycLCzyzeZVtiAKuwbf6lBbZBGZi1L05yC7/bTSTwxb1GnG/funxrF8acN5N/iON7coh6PmreMujyqAflexg/ijJ/GcF5FdURkAstXULz8eAI0UEUJSz6B5asoYcmwgv0lyu5mlgDtL1FmBftVVK2C/SqqyYMusP1U1JBHPQO+fXdqk1PC0jcgb06yd0UmIyPLpAM+fptRenxrw+a95+qd4RP8P+W6k5UXZiPkAAAAAElFTkSuQmCC", box: [13, 18, 76, 82] },
  "partly-cloudy-night-snow": { png: "iVBORw0KGgoAAAANSUhEUgAAAD8AAABECAMAAAABZB3vAAAAh1BMVEVMaXHo6ujq8vrq8f7u8/vt8vv88OHo8fzp8fzr8vzjz4bm8Ovr8fvs8fvr8/vr8fzr8vzs8vvp8fvr8fzq8fzs8vzq8Pzt8/zp1o/hzYLizYPizoXo8PveyIDizYPhzIHgzITn04zjzYTx9v7u3Zru8/zu9f7q7/Lt25jr2ZTt4Kbs5Lvp6+T9EsWMAAAAI3RSTlMAFCwc9f0DVePs5Ag8tkbXym+kwWCPfIb2grPGmyfTQ2XvnyIFAHIAAAAJcEhZcwAAA+gAAAPoAbV7UmsAAAKpSURBVFjDpZeHkqsgFIYtaEBR7G7alouYZJP3f74LtogxK+I/O7MT9INTAQ1jJPPLNbR1Pniep82fj96tqj518b13rbiOerR7+BB0dT3o8R2uy+87XNP+L6/HK2/2BdvC2H6fmc/rkz9PH/pZCiFCCMIoNueX/xnw6raf0DkEtJcDT3MzHJ/L8wKQzMTkSbczZK+580Z49fE9epQhOhU6uX+YLyLgD0/iV5xSkEyTd5P42zFL0jTJTAPP4dyCQub/Sfzv4+LUlNYODCCdF7Tk2huH736p+9dq9oavo7fr3y9UQSh84/+vEk5pOua/h+KvFHEKx2VkDvm/O4o8kBz47PmHIk5ZPtu9quZTGkg94q2L3jSAvQHavHu8rePrSQ+YfPO988JVjl883fy9h7rxYhuA5DTuAgsyulI1CoYqsiHVUD00YlRTLUG7wXeIaoo0m1mki1NQaHvfeSDMB/o84iEsmT4vKinfwNcnwyi28LwTwg3+M54Ac0P8m50s3ZA/cdqF2vXH2o0gcHSXb1vQJHoNhHZ9AxMdC0YnsZ/AtSYAKJ0iVkAgcJiaHARJ4U9vMhbeqQqbf99nlQdnhUHwOmihSHWGkjmvr8aM2QqsGZzskjF3l46uen6S2IIPg3iJzxgDKWP8jzwHQz4YNINgef0uR0NxNet3gyBe9iBEIsOBnKEQCjxViEBI2hLJxxPgqB1MFicIhen8Tb5Y4w5ucsd/gmaQLObeAQWPP05ZUwOkOastAEoefxws84ZtGiJ/huWLigPiruQatt3m3/JV6idmSPzLubucDwkQTuwYMBXrz4+bk5nHjHekCLwoJTfDK7+r7K4UQKH5VeuWYkOQr8srZEXdbpH7WjzHocOI0/q/XgUqfR5/K518cawRkO/KGj5km3h/yfT/axkkx0XVcb4AAAAASUVORK5CYII=", box: [13, 18, 76, 86] },
  "rain": { png: "iVBORw0KGgoAAAANSUhEUgAAAD4AAAA5CAMAAABZGmjOAAAAdVBMVEVMaXFGsvRFsvXs8/3m8P/o8Pzq8vzn8Pzp8fxxwfzo8PxGs/RFsvXm7/vt8/3o8Pzm7/1FsvXn7/xGsvVFsfXm8PtFsvVEsvNFsvRFsfbm7/zn7/vn8P3o8Pzn8PxFsfVFsfXn8Pub0vjx9v5GsvXu9P3w9f5tkGvDAAAAI3RSTlMAYXz1FuHuVecIxi5OOfzWJuN3jLpH+hWrOWCiiLir1KCaQg5T+Y8AAAAJcEhZcwAAA+gAAAPoAbV7UmsAAAHOSURBVEjHpZfbmoIgFIU9gYhnSzPNDh/g+z/igGk1iTMbXFf7wh82i7XNHOdfFWmdBo6Voo4igjEmiFbGS0QX5I/sqTEjvdkCae6zT2WoM6A7wr6FH2C6wmwtv/8bCrqe0r4LnJQwnfDlL/iqvBqlTQNiepFikw6RWJ4SYgMfcwOvdO3XG/cEotlI9XjOYELa9IQYiPva7imQZkJ7dwiKs0F35WQXXoBxrfXw3cd17muKfLB11ffOFDO4MoLyx0fyCySYoQQZlvAEiFlIoHTOy8ishAqjsK5HN1KTYrm5DH9llLZ1+7J33x4nqXMR9rgM0C78sQuX6a/9Xc3vcV69tuiOi5O5qbF179PgD5nt5tPQBZaxxeE8sbnF/iN5vXSiKzFtwEefPxbFVX4BZQKmDJO8ilbfXyFUtt9pIJ2S01zFydLjOYmAdNLwJp4ql/PyudKB8xuQP3LO71NVysqb+mlklcDwcsFPfMHPHIzrIFdVMQjXQfLovIGdXQcpO26wo+sgZUcLN/4LilRDB7jxb2jyMFaVC/sLoIEmO85w493fHnqqMjX+DbWyKGFHf0P3F6TcPMLwuFkeTV52e2DnJHU/zPPqtt58YK/doH8A9Y8DqryQ94oAAAAASUVORK5CYII=", box: [14, 25, 76, 82] },
  "sleet": { png: "iVBORw0KGgoAAAANSUhEUgAAAD4AAAA6CAMAAADfjhpgAAAAclBMVEVMaXHs8/3o8Pvo8Pzn8f/r8fyZ0f7o8fzp8fzt8/zo8Pvo8Pzo8PtFsfWb0flGsvXp8Pzr8vzm8PtFsfVGsvVGsfXp8fzq8Pvq8PxFsvXn7/1FsvXu8/vm8PxFsvVFsvVFsvXn8P1FsvPx9v5GsvXu9P39b0+gAAAAI3RSTlMA8SbEF+oHVeP5O9mfNRFhdM1Hp0yKqWS3u4H5j1x35NONJAQvbAgAAAAJcEhZcwAAA+gAAAPoAbV7UmsAAAH4SURBVEjHpZfrlqsgDIUVBYOo1V7UqdPOdDDv/4oDVj09lU4j7j9di+VHyCYBGgRvxdI0jQMviSYC4GEIUJWrpxA3kHqShGzdBKn6B1shXFbQDdfP4hmZLpe01uEbvrhkUVQ3cZC6aMOf/4DjGiSaJCW0oN3i7CWdAM424Qscq1f0hWuCwv2LfSLRWkduXNFoDYUz8ZCIu1cfEWmNNxcOVFy3ri2n4y7vGN+E06Pjsu73FUgyXj5Hjugrt20PKnuofAaoVwp5G6/3/L81pGO9oPYSDAlcQu0pJQxe+dJalr6Zj+FNo0l/3BxcZ/THTQHdtuDZtuhZsA834OdNzttjK/LHwdTNnm9I3aj1NQ+GpiuUH8+TsWOVT+Xx+dARNV+7AKkeLwtWKx5KpEmGoM5i8f5KqPJ9p5H0c1zeoflREOlj13f509ip77+J/Eff94enB1Nnxo40/GuJ5z0ZL+yn1+kOuP/s7NgPCX+M1MpkSr3vaLk/RpL4OdvxTUt9itRUpTA4qyvmsuMv422kClFJrEwlN8Iu6LTO+BTGEq+LwY4d7S/AHEl82h6yXT3YkdONt5Hi7N6BvBns6FcYnw/3NkqJ3EyQHMzQFy316xQpw5YZ5xsuU+vmBw3Pu+nT+L7vIh6m3FEb7nCa+xXGV9T1sPPpfJa8MewXwwsCQFpa6hEAAAAASUVORK5CYII=", box: [14, 25, 76, 83] },
  "snow": { png: "iVBORw0KGgoAAAANSUhEUgAAAD4AAAA9CAMAAADCiyrYAAAARVBMVEVMaXHs+//q8fzs8vvp8v/t8/zr8fzo8fzp8fzt8/vs8vzr8fzq8Pzs8vvr8vrq8vvr8fvp8fvq8fzp7v/p8fzx9v7u9PzUZByAAAAAFXRSTlMABsa4F/LqVeP6i9V4ZC9HPZ8jD6rfLBJDAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACA0lEQVRIx6WX15LDIAxF6aYZV/T/n7rCcXacmF2KNXlicoLKlVAIKdoa5lmQLqMj01pJqTXzzT9BrZbxbUYvWxM9OxOvBnpooEcVv00t1bS/0zHKAr8NC2P7KMico5H3/8Bi1waONHEd86bCn/Sg4TdN8AceXUOucu5PeTpU0TGyPO7q6Kiz6hlkJZ73nlXSEWwO17V45LmSP8NXVY2zR7fDXfcT06Ya/5a9YPWep7bXbrkoP2iIjQaKi/acf/gQGvXyLd61Saz31qUNnXI343sjP91H300/joPLQj+OAnqEL8Q/wyf5yPknmU9jiz0oHOpmUg9CR+O9ydNH022dslXnay9cj/LU79Chu2oNwOjrY7HuuAAZqDOjtPP0e1LPQ6317mlVC5XMPCNBMlqHWzD3b44AFR4LvggLQAc+XrbDfVkTPnFf2uUAJAdgAJcVZsJk4yF+ZAHf+FkcOVxvfx+ORfcnlSrLPwOddaLZWqbdSxl2+1huX4dLKXtTchG/iFcdmZyPopn3oSvV3EiPmZ8ZHLV3kKJdjbEeD3kRJ6sgqXAkUILFN2kNokSIV93XmoXegzrUg6EiPjmZntIBzFb7B+R4erH22IMp5eNxOLdJfz0lID3t6x2bBoCa+uDgzuFgu27H2JUBZ16xN5tXdsPMB65D7+Qw+fW3PoDxCU5LPfYDkeydETS+fVgAAAAASUVORK5CYII=", box: [14, 25, 76, 86] },
  "thunderstorms-rain": { png: "iVBORw0KGgoAAAANSUhEUgAAAD4AAAA7CAMAAAAU0snFAAAA21BMVEVMaXH0qiro8Pzr8/3m8P/t8/3Aztrn8Pzo8fzq8fzu9PxGsvRFsvTn8PxFsfdGsvRFsvXo7/zm8Pvn7/rn7fVFsvVFsvXn8Pzn7/zn8Pzm7vv1pyHzrC7n7/zl8P9FsvXn7/1FsvXo8Pzk8P/o8fxFsvVGsvX0qSj1qSfn7/tGsvRFsfTxqSj3qiNLsu9GsfX1qCXxpij0qh+9rGjbqkbuzZ7x9v73sDdGsvX3rjPu9P3w9f72tUj0zYr2sT3y7eb0w27y6+HqrDj1u1feq0JxsML00pmZrZPPrFQb0szHAAAANnRSTlMA5eDwF/gGVeXq/mD8pQ2pMthHL2Hbu5R1xj0q9bUjg4FDwRDOdlHbqlGPHslk9IuAUxjwwhpk8XG4AAAACXBIWXMAAAPoAAAD6AG1e1JrAAACgUlEQVRIx7WWe3uaMBjFIQgGFBXFekNrvRRbnW23PRGhda29bN//EzUEQpkSfHHPzl88yM9zOHkTlaSTGrX6/ZJ0ljS7h7CuKBjNuoW/QusgNSCRAhWb00J031JJWga2C9C2Tg6ld8B095gmRDHzoaltTiamXZL6WTTlxzlwycS0q4DWNEQkW3pLSN9ggz/lGwI8mBXoKit+M5tugWgSTLJxi8CEM6enrADx7PQTIE38zNlBUJwMs5Ycg/Gs7kZgPOj9k3twPPfNGVbB1XUPnXsKgcvAyOqkJr+FDFJQvj7kZ1cJkTPkozhALyBnCY8KDevRClgaxWdnmhOidnPX++Ux1qugWkRPGPF6P203TNtn8cE19oX4Y0Rvdr/EA9QR4i+7E+bh1hW78+xC83D6m8qJ7GJz4o/FzfPsYnN2bPXys+eYE0TnpqnnZs8xN9jGHxo52fPMMdt0UysQZ88x18vxjrVUUfbt7inSx6FFoCeHjmbqgSA718fhdkHpH4vREOmK4X+Jz0y89q/pz1QFW2Pt8KTul1OS0/RGttOf3Zz8nzb4C3ceivyjWl4v79PZnYUkNa40IH1V9dYr2XVd2Yle3NWkO89r12D4hed59fDiWxRBHki1Kr13DcPXHF8w3LmngTwwXgsfnYdXLou+oleV8F4D9uqJE2tf/k6vbumtKqw75rQMF29P6f0Dr6MNe/XEiTX3g91r8zpgxbfj5rZvDGLFX8LwxIk2t39nUCN8nwqs+MRJ3ux/R1CB4hOngbP9E0OXYR01ePEN1tzbOobq8OLn3GnhvHMobPMChjeq8aPuTwrdSjx8Bbrh6ncs8Uqr1OfxpM3rFamYBgPp/+sT8YybbEgP0J0AAAAASUVORK5CYII=", box: [14, 25, 76, 84] }
};

// widget/weather-icon.ts
var SQUARE = 1.5;
var images = /* @__PURE__ */ new Map();
function imageOf(icon) {
  let image = images.get(icon);
  if (!image) images.set(icon, image = Image.fromData(Data.fromBase64String(ICONS[icon].png)));
  return image;
}
function drawIcon(context, icon, x, middle, size) {
  const square = size * SQUARE;
  const scale = square / ICON_PIXELS;
  const [left, top, right, bottom] = ICONS[icon].box;
  const rect = new Rect(x - square / 2 + left * scale, middle - square / 2 + top * scale, (right - left) * scale, (bottom - top) * scale);
  context.drawImageInRect(imageOf(icon), rect);
}
var boxes = Object.values(ICONS).map(({ box }) => box);
var ALL = {
  left: Math.min(...boxes.map(([left]) => left)),
  top: Math.min(...boxes.map(([, top]) => top)),
  right: Math.max(...boxes.map(([, , right]) => right)),
  bottom: Math.max(...boxes.map(([, , , bottom]) => bottom))
};
var pictureSize = (size) => {
  const scale = size * SQUARE / ICON_PIXELS;
  return new Size((ALL.right - ALL.left) * scale, (ALL.bottom - ALL.top) * scale);
};
function iconPicture(icon, size) {
  const square = size * SQUARE;
  const scale = square / ICON_PIXELS;
  const context = new DrawContext();
  context.size = pictureSize(size);
  context.respectScreenScale = true;
  context.opaque = false;
  drawIcon(context, icon, square / 2 - ALL.left * scale, square / 2 - ALL.top * scale, size);
  return context.getImage();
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
var ICON_SIZE = 13;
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
var DAY_LIGHT = "#4664a0";
var DAY_ALPHA = 0.2;
var TWILIGHT = HOUR;
var DAY_FADE = 0.25;
var CLOUD = "#364050";
var CLOUD_MIN = 0.05;
var HIGH_CLOUDS = 0.5;
var FLOATING_MIDDLE = 0.85;
var FLOATING_HEIGHT = 0.15;
var TEMP_SLICES = 4;
var FILL = 0.6;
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
  {
    const pixel = 1 / Device.screenScale();
    const snap = (pt) => Math.round(pt / pixel) * pixel;
    const lightTop = snap(isSimple ? simpleMiddle : 0);
    const fadeRows = isSimple ? Math.round((bottom - lightTop) * DAY_FADE / pixel) : 0;
    const solidTop = lightTop + fadeRows * pixel;
    const dayAt = daylight(forecast);
    const drawRun = (left, right, share) => {
      if (!share) return;
      context.setFillColor(new Color(DAY_LIGHT, DAY_ALPHA * share));
      context.fillRect(new Rect(left, solidTop, right - left, bottom - solidTop));
      for (let row = 0; row < fadeRows; row++) {
        context.setFillColor(new Color(DAY_LIGHT, DAY_ALPHA * share * (row + 0.5) / fadeRows));
        context.fillRect(new Rect(left, lightTop + row * pixel, right - left, pixel));
      }
    };
    const shareAt = (left) => Math.round(dayAt(from + (left + pixel / 2) / width * (to - from)) * 100) / 100;
    let runLeft = 0;
    let runShare = shareAt(0);
    for (let column = 1; column * pixel < width; column++) {
      const left = column * pixel;
      const share = shareAt(left);
      if (share === runShare) continue;
      drawRun(runLeft, left, runShare);
      runLeft = left;
      runShare = share;
    }
    drawRun(runLeft, width, runShare);
  }
  context.setFillColor(new Color(NIGHT));
  context.fillRect(new Rect(0, bottom, width, height - bottom));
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
  const tempAt = rounded(hours.map((h) => h.temp));
  pairs(hours).forEach(([a, b], hour) => {
    const [colorA, colorB] = [colorTemps.get(a), colorTemps.get(b)];
    for (let i = 0; i < TEMP_SLICES; i++) {
      const [from2, to2] = [i / TEMP_SLICES, (i + 1) / TEMP_SLICES];
      const left = x(a.time) + from2 * hourWidth;
      const right = x(a.time) + to2 * hourWidth + 0.5;
      const color = new Color(mix(NIGHT, tempColor(colorA + (colorB - colorA) * (from2 + to2) / 2), FILL));
      const [topLeft, topRight] = [y(tempAt(hour + from2)), y(tempAt(hour + to2))];
      fill(color, [[left, topLeft], [right, topRight], [right, bottom], [left, bottom]]);
    }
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
    if (current) drawIcon(context, describeWeather(current.code, current.isDay).icon, x(now), simpleMiddle, SIMPLE_ICON_SIZE);
    onClouds?.(context, x(now) + SIMPLE_ICON_HEIGHT / 2, simpleMiddle);
    context.setTextAlignedCenter();
  } else {
    for (const h of hours) {
      if (Number(hourOf.format(h.time)) % ICON_EVERY) continue;
      drawIcon(context, describeWeather(h.code, h.isDay).icon, x(h.time), iconTop + ICON_SIZE * ICON_MIDDLE, ICON_SIZE);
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
function daylight({ sun, hours }) {
  const longEnough = 2 * TWILIGHT;
  const days = sun.filter(({ rise, set }) => set - rise >= longEnough);
  const stops = days.flatMap(({ rise, set }, i) => {
    const nightBefore = rise - (days[i - 1]?.set ?? 0) >= longEnough;
    const nightAfter = (days[i + 1]?.rise ?? Infinity) - set >= longEnough;
    const found = [];
    if (nightBefore) found.push([rise - TWILIGHT, 0], [rise + TWILIGHT, 1]);
    if (nightAfter) found.push([set - TWILIGHT, 1], [set + TWILIGHT, 0]);
    return found;
  });
  if (!stops.length) return () => hours[0]?.isDay ? 1 : 0;
  return (time) => {
    const after = stops.findIndex(([t]) => t >= time);
    if (after === 0) return stops[0][1];
    if (after < 0) return stops.at(-1)[1];
    const [t0, s0] = stops[after - 1];
    const [t1, s1] = stops[after];
    return s0 + (s1 - s0) * (time - t0) / (t1 - t0);
  };
}
function rounded(values) {
  const slopes = pairs(values).map(([a, b]) => b - a);
  const tangents = values.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i] ?? 0;
    const after = slopes[i] ?? before;
    if (before * after <= 0) return 0;
    return Math.sign(after) * Math.min(Math.abs(before), Math.abs(after), Math.abs(before + after) / 4) * 2;
  });
  return (at) => {
    const i = Math.min(Math.max(Math.floor(at), 0), values.length - 2);
    const t = at - i;
    const [a, b] = [values[i], values[i + 1]];
    return (2 * t ** 3 - 3 * t ** 2 + 1) * a + (t ** 3 - 2 * t ** 2 + t) * tangents[i] + (-2 * t ** 3 + 3 * t ** 2) * b + (t ** 3 - t ** 2) * tangents[i + 1];
  };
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
var SOON = 3 * HOUR;
function soonValues(hours, at, now, withGusts = false) {
  const soon = hours.filter((h) => h.time > now && h.time <= now + SOON);
  const windiest = soon.reduce((most, h) => h.wind > most.wind ? h : most, at);
  const values = [{ before: ARROWS[Math.round((windiest.windDir + 180) / 45) % 8], value: String(Math.round(windiest.wind)), unit: "m/s" }];
  if (withGusts) values.push({ value: String(Math.round(Math.max(at.gust, ...soon.map((h) => h.gust)))), unit: "m/s" });
  if (!soon.length) return values;
  const mm = soon.reduce((sum, h) => sum + h.rain + h.snow, 0);
  values.push({ value: mm ? mm.toFixed(1) : "0", unit: "mm" });
  const chances = soon.flatMap((h) => h.chance === void 0 ? [] : [h.chance]);
  if (chances.length) values.push({ value: String(Math.round(Math.max(...chances))), unit: "%" });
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
    const { emoji: icon } = describeWeather(h.code, h.isDay);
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
  const values = soonValues(forecast.hours, at, now, true);
  const feels = degrees(at.feels);
  const wet = describeWet(forecast.hours, now, forecast.timeZone);
  const space = (mediumSize()?.[0] ?? fullWidth() * 0.96) - 2 * 14 - widthOf(degrees(at.temp)) * TEMP_SIZE2 - 10 - 2 * SPACER;
  const scale = Math.min(Math.max((space - SPARE) / (widthOfValues(values) + widthOf(wet) * WET_SIZE), 0.7), 1);
  const title = space - widthOf(feels) * WEATHER_SIZE - FEELS_GAP;
  const left = pictureSize(ICON_SIZE2).width + 4 + widthOf(weather.text) * WEATHER_SIZE + 3;
  const nameSize = Math.min(Math.max((title - left) / widthOf(place.name), 10), NAME_SIZE);
  const least = pictureSize(ICON_SIZE2).width + 4 + 3 * WEATHER_SIZE;
  const header = widget.addStack();
  if (height) header.size = new Size(0, height);
  header.layoutHorizontally();
  header.centerAlignContent();
  header.setPadding(0, 14, 0, 14);
  const temp = header.addText(degrees(at.temp));
  temp.font = Font.regularSystemFont(TEMP_SIZE2);
  temp.textColor = Color.white();
  temp.lineLimit = 1;
  header.addSpacer(10);
  const rows = header.addStack();
  rows.layoutVertically();
  const titleRow = rows.addStack();
  titleRow.centerAlignContent();
  addText(titleRow, feels, Font.systemFont(WEATHER_SIZE)).minimumScaleFactor = 1;
  titleRow.addSpacer(FEELS_GAP);
  const current = titleRow.addStack();
  current.size = new Size(Math.max(Math.min(left, title - widthOf(place.name) * nameSize), least) + SPACER, 0);
  current.centerAlignContent();
  current.addImage(iconPicture(weather.icon, ICON_SIZE2)).imageSize = pictureSize(ICON_SIZE2);
  current.addSpacer(4);
  const texts = [addText(current, weather.text, Font.mediumSystemFont(WEATHER_SIZE))];
  current.addSpacer();
  titleRow.addSpacer();
  texts.push(addText(titleRow, place.name, Font.mediumSystemFont(nameSize)));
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
var TEMP_SIZE2 = 37;
var ICON_SIZE2 = 18;
var FEELS_GAP = 8;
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
  const below = widget.addStack();
  below.size = new Size(width, BOTTOM);
  below.backgroundColor = new Color(NIGHT);
  below.addSpacer();
}
var BOTTOM = 3;

// widget/layouts/large.ts
var TOP = 8;
function buildLarge(widget, view) {
  widget.setPadding(0, 0, 0, 0);
  addStatus(widget, view.status, TOP);
  addHeader(widget, view);
  const width = fullWidth();
  const screen = Device.screenSize();
  const isShort = Math.max(screen.width, screen.height) < 2 * Math.min(screen.width, screen.height);
  widget.addSpacer();
  addChart(widget, view, width, Math.floor(width * (isShort ? 1 : 1.04)) - HEADER - (TOP - 7), "floating");
}

// widget/layouts/medium.ts
var TOP2 = 7;
var TEXTS = 43;
var GAP = 2;
function buildMedium(widget, view) {
  widget.setPadding(0, 0, 0, 0);
  addStatus(widget, view.status, TOP2);
  const size = mediumSize();
  if (size) {
    addHeader(widget, view, TEXTS);
    widget.addSpacer(GAP);
    addChart(widget, view, size[0], size[1] - TOP2 - TEXTS - GAP - BOTTOM, "behind icons");
  } else {
    addHeader(widget, view);
    widget.addSpacer();
    const width = fullWidth();
    addChart(widget, view, width, Math.floor(width * 0.46) - HEADER, "behind icons");
  }
}

// widget/layouts/small.ts
var TOP3 = 6;
var TEXTS2 = 30;
var SIDE = 12;
var TEMP_SIZE3 = 34;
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
  widget.setPadding(0, 0, 0, 0);
  addStatus(widget, status, TOP3);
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
  const tempSize = tempText.length > 3 ? TEMP_LONG : TEMP_SIZE3;
  const temp = texts.addText(tempText);
  temp.font = Font.regularSystemFont(tempSize);
  temp.textColor = Color.white();
  temp.lineLimit = 1;
  const rows = texts.addStack();
  rows.layoutVertically();
  const first = rows.addStack();
  first.addSpacer();
  addText(first, place.name, Font.mediumSystemFont(NAME_SIZE2)).minimumScaleFactor = 0.6;
  rows.addSpacer(1);
  const second = rows.addStack();
  second.addSpacer();
  const space = widgetWidth - 2 * SIDE - widthOf(tempText) * tempSize - 8;
  const wet = describeWet(forecast.hours, now, forecast.timeZone);
  const fits = widthOf(wet) * WET_LEAST <= space;
  addText(second, fits ? wet : describeWet(forecast.hours, now, forecast.timeZone, true), Font.systemFont(WET_SIZE2), GRAY);
  const values = [{ value: degrees(at.feels) }, ...soonValues(forecast.hours, at, now).filter(({ unit }) => unit !== "%")];
  const onClouds = drawValues(values, widgetWidth - SIDE);
  const above = TOP3 + TEXTS2;
  if (size) {
    addChart(widget, view, size[1], size[1] - above - BOTTOM, void 0, onClouds);
  } else {
    widget.addSpacer();
    addChart(widget, view, Math.ceil(screen * 0.42), Math.floor(screen * 0.39) - above - BOTTOM - 8, void 0, onClouds);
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
var BUILD = "2026-12-19 12:13:42 ca341d3-dirty";
var SHOW_DEBUG = false;
var LIT = "#202f49";
var LIT_UNTIL = 0.6;
function createWidget(place) {
  const widget = new ListWidget();
  const gradient = new LinearGradient();
  gradient.colors = [new Color(LIT), new Color(NIGHT)];
  gradient.locations = [0, LIT_UNTIL];
  gradient.startPoint = new Point(0, 0);
  gradient.endPoint = new Point(1, 1);
  widget.backgroundGradient = gradient;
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
/*!
 * Weather icons: Meteocons by Bas Milius, https://github.com/basmilius/weather-icons
 * Changed for Počko: flat colors instead of gradients, our own rain, drizzle, sleet and snow, and a pale yellow moon.
 *
 * MIT License
 *
 * Copyright (c) 2020-2021 Bas Milius
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

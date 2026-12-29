// Appearance tokens have no knowledge of gesture handling or the host theme.
(() => {
  "use strict";
  AriaMotion.skins = {
    eclipse: {
      "Apricot": {
        day: ["#849aca", "#ffd2ae", "#ffb071", "#ea826d", "#9c5774", "#433756", "#211f39"],
        night: ["#09132e", "#223779", "#bc8cbb", "#63509a", "#353879", "#161f48", "#0e122b"],
        sun: "#fff3aa", cast: "#ffca80", moon: "#55426f", rim: "#d7adac"
      },
      "Polar": {
        day: ["#608aaf", "#aeedde", "#f8ecbd", "#78b7bc", "#40889c", "#20516b", "#16384d"],
        night: ["#071d32", "#125964", "#78dcc7", "#178681", "#165361", "#0e3949", "#092639"],
        sun: "#fff9d8", cast: "#ffe7ad", moon: "#317685", rim: "#caffec"
      }
    },
    keycap: {
      "Tangerine": { wall: "#e8e5dd", light: "#ffa263", cap: "#ff6a2e", base: "#ae350b", dark: "#672007" },
      "Pool": { wall: "#dbe5e5", light: "#7de8e4", cap: "#19a5b2", base: "#0e6677", dark: "#113849" }
    },
    orbit: {
      "Cosmos": {
        bg: "#111221", mist: "#3f385f", line: "#c2bee9",
        balls: [["#ddd6ff", "#9c87fe", "#563cc8"], ["#ffeccc", "#ffa977", "#dd5235"],
          ["#cef7ff", "#6ac8fc", "#3768d2"], ["#e5ffd6", "#a7e2ae", "#2d9488"]]
      },
      "Lagoon": {
        bg: "#06262e", mist: "#295761", line: "#a2e8dd",
        balls: [["#f0ffd8", "#6ad7b7", "#159888"], ["#fdffbd", "#f6cb61", "#d87c35"],
          ["#e3eeff", "#988ae5", "#6248b3"], ["#ffe2eb", "#f991b7", "#c93e8a"]]
      }
    },
    timeline: {
      "Cobalt": { sky: "#e7effc", fog: "#bfd5fc", ink: "#184195", mid: "#649af7", focus: "#205ced", dark: "#153cd2" },
      "Plum": { sky: "#f6ebff", fog: "#ddc9f3", ink: "#623480", mid: "#b68be6", focus: "#924fce", dark: "#652eaa" }
    },
    bloom: {
      "Rose": {
        sky: "#fff1e6", fog: "#f8c9cf", grid: "#ba735f", stem: ["#245646", "#44a266", "#a3cd6f"],
        petal: ["#ac335b", "#e45174", "#ff8799", "#ffbdbe", "#fff8ed"], pollen: ["#e88515", "#ffcd36", "#fff29c"]
      },
      "Iris": {
        sky: "#eef3ff", fog: "#cec2f1", grid: "#8871bb", stem: ["#22646c", "#4bb695", "#9aded1"],
        petal: ["#513bab", "#8162e8", "#b28afa", "#dfc6ff", "#fff8ff"], pollen: ["#fa7f1c", "#ffca3e", "#fff5a1"]
      }
    },
    pocket: {
      "Forest": { top: "#aac4a6", low: "#2e645c", deep: "#173f3a", paper: "#fcf9eb", ink: "#24443c", tint: "#e0e9c5", accent: "#47775b" },
      "Clay": { top: "#e6af83", low: "#a75c42", deep: "#5b2b35", paper: "#fff3de", ink: "#593432", tint: "#f1d4b7", accent: "#bc583a" }
    }
  };
})();

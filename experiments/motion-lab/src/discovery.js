// Pure queries against the local catalog. No storage, analytics or ranking.
(() => {
  "use strict";
  const { studies, tags, sources } = AriaMotion.research;
  const axes = {
    visual: "Visual · craft & creativity", motion: "Motion · rhythm",
    interaction: "Interaction · experience", performance: "Performance · stability"
  };
  const short = { visual: "Visual", motion: "Motion", interaction: "Interaction", performance: "Performance" };
  const facets = { style: "Visual style", interaction: "Trigger & input", motion: "Motion technique",
    use: "Use case", technology: "Rendering" };
  const relationships = { original: "Project original", independent: "Independent reimplementation",
    licensed: "Licensed reuse", unverified: "Unverified" };
  const intents = { functional: "Functional", playful: "Playful", decorative: "Decorative" };
  const roles = { inspiration: "Inspiration", technical: "Technique", comparison: "Comparison", context: "Design context" };
  const score = (row, axis) => axis === "performance" ? row.performance.value : row.review[axis].value;
  const normalize = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const tagTerms = row => Object.entries(row.tags).flatMap(([key, values]) =>
    values.flatMap(v => [v, tags[key][v], key + ":" + v]));
  function matchesWord(row, terms, word) {
    const [facet, tag] = word.split(":");
    if (Object.hasOwn(facets, facet) && tag && Object.hasOwn(tags[facet], tag)) {
      return row.tags[facet].includes(tag);
    }
    return terms.includes(word);
  }
  // Classify destinations locally. A pinned file might be a license, an example
  // or a supporting dependency. Its presence says nothing about reuse rights.
  function themeLinks(row) {
    const hosts = new Set(), projects = new Set(), addresses = new Set();
    let pinned = false, github = false;
    for (const href of [row.preview, row.source, row.license.terms, ...row.evidence.map(e => e.url)]) {
      if (!href) continue;
      const { hostname, pathname } = new URL(href);
      hosts.add(hostname);
      addresses.add(normalize(href.replace(/\/$/, "")));
      if (hostname === "gist.github.com") github = true;
      if (hostname !== "github.com") continue;
      github = true;
      const [owner, project, route, sha, file] = pathname.slice(1).split("/");
      if (!owner || !project) continue;
      projects.add(normalize(owner + "/" + project));
      if (route === "blob" && /^[0-9a-f]{40}$/.test(sha) && file) pinned = true;
    }
    const type = pinned ? "pinned" : projects.size ? "project" : github ? "other" : "none";
    return { type, hosts: [...hosts], projects: [...projects], addresses };
  }
  function matchesTheme(row, terms, links, word) {
    if (/^#\d+$/.test(word)) return row.related.some(id => studies[id].no === Number(word.slice(1)));
    if (word.startsWith("site:")) {
      const host = word.slice(5);
      return links.hosts.some(name => name === host || name.endsWith("." + host));
    }
    if (word.startsWith("repo:")) {
      const key = word.slice(5).replace(/\/$/, "");
      return links.projects.some(name => name === key || name.split("/")[0] === key);
    }
    if (word.startsWith("https://")) return links.addresses.has(word.replace(/\/$/, ""));
    return matchesWord(row, terms, word);
  }
  function words(id) {
    const row = studies[id];
    const credits = Object.values(row.references).flat().flatMap(key => {
      const source = sources.references[key];
      return [source.title, source.creator, source.codeCredit, source.license, source.codeLicense];
    });
    return normalize([...tagTerms(row), ...credits, row.intent, "origin:" + row.relationship].join(" "));
  }
  function accepts(row, request) {
    if (request.intent && request.intent !== row.intent) return false;
    if (request.origin && request.origin !== row.relationship) return false;
    for (const [key, selected] of Object.entries(request.tags ?? {})) {
      if (selected.length && !selected.some(tag => row.tags[key].includes(tag))) return false;
    }
    for (const [axis, threshold] of Object.entries(request.minimum ?? {})) {
      if (threshold === "") continue;
      const value = score(row, axis);
      if (threshold === "unknown" ? value !== null : value === null || value < Number(threshold)) return false;
    }
    return true;
  }
  function compare(a, b, key, reverse) {
    const direction = reverse ? -1 : 1;
    if (key === "number") return direction * (a.no - b.no);
    if (key === "name") return direction * a.name.localeCompare(b.name, "en") || a.no - b.no;
    const x = score(a, key), y = score(b, key);
    if (x === y) return a.no - b.no;
    if (x === null || y === null) return x === null ? 1 : -1;
    return direction * (y - x);
  }
  AriaMotion.discovery = { axes, short, facets, relationships, intents, roles, score, normalize, words,
    tagTerms, matchesWord, themeLinks, matchesTheme, accepts, compare };
})();

// What the link list shows, apart from the page itself, so it can be tested.

const DAY = 24 * 60 * 60 * 1000;

/** The entries of all categories in one list, with what GitHub knows about the repositories. */
export function merge(categories, stats) {
  return categories.flatMap((category) => category.entries.map((entry) => {
    const facts = entry.repo ? stats[entry.repo] ?? {} : {};
    return {
      key: entry.repo ?? entry.url,
      category: category.id,
      title: entry.title ?? entry.repo.split("/")[1],
      owner: entry.repo ? entry.repo.split("/")[0] : new URL(entry.url).hostname.replace(/^www\./, ""),
      url: entry.url ?? `https://github.com/${entry.repo}`,
      text: entry.note || facts.description || "",
      stars: facts.stars ?? null,
      pushed: facts.pushed ?? null,
      language: facts.language ?? "",
      archived: facts.archived ?? false,
      // Written by strangers: only let web addresses through.
      homepage: /^https?:\/\//i.test(facts.homepage ?? "") ? facts.homepage : "",
    };
  }));
}

/** The entries that contain every word of the search, in the category, if one is chosen. */
export function filter(entries, { search = "", category = "" }) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const text = [entry.title, entry.owner, entry.text, entry.language].join(" ").toLowerCase();
    return (!category || entry.category === category) && words.every((word) => text.includes(word));
  });
}

/** The groups of recommendations, each pick with its entry from the list. */
export function pick(groups, entries) {
  const byKey = new Map(entries.map((entry) => [entry.key, entry]));
  return groups.map((group) => ({
    ...group,
    picks: group.picks.filter(({ link }) => byKey.has(link)).map(({ link, why, app }) => {
      const entry = byKey.get(link);
      // Who just wants to use an app should not land in its source code. Browsers allow Bluetooth and USB only
      // over https, but some projects give their address with http.
      const website = app && entry.homepage.replace(/^http:/i, "https:");
      return { ...entry, why, url: website || entry.url };
    }),
  }));
}

/** How many entries of a category to show at first. Hiding a single one is not worth a button. */
export function preview(count, limit = 5) {
  return count <= limit + 1 ? count : limit;
}

/** Sorted by "stars", "pushed" or "title". Links without numbers come last. */
export function sort(entries, by) {
  const byTitle = (a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" });
  const order = {
    stars: (a, b) => (b.stars ?? -1) - (a.stars ?? -1) || byTitle(a, b),
    pushed: (a, b) => (b.pushed ?? "").localeCompare(a.pushed ?? "") || byTitle(a, b),
    title: byTitle,
  }[by];
  return [...entries].sort(order);
}

/** How long ago a day like 2026-12-30 was, and whether the project is active, quiet or dormant. */
export function age(pushed, now = new Date()) {
  const days = Math.max(0, Math.floor((now - new Date(pushed)) / DAY));
  const ago = (count, unit) => `${count} ${unit}${count === 1 ? "" : "s"} ago`;
  const text = days === 0 ? "today"
    : days < 31 ? ago(days, "day")
    : days < 365 ? ago(Math.floor(days / 30.5), "month")
    : ago(Math.floor(days / 365), "year");
  return { text, state: days <= 90 ? "active" : days <= 365 ? "quiet" : "dormant" };
}

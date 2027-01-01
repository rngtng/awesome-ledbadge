import { age, filter, merge, pick, preview, sort } from "./list.js";
import { startSign } from "./sign.js";

const $ = (id) => document.getElementById(id);

/** Texts come from strangers' repositories, so they are only ever set as text. */
function element(tag, { text, ...properties } = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  if (text !== undefined) node.textContent = text;
  node.append(...children);
  return node;
}

function facts(entry) {
  const node = element("div", { className: "facts" });
  if (entry.stars !== null) node.append(element("span", { text: `★ ${entry.stars.toLocaleString("en")}`, title: "Stars on GitHub" }));
  if (entry.pushed) {
    const { text, state } = age(entry.pushed);
    node.append(element("span", { className: `pushed ${state}`, text, title: `Last push ${entry.pushed}` }));
  }
  if (entry.language) node.append(element("span", { text: entry.language }));
  if (entry.archived) node.append(element("span", { text: "Archived" }));
  if (entry.homepage) node.append(element("a", { href: entry.homepage, rel: "noopener", text: "Website" }));
  return node;
}

const link = (entry) => element("a", { href: entry.url, rel: "noopener", text: entry.title });

const row = (entry) => element("li", { className: "row" },
  element("div", { className: "name" }, element("h3", {}, link(entry)), element("span", { className: "owner", text: entry.owner })),
  element("p", { className: entry.text ? "text" : "text none", text: entry.text || "No description yet", title: entry.text }),
  facts(entry));

const tile = ({ title, hint, warning, picks }) => element("article", { className: "tile" },
  element("h3", { text: title }),
  element("p", { className: "hint", text: hint }),
  ...(warning ? [element("p", { className: "warning", text: warning })] : []),
  element("ol", {}, ...picks.map((entry) => element("li", {},
    element("strong", {}, link(entry)),
    element("span", { className: "owner", text: ` ${entry.owner}` }),
    element("p", { text: entry.why })))));

const opened = new Set();

function show(categories, entries) {
  const search = $("search").value.trim(), category = $("category").value;
  const shown = sort(filter(entries, { search, category }), $("sort").value);
  // Whoever searches or picks a category wants the list, all of it
  const browsing = !search && !category;
  $("start").hidden = !browsing;
  $("count").textContent = shown.length ? `${shown.length} of ${entries.length} links` : "Nothing found. Try fewer words or all categories.";
  $("list").replaceChildren(...categories.flatMap(({ id, title, hint }) => {
    const own = shown.filter((entry) => entry.category === id);
    if (!own.length) return [];
    const first = browsing && !opened.has(id) ? preview(own.length, matchMedia("(max-width: 860px)").matches ? 3 : 5) : own.length;
    const list = element("ul", { className: "rows" }, ...own.slice(0, first).map(row));
    const section = element("section", { id },
      element("h2", { text: `${title} ` }, element("span", { text: own.length })),
      ...(hint ? [element("p", { text: hint })] : []), list);
    if (first < own.length) {
      const more = element("button", { type: "button", className: "more", text: `Show all ${own.length}` });
      more.setAttribute("aria-label", `Show all ${own.length} in ${title}`);
      more.addEventListener("click", () => {
        opened.add(id);
        list.append(...own.slice(first).map(row));
        list.children[first].querySelector("a").focus();
        more.remove();
      });
      section.append(more);
    }
    return [section];
  }));
}

async function read(name) {
  const response = await fetch(name, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response.json();
}

startSign($("sign"), "AWESOME LED BADGE");
try {
  const [categories, stats, groups] = await Promise.all(["links.json", "stats.json", "picks.json"].map(read));
  const entries = merge(categories, stats.repos);
  $("tiles").append(...pick(groups, entries).map(tile));
  $("category").append(...categories.map(({ id, title }) => element("option", { value: id, text: title })));
  $("updated").textContent = `Stars and dates from GitHub, ${stats.updated}.`;
  for (const id of ["search", "category", "sort"]) $(id).addEventListener("input", () => show(categories, entries));
  show(categories, entries);
} catch (error) {
  $("count").textContent = `The list could not be loaded. Reload the page to try again. (${error.message})`;
}

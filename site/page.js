import { age, filter, merge, sort } from "./list.js";
import { startSign } from "./sign.js";

const $ = (id) => document.getElementById(id);

/** Texts come from strangers' repositories, so they are only ever set as text. */
function element(tag, { text, ...properties } = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  if (text !== undefined) node.textContent = text;
  node.append(...children);
  return node;
}

function card(entry) {
  const facts = element("div", { className: "facts" });
  if (entry.stars !== null) facts.append(element("span", { text: `★ ${entry.stars.toLocaleString("en")}`, title: "Stars on GitHub" }));
  if (entry.pushed) {
    const { text, state } = age(entry.pushed);
    facts.append(element("span", { className: `pushed ${state}`, text, title: `Last push ${entry.pushed}` }));
  }
  if (entry.language) facts.append(element("span", { text: entry.language }));
  if (entry.archived) facts.append(element("span", { text: "Archived" }));
  if (entry.homepage) facts.append(element("a", { href: entry.homepage, rel: "noopener", text: "Website" }));
  return element("article", { className: "card" },
    element("h3", {}, element("a", { href: entry.url, rel: "noopener", text: entry.title })),
    element("div", { className: "owner", text: entry.owner }),
    element("p", { className: entry.text ? "text" : "text none", text: entry.text || "No description yet", title: entry.text }),
    facts);
}

function show(categories, entries) {
  const shown = sort(filter(entries, { search: $("search").value, category: $("category").value }), $("sort").value);
  $("count").textContent = shown.length ? `${shown.length} of ${entries.length} links` : "Nothing found. Try fewer words or all categories.";
  $("list").replaceChildren(...categories.flatMap(({ id, title, hint }) => {
    const own = shown.filter((entry) => entry.category === id);
    if (!own.length) return [];
    const heading = element("h2", { text: `${title} ` }, element("span", { text: own.length }));
    return [element("section", { id }, heading, ...(hint ? [element("p", { text: hint })] : []),
      element("div", { className: "grid" }, ...own.map(card)))];
  }));
}

async function read(name) {
  const response = await fetch(name, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response.json();
}

startSign($("sign"), "AWESOME LED BADGE");
try {
  const [categories, stats] = await Promise.all([read("links.json"), read("stats.json")]);
  const entries = merge(categories, stats.repos);
  $("category").append(...categories.map(({ id, title }) => element("option", { value: id, text: title })));
  $("updated").textContent = `Stars and dates from GitHub, ${stats.updated}.`;
  for (const id of ["search", "category", "sort"]) $(id).addEventListener("input", () => show(categories, entries));
  show(categories, entries);
} catch (error) {
  $("count").textContent = `The list could not be loaded. Reload the page to try again. (${error.message})`;
}

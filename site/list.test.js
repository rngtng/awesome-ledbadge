import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { age, filter, merge, sort } from "./list.js";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url)));
const facts = { stars: 3, pushed: "2026-12-30", description: "Theirs", language: "Rust", homepage: "", archived: false };
const merged = (entry, more = {}) =>
  merge([{ id: "web", entries: [entry] }], { "a/b": { ...facts, ...more } })[0];

test("a repository gets its facts, and a note goes before its own description", () => {
  const entry = merged({ repo: "a/b" });
  assert.deepEqual([entry.title, entry.owner, entry.url, entry.text, entry.stars],
    ["b", "a", "https://github.com/a/b", "Theirs", 3]);
  assert.equal(merged({ repo: "a/b", note: "Ours" }).text, "Ours");
});

test("a repository without facts and a plain link are still shown", () => {
  assert.equal(merged({ repo: "x/y" }).stars, null);
  assert.equal(merged({ title: "T", url: "https://www.example.com/x", note: "N" }).owner, "example.com");
});

test("only web addresses become homepage links", () => {
  assert.equal(merged({ repo: "a/b" }, { homepage: "javascript:alert(1)" }).homepage, "");
  assert.equal(merged({ repo: "a/b" }, { homepage: "https://a.example" }).homepage, "https://a.example");
});

test("search needs every word, and keeps to the category", () => {
  const entries = [merged({ repo: "a/b" })];
  assert.equal(filter(entries, { search: "RUST theirs" }).length, 1);
  assert.equal(filter(entries, { search: "rust python" }).length, 0);
  assert.equal(filter(entries, { category: "art" }).length, 0);
});

test("links without numbers are sorted last", () => {
  const entries = [{ title: "link", stars: null, pushed: null }, { title: "old", stars: 9, pushed: "2012-01-01" },
    { title: "new", stars: 0, pushed: "2026-01-01" }];
  const titles = (by) => sort(entries, by).map((entry) => entry.title);
  assert.deepEqual(titles("stars"), ["old", "new", "link"]);
  assert.deepEqual(titles("pushed"), ["new", "old", "link"]);
  assert.deepEqual(titles("title"), ["link", "new", "old"]);
});

test("age is told in days, months and years", () => {
  const now = new Date("2027-01-01T12:00:00Z");
  assert.deepEqual(age("2027-01-01", now), { text: "today", state: "active" });
  assert.deepEqual(age("2026-12-31", now), { text: "1 day ago", state: "active" });
  assert.deepEqual(age("2026-07-01", now), { text: "6 months ago", state: "quiet" });
  assert.deepEqual(age("2024-12-01", now), { text: "2 years ago", state: "dormant" });
  // A push after the page's clock, in another time zone
  assert.equal(age("2027-01-02", now).text, "today");
});

test("every repository is listed once and has facts", () => {
  const repos = read("links.json").flatMap((category) => category.entries).map((entry) => entry.repo).filter(Boolean);
  const names = repos.map((name) => name.toLowerCase());
  assert.equal(new Set(names).size, names.length);
  const { repos: stats } = read("stats.json");
  assert.deepEqual(repos.filter((name) => !stats[name]), []);
});

test("every other link has a title, an https address and a note", () => {
  for (const entry of read("links.json").flatMap((category) => category.entries).filter((entry) => !entry.repo)) {
    assert.ok(entry.title && entry.note && entry.url.startsWith("https://"), JSON.stringify(entry));
  }
});

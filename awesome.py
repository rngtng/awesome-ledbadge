"""Fetches stars, last push and description of every repository in the link list, for the site."""

import json
import pathlib
import subprocess
import sys
from datetime import datetime, timezone

FOLDER = pathlib.Path(__file__).parent / "site"
LINKS = FOLDER / "links.json"
STATS = FOLDER / "stats.json"
# GitHub allows 30 searches a minute, so ask for several repositories at once.
BATCH = 10


def repos(links):
    return [entry["repo"] for category in links for entry in category["entries"] if "repo" in entry]


def search(batch):
    """The repositories of the batch that GitHub finds. It leaves out the ones that are gone."""
    query = " ".join(["fork:true", *(f"repo:{name}" for name in batch)])
    command = ["gh", "api", "-X", "GET", "search/repositories", "-f", f"q={query}", "-f", "per_page=100"]
    return json.loads(subprocess.run(command, check=True, capture_output=True, text=True).stdout)["items"]


def facts(item):
    return {
        "stars": item["stargazers_count"],
        "pushed": item["pushed_at"][:10],
        "description": item["description"] or "",
        "language": item["language"] or "",
        # Forks usually still carry the homepage of the original.
        "homepage": "" if item["fork"] else item["homepage"] or "",
        "archived": item["archived"],
    }


def update(names, old, search=search):
    """New facts per repository, and the names GitHub did not find, which keep their old facts."""
    found = {}
    for start in range(0, len(names), BATCH):
        for item in search(names[start:start + BATCH]):
            found[item["full_name"].lower()] = facts(item)
    missing = [name for name in names if name.lower() not in found]
    stats = {name: found.get(name.lower(), old.get(name)) for name in names}
    return {name: entry for name, entry in stats.items() if entry}, missing


def main():
    names = repos(json.loads(LINKS.read_text()))
    old = json.loads(STATS.read_text())["repos"] if STATS.exists() else {}
    stats, missing = update(names, old)
    for name in missing:
        print(f"not found, renamed or deleted? {name}", file=sys.stderr)
    data = {"updated": datetime.now(timezone.utc).date().isoformat(), "repos": stats}
    STATS.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
    print(f"{len(names) - len(missing)} of {len(names)} repositories updated")


if __name__ == "__main__":
    main()

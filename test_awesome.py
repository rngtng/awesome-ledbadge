import awesome


def item(name, **changes):
    return {"full_name": name, "stargazers_count": 5, "pushed_at": "2026-12-30T10:00:00Z", "description": None,
            "language": None, "homepage": None, "archived": False, "fork": False, **changes}


def test_repos_leaves_out_plain_links():
    assert awesome.repos([{"entries": [{"repo": "a/b"}, {"title": "T", "url": "https://example.com"}]}]) == ["a/b"]


def test_facts_has_no_empty_values_and_only_the_day():
    assert awesome.facts(item("a/b")) == {
        "stars": 5, "pushed": "2026-12-30", "description": "", "language": "", "homepage": "", "archived": False}


def test_fork_does_not_show_the_homepage_of_the_original():
    assert awesome.facts(item("a/b", fork=True, homepage="https://example.com"))["homepage"] == ""


def test_update_asks_in_batches_and_keeps_old_facts_of_missing_repositories():
    names = [f"a/{number}" for number in range(awesome.BATCH + 2)]
    asked = []

    def search(batch):
        asked.append(len(batch))
        # GitHub answers with its own spelling of the name
        return [item(name.upper()) for name in batch if name not in ("a/0", "a/1")]

    stats, missing = awesome.update(names, {"a/0": {"stars": 1}}, search)
    assert asked == [awesome.BATCH, 2]
    assert missing == ["a/0", "a/1"]
    assert stats["a/0"] == {"stars": 1}
    assert "a/1" not in stats
    assert stats["a/2"]["stars"] == 5

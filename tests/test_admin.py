"""The admin's page (web/js/admin.js) and the
readers' profiles (profileSend() in account.js)."""

import json
import re
from pathlib import Path

from conftest import node, web_js

ROOT = Path(__file__).resolve().parent.parent
RULES = ROOT / "firebase" / "firestore.rules"


def test_admin_is_the_same_in_the_rules():
    js = web_js()
    m = re.search(r'^const ADMIN = "([^"]*)";', js, re.M)
    assert m
    rules = RULES.read_text("utf-8")
    got = re.findall(
        r"request\.auth\.uid\s*== '([^']*)'", rules
    )
    assert got == [m.group(1)]


def test_profiles_only_for_the_admin():
    rules = RULES.read_text("utf-8")
    part = rules.split("match /profiles/{uid}")[1]
    part = part.split("}")[0]
    assert "allow list: if admin();" in part
    assert "allow get: if own(uid) || admin();" in part


def test_profile_and_joined():
    js = web_js()

    def fn(name):
        m = re.search(
            r"^function " + name + r"\(.*?^}\n",
            js,
            re.M | re.S,
        )
        assert m, name
        return m.group(0)

    src = (
        "const AD_DAY = 86400000;\n"
        + fn("adminProfile")
        + fn("adminJoined")
        + r"""
const p = adminProfile({ name: "a/b/profiles/u1",
  fields: { name: { stringValue: "Ann" },
    email: { stringValue: "a@x" },
    first: { integerValue: "86400000" },
    last: { integerValue: "172800000" },
    days: { integerValue: "2" } } });
const now = 3 * 86400000;
const j = adminJoined([p, { first: 0 },
  { first: now }], 3, now);
console.log(JSON.stringify({ p, j }));
"""
    )
    got = json.loads(node(src))
    assert got["p"] == {
        "uid": "u1",
        "name": "Ann",
        "email": "a@x",
        "lang": "",
        "first": 86400000,
        "last": 172800000,
        "days": 2,
    }
    assert got["j"] == [
        ["1970-01-02", 1],
        ["1970-01-03", 0],
        ["1970-01-04", 1],
    ]

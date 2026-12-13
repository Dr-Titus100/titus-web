# Builds src/data/scraper/outlets.json from a titus-scraper checkout (v2.6.0 or newer):
#   python3 -I scripts/scraper-outlets.py PATH/TO/titus-scraper src/data/scraper/outlets.json
# Each built-in outlet gets its status from references/policy/outlets.csv, and the permission
# table comes from references/policy/permissions.csv.
import csv, collections, json, sys

S = sys.argv[1] + "/skills/titus-scraper/references/policy/"
reg = {r["domain"]: r for r in csv.DictReader(open(S + "outlets.csv", encoding="utf-8"))}
outs, c = [], collections.Counter()
for r in sorted((r for r in reg.values() if r["builtin_order"]), key=lambda r: int(r["builtin_order"])):
    v = r["verdict"]
    if v == "blocked": st = "blocked"
    elif v == "headlines": st = "headlines"
    elif v == "unreviewed": st = "unreviewed"
    elif r["robots_ai"]: st = "ai-no"
    elif r["ai_use"] == "unknown": st = "unknown-claude" if r["robots_claude"] else "unknown"
    elif r["robots_claude"]: st = "claude"
    else: st = "read"
    c[st] += 1
    outs.append({"domain": r["domain"], "name": r["outlet"], "country": r["country"], "status": st})
print(dict(c), file=sys.stderr)
rules = [{"domain": r["domain"], "level": r["verdict"], "why": r["reason"] or r["clause"], "date": r["date_read"]}
         for r in reg.values() if r["verdict"] in ("blocked", "api")]
for r in rules: r["why"] = r["why"].replace(". Use the Threads API instead", "")
perms = list(csv.DictReader(open(S + "permissions.csv", encoding="utf-8")))
json.dump({"outlets": outs, "rules": rules, "permissions": perms}, open(sys.argv[2], "w", encoding="utf-8"), indent=1, ensure_ascii=False)

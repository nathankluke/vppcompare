#!/usr/bin/env python3
"""Builds src/data/zipUtilities.json: which electric utilities serve each zip code.

Source: "U.S. Electric Utility Companies and Rates: Look-up by Zip Code (2025)",
US Department of Energy, https://data.openei.org/files/10259/
Download iou_zipcodes_2025.csv and non_iou_zipcodes_2025.csv into one folder, then:

    python3 scripts/build-zip-utilities.py path/to/that/folder

Output: { zips: { "921": { "16609": "01 02 03" } }, fallback: { "921": "16609" } }
Keys are 3-digit zip prefixes, then a list of utility ids (EIA numbers), then
the last two digits of every zip served by exactly those utilities.
fallback lists the likely utilities for zips missing from the source.
"""
import collections
import csv
import json
import pathlib
import sys

PGE, SF_CITY = 14328, 16612
# Not a real utility: homes here can pick their electricity company (Texas)
TEXAS_CHOICE = 1
ENTERGY_TEXAS, LUBBOCK = 55937, 11292

folder = pathlib.Path(sys.argv[1])
served = collections.defaultdict(dict)  # zip -> {utility id: ownership}
texas = set()
for name in ("iou", "non_iou"):
    with open(folder / f"{name}_zipcodes_2025.csv", encoding="utf-8-sig") as file:
        for row in csv.DictReader(file):
            zip_code = row["zip"].zfill(5)
            served[zip_code][int(row["eiaid"])] = row["ownership"]
            if row["state"] == "TX":
                texas.add(zip_code)

for zip_code, utilities in served.items():
    # The source lists only the city for San Francisco, but PG&E serves homes there
    if SF_CITY in utilities:
        utilities[PGE] = "Investor Owned"
    if zip_code in texas:
        kinds = set(utilities.values())
        # City and investor-owned utilities here serve their area alone. Co-ops
        # share zips with choice areas, and so does Entergy around Houston.
        shares_houston = ENTERGY_TEXAS in utilities and "770" <= zip_code[:3] <= "775"
        if (
            "Retail Power Marketer" in kinds
            or LUBBOCK in utilities
            or shares_houston
            or not kinds & {"Investor Owned", "Municipal"}
        ):
            utilities[TEXAS_CHOICE] = "choice"

def key(ids):
    return ",".join(str(i) for i in sorted(ids))

zips = collections.defaultdict(lambda: collections.defaultdict(list))
likely = collections.defaultdict(set)
for zip_code, utilities in sorted(served.items()):
    prefix = zip_code[:3]
    zips[prefix][key(u for u, kind in utilities.items() if kind != "Retail Power Marketer")].append(zip_code[3:])
    if zip_code not in texas:
        likely[prefix] |= {u for u, kind in utilities.items() if kind in ("Investor Owned", "State")}

out = {
    "zips": {p: {k: " ".join(v) for k, v in groups.items()} for p, groups in sorted(zips.items())},
    "fallback": {p: key(ids) for p, ids in sorted(likely.items()) if ids},
}
target = pathlib.Path(__file__).parent.parent / "src/data/zipUtilities.json"
target.write_text(json.dumps(out, separators=(",", ":")) + "\n")
print(f"{len(served)} zips, {target.stat().st_size // 1024} KB")

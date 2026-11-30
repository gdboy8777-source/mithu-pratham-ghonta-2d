#!/usr/bin/env python3
"""Bilingual, one-subject-at-a-time reference search on Wikimedia Commons.

For each visual subject: search in Bengali first, then separately in English.
Download small thumbnails for inspection into a cache folder that is NOT
committed, build one contact sheet per subject for review, and write a source
log (title, URL, author, licence) to research/commons_sources.json.
Third-party photos are never committed; only URLs and observations are.
"""
import json, sys, time, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageDraw

UA = "MithuFilmResearch/1.0 (https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d)"
API = "https://commons.wikimedia.org/w/api.php"

SUBJECTS = [
    ("classroom", "বাংলাদেশ শ্রেণিকক্ষ", "classroom school Bangladesh"),
    ("school_building", "উচ্চ বিদ্যালয় ভবন", "high school building Bangladesh"),
    ("school_gate", "বিদ্যালয়ের প্রধান ফটক", "school gate Bangladesh"),
    ("school_bench", "স্কুলের বেঞ্চ", "school bench desk Bangladesh classroom"),
    ("tea_stall", "চায়ের দোকান", "tea stall Bangladesh"),
    ("kettle", "চায়ের কেটলি", "tea kettle aluminium Bangladesh"),
    ("biscuit_jar", "বিস্কুটের বয়াম", "biscuit jars tea stall Bangladesh"),
    ("tea_stove", "চুলা চায়ের দোকান", "tea stall stove Bangladesh"),
    ("schoolboy", "স্কুল ছাত্র বাংলাদেশ", "Bangladeshi schoolboys uniform"),
    ("sari_woman", "শাড়ি পরা নারী", "Bangladeshi woman cotton sari"),
    ("teacher", "শিক্ষক শ্রেণিকক্ষ", "teacher classroom Bangladesh"),
    ("elder_man", "লুঙ্গি পরা মানুষ", "Bangladeshi man lungi shopkeeper"),
    ("local_bus", "লোকাল বাস", "local bus Bangladesh"),
    ("rickshaw", "রিকশা", "cycle rickshaw Bangladesh"),
    ("bus_stand", "বাসস্ট্যান্ড", "bus stand Bangladesh"),
    ("grocery", "মুদি দোকান", "grocery shop Bangladesh"),
    ("tin_house", "টিনের ঘর", "tin shed house Bangladesh"),
    ("rain_street", "বর্ষা বৃষ্টি", "monsoon rain Bangladesh street"),
]


def get(params):
    params = {**params, "format": "json"}
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def search(q, limit=12):
    d = get({"action": "query", "generator": "search", "gsrsearch": f"{q} filetype:bitmap",
             "gsrnamespace": 6, "gsrlimit": limit, "prop": "imageinfo",
             "iiprop": "url|extmetadata", "iiurlwidth": 360})
    pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    out = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        md = ii.get("extmetadata", {})
        strip = lambda k: (md.get(k, {}).get("value") or "")
        import re
        clean = lambda s: re.sub(r"<[^>]+>", "", s).strip()[:200]
        out.append({"title": p["title"], "page": ii.get("descriptionurl"), "thumb": ii.get("thumburl"),
                    "artist": clean(strip("Artist")), "license": clean(strip("LicenseShortName")),
                    "description": clean(strip("ImageDescription"))})
    return out


def fetch(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        dest.write_bytes(r.read())


def sheet(items, dest, title):
    W, cols, tw, th = 1800, 6, 290, 220
    rows = max(1, (len(items) + cols - 1) // cols)
    img = Image.new("RGB", (W, 40 + rows * (th + 26)), "white")
    d = ImageDraw.Draw(img)
    d.text((10, 10), title, fill="black")
    for i, (path, label) in enumerate(items):
        x = 10 + (i % cols) * (tw + 8)
        y = 40 + (i // cols) * (th + 26)
        try:
            im = Image.open(path).convert("RGB")
            im.thumbnail((tw, th))
            img.paste(im, (x, y))
        except Exception:
            d.rectangle([x, y, x + tw, y + th], outline="red")
        d.text((x, y + th + 4), label[:44], fill="black")
    img.save(dest, quality=85)


def main():
    cache = Path(sys.argv[1])
    log_path = Path(sys.argv[2])
    log = {}
    for key, bn, en in SUBJECTS:
        sub = cache / key
        sub.mkdir(parents=True, exist_ok=True)
        entry = {"bn_query": bn, "en_query": en, "bn_results": [], "en_results": []}
        items = []
        seen = set()
        for lang, q in (("bn", bn), ("en", en)):
            try:
                res = search(q)
            except Exception as e:
                print("search fail", key, lang, e)
                res = []
            for j, r in enumerate(res):
                if r["title"] in seen or not r["thumb"]:
                    continue
                seen.add(r["title"])
                r["ref_id"] = f"{key}-{lang}{j+1:02d}"
                ext = ".png" if r["thumb"].lower().endswith(".png") else ".jpg"
                p = sub / (r["ref_id"] + ext)
                try:
                    fetch(r["thumb"], p)
                    items.append((p, r["ref_id"]))
                except Exception as e:
                    print("thumb fail", r["thumb"], e)
                entry[f"{lang}_results"].append(r)
                time.sleep(0.15)
        sheet(items, cache / f"sheet_{key}.jpg", f"{key}: BN '{bn}' then EN '{en}'")
        print(key, len(entry["bn_results"]), len(entry["en_results"]))
        log[key] = entry
    log_path.write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()

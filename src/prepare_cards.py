"""把 81 张去水印 PNG 牌面压成 WebP，按 cardId 命名，供 PWA 直接按 id 取图。
运行一次即可；产出 cards/*.webp + cards/manifest.json。
"""
import json
import os
from PIL import Image

SRC = r"D:\workspace\divination-design\ai-tarot-samples"
OUT = r"D:\workspace\divination-app\cards"
os.makedirs(OUT, exist_ok=True)

# 大阿卡那：文件序号 → major 编号（01 愚者是特例，04..24 依次对应 major.01..21）
MAJOR_FILES = [
    "01-fool-v2-clean.png",
] + [
    f"{n:02d}-{name}-clean.png"
    for n, name in zip(
        range(4, 25),
        [
            "magician", "high-priestess", "empress", "emperor", "hierophant",
            "lovers", "chariot", "strength", "hermit", "wheel-of-fortune",
            "justice", "hanged-man", "death", "temperance", "devil", "tower",
            "star", "moon", "sun", "judgement", "world",
        ],
    )
]
assert len(MAJOR_FILES) == 22, len(MAJOR_FILES)

SUITS = ["wands", "cups", "swords", "pentacles"]
COURTS = [
    ("page", "page"), ("knight", "knight"),
    ("queen", "queen"), ("king", "king"),
]


def minor_id_to_file(card_id):
    suit, num = card_id.split(".")
    if num == "01":
        stem = "ace"
    elif num.isdigit():
        stem = num
    else:
        stem = num
    return f"minor-{suit}-{stem}-clean.png"


mapping = {"back": "00-back-clean.png"}
for i, fn in enumerate(MAJOR_FILES):
    mapping[f"major.{i:02d}"] = fn
for suit in SUITS:
    for n in range(1, 11):
        cid = f"{suit}.{n:02d}"
        mapping[cid] = minor_id_to_file(cid)
    for court, _ in COURTS:
        cid = f"{suit}.{court}"
        mapping[cid] = minor_id_to_file(cid)

assert len(mapping) == 79, f"expected 79 (78 cards + back), got {len(mapping)}"

missing = [cid for cid, fn in mapping.items() if not os.path.isfile(os.path.join(SRC, fn))]
if missing:
    raise SystemExit("MISSING SOURCE: " + ", ".join(f"{cid}->{mapping[cid]}" for cid in missing))

manifest = {}
total_in = total_out = 0
for cid, fn in mapping.items():
    src = os.path.join(SRC, fn)
    dst = os.path.join(OUT, f"{cid}.webp")
    with Image.open(src) as im:
        im = im.convert("RGB")
        im.save(dst, "WEBP", quality=80, method=6)
    total_in += os.path.getsize(src)
    total_out += os.path.getsize(dst)
    manifest[cid] = {
        "file": f"cards/{cid}.webp",
        "source": fn,
        "bytes": os.path.getsize(dst),
    }

with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as f:
    json.dump({"version": "xingyu-faces-v1", "count": len(manifest), "cards": manifest}, f, ensure_ascii=False, indent=1)

print(f"PREPARED {len(manifest)} webp -> {OUT}")
print(f"PNG {total_in/1024/1024:.1f}MB -> WebP {total_out/1024/1024:.1f}MB ({(1-total_out/total_in)*100:.1f}% smaller)")

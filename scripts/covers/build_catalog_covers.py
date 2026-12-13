#!/usr/bin/env python3
"""构建期生成素材册卡片的归一化封面（256px WebP）。

卡片以前先用 128px 静态缩略图首帧，再在首屏后 fetch 原图重算「内容包围盒归一化」
图（`fitThumbCore.ts` 的 `bakeFitThumb`）。这一步把同一件事挪到构建期：直接产出
256px 归一化 WebP，卡片只发一次静态请求，视觉与运行时归一化一致。

规则与 `bakeFitThumb` 对齐：
- 在长边 192 的缩略图上扫 alpha 找内容包围盒（阈值 8）；
- 内容几乎满幅（宽高都 ≥97%）时视为没有留白，按原比例缩到 256；
- 否则裁掉透明留白，内容长边占 84% 格子，最多放大到原始像素的 3 倍（REF_CELL=140）。

产物：`apps/web/public/handbook-covers/<slug>/<seq>.webp`（与 `handbook-thumbs` 同名）。
用法：`python scripts/covers/build_catalog_covers.py [--force]`
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
INDEX_FILE = ROOT / "apps/web/src/library/emoji/handbookCatalog.index.generated.ts"
PUBLIC_DIR = ROOT / "apps/web/public"
OUT_DIR = PUBLIC_DIR / "handbook-covers"

SIZE = 256
SCAN_MAX = 192
ALPHA_MIN = 8
TRIM_MIN = 0.97
CONTENT_FILL = 0.84
MAX_UPSCALE = 3
REF_CELL = 140
WEBP_QUALITY = 90


def read_covers() -> list[dict]:
    """从生成的轻量索引里取出每个目录包的前四张封面（原图相对路径）。"""
    text = INDEX_FILE.read_text(encoding="utf-8")
    match = re.search(r"CATALOG_INDEX[^=]*=\s*(\[.*\]);\s*$", text, re.S)
    if not match:
        raise SystemExit(f"无法在 {INDEX_FILE} 里找到 CATALOG_INDEX")
    entries = json.loads(match.group(1))
    covers = [seed for entry in entries for seed in entry["covers"]]
    return covers


def content_box(img: Image.Image) -> tuple[float, float, float, float]:
    """在缩小图上扫 alpha，返回内容包围盒（相对整图的 0–1 比例）。"""
    iw, ih = img.size
    scale = min(1.0, SCAN_MAX / max(iw, ih))
    sw = max(1, round(iw * scale))
    sh = max(1, round(ih * scale))
    alpha = img.resize((sw, sh), Image.LANCZOS).getchannel("A").tobytes()

    min_x, min_y, max_x, max_y = sw, sh, -1, -1
    for y in range(sh):
        row = y * sw
        for x in range(sw):
            if alpha[row + x] > ALPHA_MIN:
                if x < min_x:
                    min_x = x
                if x > max_x:
                    max_x = x
                if y < min_y:
                    min_y = y
                if y > max_y:
                    max_y = y
    if max_x < min_x or max_y < min_y:
        return 0.0, 0.0, 1.0, 1.0
    return (
        min_x / sw,
        min_y / sh,
        (max_x - min_x + 1) / sw,
        (max_y - min_y + 1) / sh,
    )


def bake_cover(source: Path) -> tuple[Image.Image, bool]:
    """返回 (256px 封面, 是否做了留白归一化)。"""
    with Image.open(source) as raw:
        raw.seek(0)
        img = raw.convert("RGBA")
    iw, ih = img.size
    bx, by, bw, bh = content_box(img)
    out = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))

    # 满幅出血（背景/纸张/文字版式）没有留白可归一化：按原比例缩到 256，
    # 与运行时归一化返回 null 后继续用静态缩略图是同一种构图。
    if bw >= TRIM_MIN and bh >= TRIM_MIN:
        ratio = min(1.0, SIZE / max(iw, ih))
        dw = max(1, round(iw * ratio))
        dh = max(1, round(ih * ratio))
        out.alpha_composite(
            img.resize((dw, dh), Image.LANCZOS),
            ((SIZE - dw) // 2, (SIZE - dh) // 2),
        )
        return out, False

    left = bx * iw
    top = by * ih
    cw = bw * iw
    ch = bh * ih
    content_long = max(cw, ch)
    fill = min(CONTENT_FILL, (MAX_UPSCALE * content_long) / REF_CELL)
    draw_scale = (fill * SIZE) / content_long
    dw = max(1, round(cw * draw_scale))
    dh = max(1, round(ch * draw_scale))
    crop = img.crop(
        (
            max(0, round(left)),
            max(0, round(top)),
            min(iw, round(left + cw)),
            min(ih, round(top + ch)),
        )
    )
    out.alpha_composite(
        crop.resize((dw, dh), Image.LANCZOS),
        ((SIZE - dw) // 2, (SIZE - dh) // 2),
    )
    return out, True


def main() -> int:
    parser = argparse.ArgumentParser(description="生成素材册卡片的 256px 归一化封面")
    parser.add_argument("--force", action="store_true", help="忽略已有产物，全部重算")
    args = parser.parse_args()

    covers = read_covers()
    started = time.time()
    written = 0
    skipped = 0
    missing = 0
    normalized = 0
    total_bytes = 0

    for seed in covers:
        source = PUBLIC_DIR / seed["file"]
        # handbook/bread-friends/001.png → handbook-covers/bread-friends/001.webp
        parts = Path(seed["file"]).parts
        target = OUT_DIR / parts[1] / f"{Path(parts[2]).stem}.webp"
        if not source.exists():
            print(f"[missing] {source}", file=sys.stderr)
            missing += 1
            continue
        if (
            not args.force
            and target.exists()
            and target.stat().st_mtime >= source.stat().st_mtime
        ):
            skipped += 1
            continue
        image, fit = bake_cover(source)
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, "WEBP", quality=WEBP_QUALITY, method=6)
        written += 1
        total_bytes += target.stat().st_size
        normalized += 1 if fit else 0

    elapsed = time.time() - started
    print(
        f"covers={len(covers)} written={written} skipped={skipped} missing={missing} "
        f"normalized={normalized} bytes={total_bytes} elapsed={elapsed:.1f}s"
    )
    return 1 if missing else 0


if __name__ == "__main__":
    raise SystemExit(main())

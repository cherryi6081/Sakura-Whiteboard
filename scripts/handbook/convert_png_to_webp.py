#!/usr/bin/env python3
"""把 `public/handbook` 下的 PNG 转成 WebP（可回溯、逐文件校验）。

三步，均可重复执行：

    python scripts/handbook/convert_png_to_webp.py backup
    python scripts/handbook/convert_png_to_webp.py convert
    python scripts/handbook/convert_png_to_webp.py apply

- backup：原图整包复制到仓库外（默认 `~/Documents/sakura-handbook-png-backup-20261215`），
  生成 `manifest.json` + `manifest.sha256`，并回读校验 sha256。
- convert：透明静态图 q90 + alpha_quality=100；每个包先抽样比较 lossless 与有损体积，
  线条/纯色类优先 lossless；APNG 转 animated WebP（保留帧数、逐帧时长、loop）。
  每张都回读校验尺寸/帧数/alpha/PSNR，不达标自动降到 q95 或保留原 PNG。
- apply：用转化报告更新目录分片、generated 清单与索引，最后删掉已校验的源 PNG。

报告默认写到 `.tmp-audit/webp-report.json`（git 忽略），可用 `--report` 改路径。
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import math
import os
import re
import shutil
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageChops
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "apps/web/public"
HANDBOOK = PUBLIC / "handbook"
CATALOG_DIR = PUBLIC / "catalog"
GEN_CATALOG = ROOT / "apps/web/src/library/emoji/handbookCatalog.generated.ts"
GEN_HANDBOOK = ROOT / "apps/web/src/library/emoji/handbook.generated.ts"
GEN_INDEX = ROOT / "apps/web/src/library/emoji/handbookCatalog.index.generated.ts"

BACKUP_DIR = Path.home() / "Documents" / "sakura-handbook-png-backup-20261215"
DEFAULT_REPORT = ROOT / ".tmp-audit/webp-report.json"

QUALITY = 90
RETRY_QUALITY = 95
ALPHA_QUALITY = 100
PSNR_MIN = 30.0
LOSSESS_SAMPLE_MAX = 6
LOSSESS_BYTES_MEDIAN_MAX = 400 * 1024
LOSSESS_ACCEPT_RATIO = 1.10
Image.MAX_IMAGE_PIXELS = None


def sha256_of(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def png_files() -> list[Path]:
    return sorted(p for p in HANDBOOK.rglob("*") if p.suffix.lower() == ".png")


def rel(path: Path) -> str:
    return path.relative_to(PUBLIC).as_posix()


def pack_of(path: Path) -> str:
    return path.relative_to(HANDBOOK).parts[0]


# ---------------------------------------------------------------- backup


def cmd_backup(args) -> int:
    dest = Path(args.dest).expanduser().resolve()
    if dest == HANDBOOK or HANDBOOK in dest.parents:
        raise SystemExit("备份目录不能放在 public/handbook 里面")
    files = png_files()
    started = time.time()
    manifest = []
    copied = 0
    for index, src in enumerate(files, 1):
        target = dest / src.relative_to(HANDBOOK)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, target)
        manifest.append({"file": src.relative_to(HANDBOOK).as_posix(), "bytes": src.stat().st_size, "sha256": sha256_of(src)})
        copied += 1
        if index % 500 == 0:
            print(f"[backup] {index}/{len(files)}", flush=True)
    (dest / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (dest / "manifest.sha256").write_text(
        "".join(f"{item['sha256']} *{item['file']}\n" for item in manifest), encoding="utf-8"
    )

    # 回读校验：数量、体积、sha256 都必须一致
    bad = []
    total = 0
    for item in manifest:
        target = dest / item["file"]
        if not target.exists() or target.stat().st_size != item["bytes"] or sha256_of(target) != item["sha256"]:
            bad.append(item["file"])
        total += item["bytes"]
    elapsed = time.time() - started
    print(
        f"[backup] copied={copied} bytes={total} bad={len(bad)} dest={dest} elapsed={elapsed:.1f}s"
    )
    if bad:
        print("[backup] 校验失败：" + ", ".join(bad[:10]), file=sys.stderr)
        return 1
    return 0


# ---------------------------------------------------------------- convert


def encode_static(img: Image.Image, lossless: bool, quality: int = QUALITY) -> bytes:
    out = io.BytesIO()
    if lossless:
        img.save(out, "WEBP", lossless=True, quality=100, method=4, exact=True)
    else:
        img.save(
            out,
            "WEBP",
            quality=quality,
            alpha_quality=ALPHA_QUALITY,
            method=5,
            exact=True,
        )
    return out.getvalue()


def psnr_of(a: Image.Image, b: Image.Image) -> float:
    """只在可见像素上算 PSNR：透明区的 RGB 本身没有意义，不参与打分。"""
    decoded = np.asarray(a.convert("RGBA"), dtype=np.int16)
    source = np.asarray(b.convert("RGBA"), dtype=np.int16)
    mask = source[..., 3] > 8
    if not mask.any():
        mask = np.ones(source.shape[:2], dtype=bool)
    diff = (decoded[..., :3] - source[..., :3])[mask].astype(np.float64)
    mse = float((diff * diff).mean())
    if mse <= 0:
        return 99.0
    return 10 * math.log10(255.0 * 255.0 / mse)


def visible_equal(a: Image.Image, b: Image.Image) -> bool:
    """无损校验：alpha 必须完全一致，可见像素的 RGB 必须完全一致。"""
    if alpha_diff(a, b) != 0:
        return False
    decoded = np.asarray(a.convert("RGBA"), dtype=np.int16)
    source = np.asarray(b.convert("RGBA"), dtype=np.int16)
    mask = source[..., 3] > 8
    return bool((decoded[..., :3][mask] == source[..., :3][mask]).all())


def alpha_diff(a: Image.Image, b: Image.Image) -> int:
    if "A" not in a.getbands() and "A" not in b.getbands():
        return 0
    return ImageChops.difference(a.getchannel("A"), b.getchannel("A")).getextrema()[1]


def verify_static(src: Image.Image, data: bytes, lossless: bool) -> tuple[bool, float, int, str]:
    decoded = Image.open(io.BytesIO(data))
    if decoded.size != src.size:
        return False, 0.0, 255, "size"
    frame = decoded.convert("RGBA")
    source = src.convert("RGBA")
    adiff = alpha_diff(source, frame)
    if adiff != 0:
        return False, 0.0, adiff, "alpha"
    if lossless:
        exact = visible_equal(source, frame)
        return exact, 99.0, 0, "" if exact else "lossless-diff"
    score = psnr_of(frame, source)
    return score >= PSNR_MIN, score, 0, "" if score >= PSNR_MIN else "psnr"


def apng_frames(src: Path) -> tuple[list[Image.Image], list[int], int]:
    frames: list[Image.Image] = []
    durations: list[int] = []
    with Image.open(src) as im:
        loop = int(im.info.get("loop", 0) or 0)
        for index in range(getattr(im, "n_frames", 1)):
            im.seek(index)
            frames.append(im.convert("RGBA").copy())
            durations.append(max(10, int(round(im.info.get("duration", 100) or 100))))
    return frames, durations, loop


def encode_animated(frames: list[Image.Image], durations: list[int], loop: int) -> bytes:
    out = io.BytesIO()
    frames[0].save(
        out,
        "WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=loop,
        quality=QUALITY,
        alpha_quality=ALPHA_QUALITY,
        method=4,
        exact=True,
        minimize_size=True,
    )
    return out.getvalue()


def verify_animated(
    frames: list[Image.Image], durations: list[int], loop: int, data: bytes
) -> tuple[bool, float, int, str]:
    decoded = Image.open(io.BytesIO(data))
    if getattr(decoded, "n_frames", 1) != len(frames):
        return False, 0.0, 255, "frames"
    if int(decoded.info.get("loop", 0) or 0) != loop:
        return False, 0.0, 0, "loop"
    worst = 99.0
    for index, source in enumerate(frames):
        decoded.seek(index)
        frame = decoded.convert("RGBA")
        adiff = alpha_diff(source, frame)
        if adiff != 0:
            return False, 0.0, adiff, f"alpha@{index}"
        got = int(round(decoded.info.get("duration", -1) or -1))
        if got >= 0 and abs(got - durations[index]) > 15:
            return False, 0.0, 0, f"duration@{index}"
        worst = min(worst, psnr_of(frame, source))
    return worst >= PSNR_MIN, worst, 0, "" if worst >= PSNR_MIN else "psnr"


def choose_mode(pack: str, static: list[Path]) -> tuple[str, dict]:
    """抽样比较 lossless 与 q90 体积；照片类（中位体积大）直接 q90。"""
    if not static:
        return "lossy", {}
    sizes = sorted(p.stat().st_size for p in static)
    median = sizes[len(sizes) // 2]
    if median > LOSSESS_BYTES_MEDIAN_MAX:
        return "lossy", {"medianBytes": median, "reason": "photo-like"}
    sample = [p for p in static if p.stat().st_size <= 2 * 1024 * 1024][:LOSSESS_SAMPLE_MAX]
    if not sample:
        return "lossy", {"medianBytes": median, "reason": "no-sample"}
    lossy_total = 0
    lossless_total = 0
    for path in sample:
        with Image.open(path) as im:
            img = im.convert("RGBA")
        lossy_total += len(encode_static(img, False))
        lossless_total += len(encode_static(img, True))
    mode = "lossless" if lossless_total <= lossy_total * LOSSESS_ACCEPT_RATIO else "lossy"
    return mode, {
        "medianBytes": median,
        "sample": len(sample),
        "lossyBytes": lossy_total,
        "losslessBytes": lossless_total,
        "reason": f"{mode}<=ratio{LOSSESS_ACCEPT_RATIO}" if mode == "lossless" else "lossy-smaller",
    }


def convert_one(src: Path, mode: str) -> dict:
    record = {
        "pack": pack_of(src),
        "source": rel(src),
        "out": rel(src.with_suffix(".webp")),
        "mode": mode,
        "ok": False,
        "reason": "",
        "sourceBytes": src.stat().st_size,
        "sourceSha256": sha256_of(src),
        "frames": 1,
        "durationMs": 0,
        "psnr": None,
        "outBytes": 0,
        "outSha256": "",
    }
    target = src.with_suffix(".webp")
    try:
        with Image.open(src) as im:
            animated = getattr(im, "n_frames", 1) > 1
        if animated:
            frames, durations, loop = apng_frames(src)
        else:
            with Image.open(src) as im:
                img = im.convert("RGBA")
    except Exception as err:  # noqa: BLE001
        record["reason"] = f"open:{err}"
        return record

    # 重跑时已有产物：直接回读校验，校验通过就记为新记录，保证幂等
    if target.exists():
        data = target.read_bytes()
        if animated:
            ok, psnr, _, reason = verify_animated(frames, durations, loop, data)
        else:
            ok, psnr, _, reason = verify_static(img, data, False)
        if not ok:
            record["reason"] = f"exists:{reason}"
            return record
        record.update(
            ok=True,
            mode="existing",
            psnr=round(psnr, 2),
            outBytes=len(data),
            outSha256=hashlib.sha256(data).hexdigest(),
            frames=len(frames) if animated else 1,
            durationMs=sum(durations) if animated else 0,
        )
        return record

    try:
        if animated:
            data = encode_animated(frames, durations, loop)
            ok, psnr, _, reason = verify_animated(frames, durations, loop, data)
            record["frames"] = len(frames)
            record["durationMs"] = sum(durations)
            record["loop"] = loop
        else:
            lossless = mode == "lossless"
            data = encode_static(img, lossless)
            ok, psnr, _, reason = verify_static(img, data, lossless)
            if not ok and not lossless:
                data = encode_static(img, False, RETRY_QUALITY)
                ok, psnr, _, reason = verify_static(img, data, False)
                if ok:
                    record["quality"] = RETRY_QUALITY
            if not ok and not lossless:
                # 有损始终不达标时，若无损 WebP 仍比 PNG 小，就换无损保住画质
                lossless_data = encode_static(img, True)
                lossless_ok, _, _, _ = verify_static(img, lossless_data, True)
                if lossless_ok and len(lossless_data) <= src.stat().st_size * 0.95:
                    data = lossless_data
                    ok, psnr = True, 99.0
                    record["mode"] = "lossless"
            record["psnr"] = round(psnr, 2)
        if not ok:
            record["reason"] = reason or "verify"
            return record
        target.write_bytes(data)
        record.update(
            ok=True,
            outBytes=len(data),
            outSha256=hashlib.sha256(data).hexdigest(),
        )
    except Exception as err:  # noqa: BLE001 - 单张失败不影响整批
        record["reason"] = f"error:{err}"
    return record


def cmd_convert(args) -> int:
    files = png_files()
    if args.pack:
        wanted = set(args.pack)
        files = [p for p in files if pack_of(p) in wanted]
    if args.limit:
        files = files[: args.limit]
    by_pack: dict[str, list[Path]] = {}
    for path in files:
        by_pack.setdefault(pack_of(path), []).append(path)

    started = time.time()
    packs: dict[str, dict] = {}
    jobs: list[tuple[Path, str]] = []
    for pack, paths in sorted(by_pack.items()):
        static = []
        animated = []
        for path in paths:
            try:
                with Image.open(path) as im:
                    (animated if getattr(im, "n_frames", 1) > 1 else static).append(path)
            except Exception:  # noqa: BLE001
                static.append(path)
        mode, info = choose_mode(pack, static)
        packs[pack] = {"mode": mode, "png": len(paths), "apng": len(animated), **info}
        jobs.extend((p, mode) for p in static)
        jobs.extend((p, "lossy") for p in animated)

    total = len(jobs)
    print(f"[convert] packs={len(packs)} files={total} report={args.report}", flush=True)
    results = []
    done = 0
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        for record in pool.map(lambda job: convert_one(*job), jobs):
            results.append(record)
            done += 1
            if done % 250 == 0:
                print(f"[convert] {done}/{total}", flush=True)

    report = {
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "quality": QUALITY,
        "alphaQuality": ALPHA_QUALITY,
        "psnrMin": PSNR_MIN,
        "packs": packs,
        "assets": results,
    }
    report_path = Path(args.report)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    ok = [r for r in results if r["ok"]]
    skipped = [r for r in results if not r["ok"]]
    before = sum(r["sourceBytes"] for r in ok)
    after = sum(r["outBytes"] for r in ok)
    print(
        f"[convert] ok={len(ok)} skipped={len(skipped)} "
        f"pngMB={before / 1048576:.1f} webpMB={after / 1048576:.1f} "
        f"savedMB={(before - after) / 1048576:.1f} ({100 * (before - after) / max(before, 1):.1f}%) "
        f"elapsed={time.time() - started:.1f}s",
        flush=True,
    )
    for r in skipped:
        if r["reason"] != "exists":
            print(f"[skip] {r['source']} {r['reason']}", file=sys.stderr)
    return 0 if not [r for r in skipped if r["reason"] != "exists"] else 1


# ---------------------------------------------------------------- apply


def load_catalog_seeds() -> dict[str, dict]:
    seeds = {}
    for path in sorted(CATALOG_DIR.glob("*.json")):
        seeds[path.stem] = json.loads(path.read_text(encoding="utf-8"))
    return seeds


def update_asset(asset: dict, records: dict[str, dict]) -> bool:
    record = records.get(asset["file"])
    if not record:
        return False
    asset["file"] = record["out"]
    asset["format"] = "webp"
    asset["bytes"] = record["outBytes"]
    asset["hash"] = record["outSha256"]
    if record["frames"] > 1:
        asset["frames"] = record["frames"]
        asset["durationMs"] = record["durationMs"]
    return True


def formats_of(assets: list[dict]) -> str:
    seen: list[str] = []
    for asset in assets:
        name = asset["format"].upper()
        if name not in seen:
            seen.append(name)
    return " / ".join(seen)


def replace_tail(path: Path, pattern: str, replacement: str) -> None:
    text = path.read_text(encoding="utf-8")
    new, count = re.subn(pattern, replacement, text, flags=re.S)
    if count != 1:
        raise SystemExit(f"{path.name}: 无法唯一替换（count={count}）")
    path.write_text(new, encoding="utf-8")


def cmd_apply(args) -> int:
    report = json.loads(Path(args.report).read_text(encoding="utf-8"))
    records = {}
    for item in report["assets"]:
        if item["ok"]:
            records[item["source"]] = item
    if not records:
        raise SystemExit("报告里没有成功的记录，先跑 convert")

    # 1) 目录分片
    seeds = load_catalog_seeds()
    converted = 0
    for seed in seeds.values():
        for asset in seed["assets"]:
            if update_asset(asset, records):
                converted += 1
        CATALOG_DIR.joinpath(f"{seed['slug']}.json").write_text(
            json.dumps(seed, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
        )

    # 2) handbookCatalog.generated.ts（数组体重新生成，保留文件头/类型）
    catalog_body = json.dumps(list(seeds.values()), ensure_ascii=False, indent=2)
    replace_tail(
        GEN_CATALOG,
        r"(export const CATALOG_THEMES[^=]*=\s*)\[[\s\S]*\];\s*$",
        lambda m: m.group(1) + catalog_body + ";\n",
    )

    # 3) handbook.generated.ts（内置三包）
    text = GEN_HANDBOOK.read_text(encoding="utf-8")
    match = re.search(r"(export const HANDBOOK_THEMES[^=]*=\s*)(\[[\s\S]*\]);\s*$", text)
    if not match:
        raise SystemExit("handbook.generated.ts: 找不到 HANDBOOK_THEMES")
    handbook_seeds = json.loads(match.group(2))
    for seed in handbook_seeds:
        for asset in seed["assets"]:
            update_asset(asset, records)
    GEN_HANDBOOK.write_text(
        text[: match.start(2)] + json.dumps(handbook_seeds, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )

    # 4) 索引：bytes / formats / covers / searchText 末尾的格式词
    text = GEN_INDEX.read_text(encoding="utf-8")
    match = re.search(r"(export const CATALOG_INDEX[^=]*=\s*)(\[[\s\S]*\]);\s*$", text)
    if not match:
        raise SystemExit("index: 找不到 CATALOG_INDEX")
    entries = json.loads(match.group(2))
    for entry in entries:
        seed = seeds.get(entry["slug"])
        if not seed:
            continue
        old_formats = entry["formats"]
        assets = seed["assets"]
        entry["formats"] = formats_of(assets)
        entry["bytes"] = sum(asset["bytes"] for asset in assets)
        entry["count"] = len(assets)
        entry["animated"] = any(asset["format"] == "gif" or asset.get("frames", 1) > 1 for asset in assets)
        entry["covers"] = assets[:4]
        lines = entry["searchText"].split("\n")
        if lines and lines[-1] == old_formats.lower():
            lines[-1] = entry["formats"].lower()
        elif lines:
            lines[-1] = entry["formats"].lower()
        entry["searchText"] = "\n".join(lines)
    GEN_INDEX.write_text(
        text[: match.start(2)] + json.dumps(entries, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )

    # 5) 删除已校验的源 PNG
    deleted = 0
    freed = 0
    for source, record in records.items():
        png = PUBLIC / source
        webp = PUBLIC / record["out"]
        if png.exists() and webp.exists() and webp.stat().st_size == record["outBytes"]:
            freed += png.stat().st_size
            png.unlink()
            deleted += 1

    remaining = png_files()
    print(
        f"[apply] converted={converted} deleted={deleted} freedMB={freed / 1048576:.1f} "
        f"remainingPng={len(remaining)}"
    )
    for path in remaining[:20]:
        print(f"[remain] {rel(path)}", file=sys.stderr)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="handbook PNG → WebP")
    parser.add_argument("--report", default=str(DEFAULT_REPORT))
    sub = parser.add_subparsers(dest="command", required=True)

    backup = sub.add_parser("backup", help="备份原图到仓库外并校验 sha256")
    backup.add_argument("--dest", default=str(BACKUP_DIR))
    backup.set_defaults(func=cmd_backup)

    convert = sub.add_parser("convert", help="转 WebP 并逐文件校验")
    convert.add_argument("--jobs", type=int, default=max(2, (os.cpu_count() or 4) // 2))
    convert.add_argument("--limit", type=int, default=0)
    convert.add_argument("--pack", nargs="*", default=[])
    convert.set_defaults(func=cmd_convert)

    apply_cmd = sub.add_parser("apply", help="更新元数据并删除源 PNG")
    apply_cmd.set_defaults(func=cmd_apply)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())

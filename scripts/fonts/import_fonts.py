#!/usr/bin/env python3
"""古风书法字体导入流水线（试点与全量通用）。

输入：来源字体目录（TTF / OTF / TTC）。
输出（全部落在本脚本目录下，预览图落在 web 公共目录）：

  scripts/fonts/.out/fonts/<slug>/<chunk>-<sha256>.woff2   待上传的受保护字体分块
  scripts/fonts/.out/manifest.json                         本次导入结果（publish_fonts.mjs 消费）
  scripts/fonts/.out/audit.json                            来源 / 指标 / 警告审计
  apps/web/public/font-previews/<slug>.webp                公开预览图

设计要点：
- 先按 GB2312（6763 字）+ ASCII + 常用标点做子集，再转 WOFF2；
- 单个子集超过 --max-chunk-mb 时按「码位连续窗口」切块，保证 unicode-range 紧凑且互不重叠；
- 预览图用原字体渲染，按 cmap 覆盖挑样例字，缺字时降级到可用字或 "Aa 0123"；
- 指标（unitsPerEm / ascender / descender / lineHeight）取自 head + hhea，
  lineHeight 归一到 1.05~1.45，避免少数行高超标字体把文本行距拉爆。

用法：
  python scripts/fonts/import_fonts.py --pilot
  python scripts/fonts/import_fonts.py --select "Aa丁词手书.ttf,白舟花墨.otf"
  python scripts/fonts/import_fonts.py --all [--limit 20]
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import shutil
import sys
import traceback
import unicodedata
from pathlib import Path

from fontTools.subset import Options as SubsetOptions
from fontTools.subset import Subsetter
from fontTools.ttLib import TTCollection, TTFont
from PIL import Image, ImageDraw, ImageFont


def configure_brotli(quality: int) -> None:
    """fontTools 默认按 brotli q11 压 WOFF2，全量 555 款时过慢；
    降到 q9 体积只多 1~3%，压缩速度约快 2~3 倍。"""
    import fontTools.ttLib.woff2 as woff2_writer

    inner = woff2_writer.brotli

    class FastBrotli:
        MODE_FONT = inner.MODE_FONT
        MODE_TEXT = inner.MODE_TEXT

        @staticmethod
        def compress(data, mode=None, **kwargs):
            return inner.compress(data, mode=mode, quality=quality, lgwin=22)

        @staticmethod
        def decompress(data):
            return inner.decompress(data)

    woff2_writer.brotli = FastBrotli

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parents[1]
OUT_DIR = HERE / ".out"
PREVIEW_DIR = REPO_ROOT / "apps" / "web" / "public" / "font-previews"

DEFAULT_SOURCE = Path(r"E:\BaiduNetdiskDownload\XP1225 古风古韵书法字体")

# 试运行 10 款：覆盖 GB2312 常用字 7480+，来源 ≤7.1MB，风格互不重复。
# 选款依据见 .out/audit-all.json（--all --audit-only）。
PILOT_FILES = [
    "FZMoDTJW_Cu.TTF",              # 摩登/标题
    "今草字体.TTF",                  # 草书
    "博洋欧体.TTF",                  # 欧体楷
    "博洋柳体.TTF",                  # 柳体楷
    "蔡云汉隶书书法字体.TTF",         # 隶书
    "汉仪魏碑简.TTF",                # 魏碑
    "方正瘦金书简体.TTF",             # 瘦金
    "智永行书字体.ttf",              # 行书
    "默陌信笺手写体.ttf",             # 手写信笺
    "方正字迹-俊坡简牍简体.TTF",       # 简牍
]

# 人工兜底：slug 与分类不靠文件名猜，试运行固定下来。
SLUG_OVERRIDES = {
    "FZMoDTJW_Cu.TTF": "fz-modtjw-cu",
    "今草字体.TTF": "jincao",
    "博洋欧体.TTF": "boyang-outi",
    "博洋柳体.TTF": "boyang-liuti",
    "蔡云汉隶书书法字体.TTF": "caiyunhan-lishu",
    "汉仪魏碑简.TTF": "hanyi-weibei",
    "方正瘦金书简体.TTF": "fz-shoujinshu",
    "智永行书字体.ttf": "zhiyong-xingshu",
    "默陌信笺手写体.ttf": "momo-xinjian",
    "方正字迹-俊坡简牍简体.TTF": "fz-junpo-jiandu",
}

CATEGORY_OVERRIDES = {
    "fz-modtjw-cu": "display",
    "jincao": "hand",
    "boyang-outi": "serif",
    "boyang-liuti": "serif",
    "caiyunhan-lishu": "serif",
    "hanyi-weibei": "serif",
    "fz-shoujinshu": "serif",
    "zhiyong-xingshu": "hand",
    "momo-xinjian": "hand",
    "fz-junpo-jiandu": "serif",
}

ASCII_PRINTABLE = [chr(cp) for cp in range(0x20, 0x7F)]
# GB2312 之外再补一点常用符号 / 全角标点（重复的会被去重）
EXTRA_SYMBOLS = "·—…‘’“”《》〈〉【】、。，！？；：（）％＃＠＆＊＋－／＝＜＞￥"

PREVIEW_TEXT_CANDIDATES = [
    ["永", "和", "九", "年", "山", "水", "清", "音"],
    ["春", "风", "得", "意", "花", "好", "月", "圆"],
    ["落", "霞", "与", "孤", "鹜", "齐", "飞"],
    ["A", "a", "0", "1", "2", "3"],
]

PREVIEW_W, PREVIEW_H = 1280, 400
PREVIEW_BG = (250, 246, 239)
PREVIEW_INK = (43, 43, 43)

# 这些是打包目录名，不能拿来当字体展示名
BORING_PARENTS = {"其余512款", "详情页前38款"}


# --------------------------------------------------------------------------- #
# 基础工具
# --------------------------------------------------------------------------- #


def gb2312_chars() -> list[str]:
    """GB2312 全部可解码字符（6763 汉字 + 符号区）。"""
    chars: list[str] = []
    for hi in range(0xA1, 0xF8):
        for lo in range(0xA1, 0xFF):
            try:
                ch = bytes((hi, lo)).decode("gb2312")
            except UnicodeDecodeError:
                continue
            if unicodedata.category(ch) in ("Cn", "Cs", "Co", "Cc"):
                continue
            chars.append(ch)
    return chars


def build_base_chars() -> list[int]:
    chars = set(ASCII_PRINTABLE) | set(gb2312_chars()) | set(EXTRA_SYMBOLS)
    return sorted({ord(ch) for ch in chars})


def sha256_of(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_of_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        for block in iter(lambda: fh.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def has_cjk(text: str) -> bool:
    return any("\u3400" <= ch <= "\u9fff" or "\uf900" <= ch <= "\ufaff" for ch in text)


def is_cjk_cp(cp: int) -> bool:
    return 0x3400 <= cp <= 0x9FFF or 0xF900 <= cp <= 0xFAFF


def ascii_slug(stem: str) -> str:
    parts = re.findall(r"[a-z0-9]+", stem.lower())
    return "-".join(parts).strip("-")


def compact_ranges(codepoints: list[int]) -> list[tuple[int, int]]:
    if not codepoints:
        return []
    ordered = sorted(set(codepoints))
    ranges: list[tuple[int, int]] = []
    start = prev = ordered[0]
    for cp in ordered[1:]:
        if cp == prev + 1:
            prev = cp
            continue
        ranges.append((start, prev))
        start = prev = cp
    ranges.append((start, prev))
    return ranges


def css_unicode_range(codepoints: list[int]) -> str:
    parts = []
    for start, end in compact_ranges(codepoints):
        parts.append(f"U+{start:04X}" if start == end else f"U+{start:04X}-{end:04X}")
    return ",".join(parts)


def read_name(name_table, name_id: int) -> str | None:
    for record in name_table.names:
        if record.nameID != name_id:
            continue
        try:
            value = record.toUnicode().strip()
        except Exception:  # noqa: BLE001 - 字体名表可能损坏
            continue
        if value:
            return value
    return None


def metrics_of(font: TTFont) -> dict:
    upm = int(font["head"].unitsPerEm) or 1000
    ascender = descender = None
    if "hhea" in font:
        ascender = int(font["hhea"].ascender)
        descender = int(font["hhea"].descender)
    if (not ascender or not descender) and "OS/2" in font:
        os2 = font["OS/2"]
        ascender = ascender or int(getattr(os2, "sTypoAscender", 0))
        descender = descender or int(getattr(os2, "sTypoDescender", 0))
    if not ascender or not descender:
        ascender, descender = int(upm * 0.88), -int(upm * 0.12)
    if ascender > 0 > descender:
        ratio = (ascender - descender) / upm
    else:
        ratio = 0.0
    # 少数书法字体行高 1.8~2.0，直接透传会让 Excalidraw 行距失真；
    # 下限抬到 1.15 给中文留呼吸空间，上限压到 1.45 避免行距过大。
    line_height = round(max(1.15, min(1.45, ratio if ratio > 0 else 1.25)), 3)
    return {
        "unitsPerEm": upm,
        "ascender": ascender,
        "descender": descender,
        "lineHeight": line_height,
    }


def weight_style(font: TTFont) -> tuple[str, str]:
    weight_class = 400
    if "OS/2" in font:
        weight_class = int(getattr(font["OS/2"], "usWeightClass", 400) or 400)
    if weight_class < 500:
        style = "Regular"
    elif weight_class < 650:
        style = "Medium"
    else:
        style = "Bold"
    return style, str(weight_class)


# --------------------------------------------------------------------------- #
# 子集 / 分块
# --------------------------------------------------------------------------- #


def subset_to_font(
    source: Path,
    face_index: int,
    codepoints: list[int],
    target: Path,
    flavor: str | None,
) -> int:
    """子集化到 target；flavor=None 时输出 TTF/OTF（作为分块的中间母体，避免重复解析大字体）。"""
    font = TTFont(str(source), fontNumber=face_index)
    try:
        options = SubsetOptions()
        options.flavor = flavor
        options.hinting = False
        options.desubroutinize = False
        options.legacy_kern = False
        subsetter = Subsetter(options=options)
        subsetter.populate(unicodes=codepoints)
        subsetter.subset(font)
        font.flavor = flavor
        target.parent.mkdir(parents=True, exist_ok=True)
        font.save(str(target))
    finally:
        font.close()
    size = target.stat().st_size
    if flavor == "woff2":
        with target.open("rb") as fh:
            if fh.read(4) != b"wOF2":
                raise RuntimeError(f"不是合法 WOFF2：{target}")
    return size


def subset_to_woff2(source: Path, face_index: int, codepoints: list[int], target: Path) -> int:
    return subset_to_font(source, face_index, codepoints, target, "woff2")


def plan_chunks_by_count(available: list[int], count: int) -> list[list[int]]:
    """按预估块数切分：标点/拉丁一组，CJK 按码位顺序等分，区间互不重叠。"""
    count = max(1, min(count, 8))
    if count == 1 or len(available) <= 1:
        return [available]
    cjk = [cp for cp in available if is_cjk_cp(cp)]
    other = [cp for cp in available if not is_cjk_cp(cp)]
    if not cjk:
        return split_even(available, count)
    groups = ([other] if other else []) + split_even(cjk, count - 1)
    return [group for group in groups if group]


def split_even(items: list[int], groups: int) -> list[list[int]]:
    groups = max(1, groups)
    if groups == 1 or len(items) <= 1:
        return [items]
    size = math.ceil(len(items) / groups)
    return [items[i : i + size] for i in range(0, len(items), size)]


def plan_chunks(available: list[int], full_bytes: int, max_bytes: int, max_chunks: int) -> list[list[int]]:
    """返回若干码位分组；每组转成一份 woff2。"""
    if full_bytes <= max_bytes or max_chunks <= 1:
        return [available]
    target = min(max_chunks, max(2, math.ceil(full_bytes / max_bytes)))
    cjk = [cp for cp in available if is_cjk_cp(cp)]
    other = [cp for cp in available if not is_cjk_cp(cp)]
    if not cjk:
        return split_even(available, target)
    cjk_groups = split_even(cjk, target - 1)
    groups = ([other] if other else []) + cjk_groups
    return [group for group in groups if group]


# --------------------------------------------------------------------------- #
# 预览图
# --------------------------------------------------------------------------- #


def pick_preview_text(cmap: dict[int, str]) -> str:
    for group in PREVIEW_TEXT_CANDIDATES:
        if all(ord(ch) in cmap for ch in group):
            return " ".join(group)
    # 降级：取覆盖到的前几个汉字
    cjk_chars = [chr(cp) for cp in sorted(cmap) if is_cjk_cp(cp)]
    if len(cjk_chars) >= 4:
        return " ".join(cjk_chars[:6])
    return "Aa 0123"


def render_preview(source: Path, face_index: int, cmap: dict[int, str], slug: str) -> str | None:
    text = pick_preview_text(cmap)
    image = Image.new("RGB", (PREVIEW_W, PREVIEW_H), PREVIEW_BG)
    draw = ImageDraw.Draw(image)
    chosen: ImageFont.FreeTypeFont | None = None
    box = (0, 0, 0, 0)
    for size in range(150, 30, -4):
        try:
            candidate = ImageFont.truetype(str(source), size, index=face_index)
        except Exception:  # noqa: BLE001 - 个别字体 FreeType 打不开
            break
        current = draw.textbbox((0, 0), text, font=candidate)
        width = current[2] - current[0]
        height = current[3] - current[1]
        chosen, box = candidate, current
        if width <= PREVIEW_W - 120 and height <= PREVIEW_H - 120:
            break
    if chosen is None:
        return None
    left = (PREVIEW_W - (box[2] - box[0])) / 2 - box[0]
    top = (PREVIEW_H - (box[3] - box[1])) / 2 - box[1]
    draw.text((left, top), text, font=chosen, fill=PREVIEW_INK)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    target = PREVIEW_DIR / f"{slug}.webp"
    image.save(target, "WEBP", quality=82, method=6)
    return f"/font-previews/{slug}.webp"


# --------------------------------------------------------------------------- #
# 单文件处理
# --------------------------------------------------------------------------- #


def audit_face(
    source: Path,
    rel_source: str,
    face_index: int,
    faces: int,
    file_sha: str,
    base_chars: list[int],
) -> tuple[dict | None, dict]:
    """只读元数据，不做子集与预览；用于全量选款。"""
    audit: dict = {
        "sourceFile": rel_source,
        "faceIndex": face_index,
        "faces": faces,
        "fileSha256": file_sha,
        "sourceBytes": source.stat().st_size,
        "status": "ok",
    }
    font = TTFont(str(source), fontNumber=face_index)
    try:
        cmap = font.getBestCmap() or {}
        if not cmap:
            audit["status"] = "no-cmap"
            return None, audit
        available = [cp for cp in base_chars if cp in cmap]
        metrics = metrics_of(font)
        style_name, weight = weight_style(font)
        stem = source.stem
        family_raw = read_name(font["name"], 16) or read_name(font["name"], 1) or stem
        parent = source.parent.name
        if has_cjk(stem):
            display = stem
        elif has_cjk(parent) and parent not in BORING_PARENTS:
            display = parent
        else:
            display = family_raw or stem
        if faces > 1:
            display = f"{display} {face_index + 1}"
        audit.update(
            {
                "name": display,
                "family": family_raw,
                "weight": weight,
                "style": style_name,
                "glyphs": len(cmap),
                "coveredChars": len(available),
                "unitsPerEm": metrics["unitsPerEm"],
                "lineHeight": metrics["lineHeight"],
                "sourceMB": round(source.stat().st_size / 1024 / 1024, 2),
            }
        )
        if len(available) < 50:
            audit["status"] = "skipped"
        return None, audit
    finally:
        font.close()


def face_count(path: Path) -> int:
    if path.suffix.lower() != ".ttc":
        return 1
    try:
        collection = TTCollection(str(path), lazy=True)
        try:
            return len(collection.fonts)
        finally:
            collection.close()
    except Exception:  # noqa: BLE001
        return 1


def process_face(
    source: Path,
    rel_source: str,
    face_index: int,
    faces: int,
    file_sha: str,
    base_chars: list[int],
    args: argparse.Namespace,
    used_slugs: set[str],
    used_names: set[str],
) -> tuple[dict | None, dict]:
    audit: dict = {
        "sourceFile": rel_source,
        "faceIndex": face_index,
        "fileSha256": file_sha,
        "status": "ok",
    }
    font = TTFont(str(source), fontNumber=face_index)
    try:
        name_table = font["name"]
        stem = source.stem
        family_raw = read_name(name_table, 16) or read_name(name_table, 1) or stem
        # 展示名优先级：中文文件名 > 中文父目录（如「FZMoDTJW 摩登体」）> 字体自带 family
        parent = source.parent.name
        if has_cjk(stem):
            display = stem
        elif has_cjk(parent) and parent not in BORING_PARENTS:
            display = parent
        else:
            display = family_raw or stem
        # 多 face（TTC）逐个加序号，避免同名
        if faces > 1:
            display = f"{display} {face_index + 1}"
        if not display.strip():
            display = family_raw or stem
        # family 是 Excalidraw 的注册键，重复会被静默忽略；同名的后面加序号
        base_display = display
        suffix = 2
        while display in used_names:
            display = f"{base_display} {suffix}"
            suffix += 1
        used_names.add(display)

        base_slug = SLUG_OVERRIDES.get(source.name) or ascii_slug(stem) or f"font-{file_sha[:10]}"
        slug = base_slug if face_index == 0 else f"{base_slug}-{face_index + 1}"
        slug = slug[:64].strip("-") or f"font-{file_sha[:10]}"
        if slug in used_slugs:
            slug = f"{slug[:56]}-{file_sha[:6]}"
        used_slugs.add(slug)

        cmap = font.getBestCmap() or {}
        if not cmap:
            audit["status"] = "skipped"
            audit["warnings"] = ["没有可读的 Unicode cmap"]
            return None, audit

        style_name, weight = weight_style(font)
        metrics = metrics_of(font)
        available = [cp for cp in base_chars if cp in cmap]

        audit.update(
            {
                "family": family_raw,
                "subfamily": read_name(name_table, 17) or read_name(name_table, 2) or "",
                "weightClass": int(getattr(font.get("OS/2"), "usWeightClass", 400) or 400)
                if "OS/2" in font
                else 400,
                "unitsPerEm": metrics["unitsPerEm"],
                "lineHeight": metrics["lineHeight"],
                "glyphs": len(cmap),
                "coveredChars": len(available),
                "slug": slug,
            }
        )

        if len(available) < 50:
            audit["status"] = "skipped"
            audit["warnings"] = [f"常用字符覆盖过少（{len(available)}），暂不导入"]
            return None, audit
        if len(available) < 1000:
            audit.setdefault("warnings", []).append(
                f"字符覆盖较少（{len(available)} 常用字），导出/输入可能出现缺字"
            )

        target_dir = args.out_dir / "fonts" / slug
        target_dir.mkdir(parents=True, exist_ok=True)

        # 按源文件体积预估块数，省掉一次全量 woff2 试算（大字体最贵的一步）
        source_mb = source.stat().st_size / 1048576
        est = (
            1
            if source_mb <= args.chunk_source_mb
            else min(args.max_chunks, math.ceil(source_mb / args.chunk_source_mb))
        )
        groups = plan_chunks_by_count(available, est)

        # 多块时先做一次全量 TTF 子集当作母体，后续分块只解析这只小字体
        master = target_dir / "_subset.ttf"
        if len(groups) > 1:
            subset_to_font(source, face_index, available, master, None)

        files: list[dict] = []
        total_bytes = 0
        multi_chunk = len(groups) > 1
        for index, group in enumerate(groups):
            tmp = target_dir / f"{index}.tmp.woff2"
            if multi_chunk:
                size = subset_to_woff2(master, 0, group, tmp)
            else:
                size = subset_to_woff2(source, face_index, group, tmp)
            payload = tmp.read_bytes()
            chunk_sha = sha256_of(payload)
            file_name = f"{index}-{chunk_sha}.woff2"
            final = target_dir / file_name
            tmp.replace(final)
            total_bytes += size
            record = {
                "name": file_name,
                "uri": f"/api/library/fonts/{slug}/files/{file_name}",
                "bytes": size,
                "weight": weight,
                "style": "normal",
            }
            # 单块字体不写 unicode-range（写了反而要枚举几千个码位）；
            # 多块时 CJK 块用稠密包围区间，标点/拉丁块用紧凑区间，彼此不重叠。
            if multi_chunk:
                if all(is_cjk_cp(cp) for cp in group):
                    record["unicodeRange"] = f"U+{min(group):04X}-{max(group):04X}"
                else:
                    record["unicodeRange"] = css_unicode_range(group)
            files.append(record)

        master.unlink(missing_ok=True)

        # 清理旧 chunk（同名 hash 会覆盖，其余历史残留删掉）
        keep = {item["name"] for item in files}
        for stale in target_dir.glob("*.woff2"):
            if stale.name not in keep:
                stale.unlink(missing_ok=True)

        preview = None if args.no_preview else render_preview(source, face_index, cmap, slug)
        if not preview and not args.no_preview:
            audit.setdefault("warnings", []).append("预览图渲染失败，页面将回退展示字体名")

        entry = {
            "slug": slug,
            "name": display,
            "family": display,
            "category": CATEGORY_OVERRIDES.get(slug, "hand"),
            "styles": [style_name],
            "sample": " ".join(char for char in pick_preview_text(cmap) if char.strip()),
            "formats": "WOFF2",
            "bytes": total_bytes,
            "preview": preview or "",
            "metrics": metrics,
            "source": rel_source + (f"#{face_index}" if face_index else ""),
            "sourceSha256": file_sha,
            "files": files,
        }
        audit.update({"chunks": len(files), "bytes": total_bytes, "preview": preview})
        return entry, audit
    finally:
        font.close()


# --------------------------------------------------------------------------- #
# 主流程
# --------------------------------------------------------------------------- #


def collect_sources(source_dir: Path, patterns: list[str] | None) -> list[Path]:
    suffixes = {".ttf", ".otf", ".ttc"}
    found = sorted(
        path for path in source_dir.rglob("*") if path.is_file() and path.suffix.lower() in suffixes
    )
    if patterns is None:
        return found
    wanted = {name.lower() for name in patterns}
    return [path for path in found if path.name.lower() in wanted]


def run_audit_only(sources: list[Path], args: argparse.Namespace, base_chars: list[int]) -> int:
    audits: list[dict] = []
    for position, path in enumerate(sources, start=1):
        rel_source = str(path.relative_to(args.source))
        file_sha = sha256_of_file(path)
        faces = face_count(path)
        print(f"[audit] ({position}/{len(sources)}) {rel_source} × {faces}")
        for face_index in range(faces):
            try:
                _, audit = audit_face(path, rel_source, face_index, faces, file_sha, base_chars)
            except Exception as err:  # noqa: BLE001
                audits.append(
                    {
                        "sourceFile": rel_source,
                        "faceIndex": face_index,
                        "fileSha256": file_sha,
                        "status": "error",
                        "warnings": [f"{type(err).__name__}: {err}"],
                    }
                )
                continue
            audits.append(audit)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    target = OUT_DIR / "audit-all.json"
    target.write_text(json.dumps({"faces": audits}, ensure_ascii=False, indent=2), encoding="utf-8")

    usable = [item for item in audits if item.get("status") == "ok"]
    usable.sort(key=lambda item: (-item.get("coveredChars", 0), item.get("sourceMB", 0)))
    print(f"[audit] 共 {len(audits)} 个 face，可用 {len(usable)}；结果：{target}")
    print("[audit] 覆盖字数前 20：")
    for item in usable[:20]:
        print(
            f"  {item['coveredChars']:5d} 字  {item.get('sourceMB', 0):6.2f} MB  "
            f"{item.get('unitsPerEm')} upm  {item['sourceFile']}"
        )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="古风书法字体导入流水线")
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--pilot", action="store_true", help="只导入试运行 10 款")
    parser.add_argument("--select", default="", help="逗号分隔的文件名（精确匹配）")
    parser.add_argument("--all", action="store_true", help="导入来源目录下全部字体")
    parser.add_argument("--limit", type=int, default=0, help="最多处理多少个字体文件")
    parser.add_argument("--max-chunk-mb", type=float, default=1.5)
    parser.add_argument("--max-chunks", type=int, default=6)
    parser.add_argument("--no-preview", action="store_true")
    parser.add_argument("--keep-out", action="store_true", help="保留 .out 历史（默认清空重建）")
    parser.add_argument("--offset", type=int, default=0, help="跳过前 N 个文件，用于分批")
    parser.add_argument("--exclude-pilot", action="store_true", help="跳过已发布的试运行 10 款")
    parser.add_argument("--count-only", action="store_true", help="只输出匹配到的文件数")
    parser.add_argument("--out", type=Path, default=OUT_DIR, help="批次输出目录（分批并行时各用各的）")
    parser.add_argument("--chunk-source-mb", type=float, default=5.0, help="约每多少 MB 源文件切一块")
    parser.add_argument("--brotli-quality", type=int, default=9, help="WOFF2 压缩质量（9 快，11 最省体积）")
    parser.add_argument(
        "--audit-only",
        action="store_true",
        help="只扫描元数据用于选款，不做子集/预览，输出 .out/audit-all.json",
    )
    args = parser.parse_args()
    args.max_chunk_bytes = int(args.max_chunk_mb * 1024 * 1024)
    configure_brotli(args.brotli_quality)

    if not args.source.is_dir():
        print(f"[fonts] 来源目录不存在：{args.source}", file=sys.stderr)
        return 1

    if args.pilot:
        patterns: list[str] | None = PILOT_FILES
    elif args.select.strip():
        patterns = [item.strip() for item in args.select.split(",") if item.strip()]
    elif args.all:
        patterns = None
    else:
        parser.error("需要 --pilot / --select / --all 之一")

    sources = collect_sources(args.source, patterns)
    if args.exclude_pilot:
        excluded = {name.lower() for name in PILOT_FILES}
        sources = [path for path in sources if path.name.lower() not in excluded]
    if args.count_only:
        print(len(sources))
        return 0
    if args.offset > 0:
        sources = sources[args.offset :]
    if args.limit > 0:
        sources = sources[: args.limit]
    if not sources:
        print("[fonts] 没有匹配到字体文件", file=sys.stderr)
        return 1

    if args.audit_only:
        return run_audit_only(sources, args, build_base_chars())

    args.out_dir = args.out
    if not args.keep_out and args.out_dir.exists():
        shutil.rmtree(args.out_dir)
    (args.out_dir / "fonts").mkdir(parents=True, exist_ok=True)

    base_chars = build_base_chars()
    print(f"[fonts] 来源 {args.source}，选中 {len(sources)} 个文件，子集字符 {len(base_chars)} 个")

    entries: list[dict] = []
    audits: list[dict] = []
    seen_sha: dict[str, str] = {}
    used_slugs: set[str] = set()
    used_names: set[str] = set()

    for position, path in enumerate(sources, start=1):
        rel_source = str(path.relative_to(args.source))
        file_sha = sha256_of_file(path)
        if file_sha in seen_sha:
            audits.append(
                {
                    "sourceFile": rel_source,
                    "faceIndex": 0,
                    "fileSha256": file_sha,
                    "status": "duplicate",
                    "warnings": [f"与 {seen_sha[file_sha]} 内容完全相同，跳过"],
                }
            )
            continue
        seen_sha[file_sha] = rel_source

        faces = face_count(path)
        print(f"[fonts] ({position}/{len(sources)}) {rel_source} × {faces}")
        for face_index in range(faces):
            try:
                entry, audit = process_face(
                    path, rel_source, face_index, faces, file_sha, base_chars, args, used_slugs, used_names
                )
            except Exception as err:  # noqa: BLE001 - 单个字体失败不阻断整批
                audits.append(
                    {
                        "sourceFile": rel_source,
                        "faceIndex": face_index,
                        "fileSha256": file_sha,
                        "status": "error",
                        "warnings": [f"{type(err).__name__}: {err}"],
                    }
                )
                traceback.print_exc()
                continue
            audits.append(audit)
            if entry is not None:
                entries.append(entry)
                print(
                    f"    → {entry['slug']}  {len(entry['files'])} 块  "
                    f"{entry['bytes'] / 1024:.0f} KB  {entry['metrics']}"
                )

    manifest = {
        "source": str(args.source),
        "generatedAt": __import__("datetime").datetime.now().isoformat(timespec="seconds"),
        "fonts": entries,
    }
    (args.out_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (args.out_dir / "audit.json").write_text(
        json.dumps({"faces": audits}, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    ok = sum(1 for item in audits if item.get("status") == "ok")
    skipped = sum(1 for item in audits if item.get("status") in ("skipped", "duplicate"))
    failed = sum(1 for item in audits if item.get("status") == "error")
    print(
        f"[fonts] 完成：{len(entries)} 款 / {ok} 个 face 正常，跳过 {skipped}，失败 {failed}"
    )
    print(f"[fonts] 清单：{args.out_dir / 'manifest.json'}")
    print(f"[fonts] 审计：{args.out_dir / 'audit.json'}")
    return 0 if entries else 1


if __name__ == "__main__":
    sys.exit(main())

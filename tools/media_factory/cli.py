"""Command-line interface for the media factory.

Usage examples:
  python tools/media.py inventory
  python tools/media.py inventory --search poster
  python tools/media.py inspect public/posters/garden-path-desktop.jpg
  python tools/media.py references
  python tools/media.py quality
  python tools/media.py validate-templates
  python tools/media.py audio-check
  python tools/media.py optimize-images            # dry run
  python tools/media.py optimize-images --apply
  python tools/media.py thumbnails --apply
  python tools/media.py video-thumbnails            # reports ffmpeg status
  python tools/media.py report

Exit codes:
  0  check ran and passed, or command completed
  1  check ran and found blocking issues (broken references, corrupt files, invalid templates)
  2  usage error (argparse)
  3  a required optional dependency is not available for the requested action
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from . import config
from .formats import human_size, pillow_available
from .inventory import build_inventory, inspect_file, search_inventory
from .optimize import generate_thumbnails, optimize_images
from .quality import check_quality
from .references import scan_references
from .report import build_report
from .templates import validate_templates
from .video import ffmpeg_path, video_report, video_thumbnails


def _print_json(data: Any) -> None:
    print(json.dumps(data, indent=2, ensure_ascii=False))


def _cmd_inventory(root: Path, args: argparse.Namespace) -> int:
    dirs = tuple(args.dir) if args.dir else ("public",)
    inventory = build_inventory(root, dirs=dirs)
    items = search_inventory(inventory, args.search or "")
    if args.json:
        payload = dict(inventory)
        payload["items"] = items
        _print_json(payload)
        return 0
    summary = inventory["summary"]
    print("Media inventory")
    print(f"  Files: {summary['total_files']}  Size: {summary['total_human']}")
    for category, bucket in summary["by_category"].items():
        print(f"  {category:<8} {bucket['count']:>4} files  {bucket['size_human']:>10}")
    duplicates = summary["duplicate_groups"]
    print(f"  Duplicate groups: {len(duplicates)}")
    print()
    print("Path | Category | Size | Dimensions | Duration")
    for item in items:
        dims = f"{item['width']}x{item['height']}" if item.get("width") else "-"
        duration = f"{item['duration_s']}s" if item.get("duration_s") is not None else "-"
        print(f"{item['path']} | {item['category']} | {item['size_human']} | {dims} | {duration}")
    return 0


def _cmd_inspect(root: Path, args: argparse.Namespace) -> int:
    try:
        info = inspect_file(root, args.path)
    except FileNotFoundError:
        print(f"File not found: {args.path}", file=sys.stderr)
        return 1
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    _print_json(info)
    return 0


def _cmd_references(root: Path, args: argparse.Namespace) -> int:
    refs = scan_references(root)
    if args.json:
        _print_json(refs)
    else:
        print("Asset references")
        print(f"  Sources scanned: {refs['sources_scanned']}")
        print(f"  Unique references: {refs['total_unique_references']}")
        print(f"  Broken references: {len(refs['broken'])}")
        print(f"  Unreferenced public media: {len(refs['unused_public_assets'])}")
        for broken in refs["broken"]:
            print(f"  BROKEN {broken['reference']}  <- {', '.join(broken['sources'])}")
        for asset in refs["unused_public_assets"]:
            print(f"  UNUSED {asset}")
    return 1 if refs["broken"] else 0


def _cmd_quality(root: Path, args: argparse.Namespace) -> int:
    inventory = build_inventory(root)
    references = scan_references(root)
    templates = validate_templates(root)
    quality = check_quality(inventory, references, templates)
    if args.json:
        _print_json(quality)
    else:
        print("Media quality findings")
        print(f"  Total: {quality['total']}  Blocking: {quality['blocking']}")
        for sev in ("critical", "high", "medium", "low", "info"):
            print(f"  {sev}: {quality['counts'].get(sev, 0)}")
        for finding in quality["findings"]:
            print(f"  [{finding['severity']}] {finding['id']} {finding['category']} {finding['subject']}: {finding['message']}")
    return 1 if quality["blocking"] else 0


def _cmd_validate_templates(root: Path, args: argparse.Namespace) -> int:
    result = validate_templates(root)
    if args.json:
        _print_json(result)
    else:
        print("Template asset validation")
        print(f"  Status: {result['status']}")
        print(f"  Templates: {result['templates_total']} (unique {result['unique_ids']})")
        print(f"  Video assets: {result['video_assets_total']}  Video templates: {result['video_templates_total']}  Image-based: {result['image_based_templates_total']}")
        print(f"  Valid: {result['valid_templates']}  Invalid: {len(result['invalid_templates'])}")
        print(f"  Missing assets: {len(result['missing_assets'])}  Duplicate ids: {len(result['duplicate_ids'])}")
        for miss in result["missing_assets"]:
            print(f"  MISSING {miss['assetId']}.{miss['field']} -> {miss['path']}")
        for tid, issues in result["templates_with_issues"].items():
            print(f"  TEMPLATE {tid}: {'; '.join(issues)}")
    return 1 if result["status"] != "pass" else 0


def _cmd_audio_check(root: Path, args: argparse.Namespace) -> int:
    inventory = build_inventory(root)
    audio = [item for item in inventory["items"] if item["category"] == "audio"]
    corrupt = [item for item in audio if item.get("corrupt")]
    if args.json:
        _print_json({"count": len(audio), "corrupt": len(corrupt), "items": audio})
    else:
        print(f"Audio check: {len(audio)} files, {len(corrupt)} corrupt")
        print("Path | Container | Duration | Bitrate kbps | Sample rate | Channels | Size")
        for item in audio:
            duration = f"{item['duration_s']}s" if item.get("duration_s") is not None else "unknown"
            print(
                f"{item['path']} | {item.get('container')} | {duration} | {item.get('bitrate_kbps') or '-'} | "
                f"{item.get('sample_rate') or '-'} | {item.get('channels') or '-'} | {item['size_human']}"
            )
            if item.get("corrupt"):
                print("  CORRUPT: file could not be read as audio")
    return 1 if corrupt else 0


def _cmd_optimize_images(root: Path, args: argparse.Namespace) -> int:
    if args.apply and not pillow_available():
        print("Pillow is not installed. Create the venv and install pillow, or run without --apply for a dry run.")
        return 3
    result = optimize_images(
        root,
        apply=args.apply,
        only=args.only,
        limit=args.limit,
        output_dir=args.output,
        quality=args.quality,
        max_width=args.max_width,
        progress=(lambda line: print("  " + line)) if args.apply else None,
    )
    if args.json:
        _print_json(result)
        return 0
    print(f"Image optimization ({result['mode']})")
    print(f"  Candidates: {result['candidates']}  Output: {result['output_dir']}")
    print(f"  {result['note']}")
    if result.get("status") == "unavailable":
        print(f"  NOT RUN: {result.get('reason')}")
        return 3
    if not args.apply:
        for item in result["results"]:
            print(f"  DRY RUN {item['source']} ({item['size_human']}) -> {item['planned_output']}")
    else:
        for item in result["results"]:
            if "error" in item:
                print(f"  ERROR {item['source']}: {item['error']}")
                continue
            print(
                f"  OK {item['source']} -> {item['output']}  {item['original_human']} -> {item['output_human']} "
                f"({item['saving_pct']}% smaller)  diff={item['mean_abs_diff_0_255']}/255  source_unchanged={item['source_unchanged']}"
            )
        totals = result["totals"]
        print(
            f"  Total: {totals.get('original_human', '0 B')} -> {totals.get('output_human', '0 B')} ({totals.get('saving_pct', 0)}% smaller)"
        )
    return 0


def _cmd_thumbnails(root: Path, args: argparse.Namespace) -> int:
    if args.apply and not pillow_available():
        print("Pillow is not installed. Create the venv and install pillow, or run without --apply for a dry run.")
        return 3
    result = generate_thumbnails(
        root, apply=args.apply, size=args.size, limit=args.limit, output_dir=args.output
    )
    if args.json:
        _print_json(result)
        return 0
    print(f"Thumbnails ({result['mode']})")
    print(f"  Candidates: {result['candidates']}  Target width: {result['target_width']}  Output: {result['output_dir']}")
    if result.get("status") == "unavailable":
        print(f"  NOT RUN: {result.get('reason')}")
        return 3
    if not args.apply:
        for item in result["results"]:
            print(f"  DRY RUN {item['source']}")
    else:
        for item in result["results"]:
            if "error" in item:
                print(f"  ERROR {item['source']}: {item['error']}")
            else:
                print(f"  OK {item['source']} -> {item['thumbnail']} ({item['width']}x{item['height']}, {human_size(item['bytes'])})")
    return 0


def _cmd_video_thumbnails(root: Path, args: argparse.Namespace) -> int:
    result = video_thumbnails(root, apply=args.apply, limit=args.limit, output_dir=args.output, at_seconds=args.at, width=args.width)
    if args.json:
        _print_json(result)
    else:
        print(f"Video thumbnails ({result['mode']})")
        print(f"  Candidates: {result['candidates']}  Output: {result['output_dir']}")
        if result.get("status") == "unavailable":
            print(f"  NOT RUN: {result.get('reason')}")
        elif not args.apply:
            for path in result["videos"]:
                print(f"  DRY RUN {path}")
        else:
            for item in result["results"]:
                if "error" in item:
                    print(f"  ERROR {item['source']}: {item['error']}")
                else:
                    print(f"  OK {item['source']} -> {item['thumbnail']} ({human_size(item['bytes'])})")
    if result.get("status") == "unavailable":
        return 3
    return 0


def _cmd_video_report(root: Path, args: argparse.Namespace) -> int:
    report = video_report(root)
    _print_json(report)
    return 0


def _cmd_report(root: Path, args: argparse.Namespace) -> int:
    result = build_report(root, write=not args.no_write)
    report = result["report"]
    quality = result["quality"]
    if args.json:
        _print_json(report)
        return 1 if quality["blocking"] else 0
    inv = report["inventory"]
    refs = report["references"]
    tpl = report["templates"]
    print("Media factory report")
    print(f"  Inventory: {inv['total_files']} files, {inv['total_human']}")
    print(f"  References: {refs['total_unique_references']} unique, {len(refs['broken'])} broken, {len(refs['unused_public_assets'])} unreferenced")
    print(f"  Templates: {tpl['status']} — {tpl['valid_templates']}/{tpl['templates_total']} valid, {len(tpl['missing_assets'])} missing assets")
    print(f"  Quality: {quality['total']} findings, {quality['blocking']} blocking")
    if result["written_to"]:
        print(f"  Reports written to: {result['written_to']}")
    return 1 if quality["blocking"] else 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="python tools/media.py",
        description="Python media factory for Digital Invitation Studio. Reports real findings only.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("inventory", help="Scan media files and print the inventory.")
    p.add_argument("--search", help="Filter by path, category, format or container.")
    p.add_argument("--dir", action="append", help="Directory to scan, relative to repo root (default: public).")
    p.add_argument("--json", action="store_true", help="Print JSON.")
    p.set_defaults(func=_cmd_inventory)

    p = sub.add_parser("inspect", help="Probe one file.")
    p.add_argument("path", help="Path relative to the repository root.")
    p.set_defaults(func=_cmd_inspect)

    p = sub.add_parser("references", help="Find broken and unreferenced assets.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=_cmd_references)

    p = sub.add_parser("quality", help="Run automatic media quality checks.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=_cmd_quality)

    p = sub.add_parser("validate-templates", help="Match templates with their media assets.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=_cmd_validate_templates)

    p = sub.add_parser("audio-check", help="Read audio metadata and validate files.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=_cmd_audio_check)

    p = sub.add_parser("optimize-images", help="Convert images to WebP in a separate output folder (dry run by default).")
    p.add_argument("--apply", action="store_true", help="Write WebP files. Sources are never overwritten.")
    p.add_argument("--only", action="append", help="Limit to a repo-relative image path. Repeatable.")
    p.add_argument("--limit", type=int, help="Process at most N images.")
    p.add_argument("--output", help="Output directory (default: reports/media-factory/optimized).")
    p.add_argument("--quality", type=int, default=config.OPTIMIZE_QUALITY, help="WebP quality 1-100.")
    p.add_argument("--max-width", type=int, default=config.OPTIMIZE_MAX_WIDTH, help="Resize only wider images.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=_cmd_optimize_images)

    p = sub.add_parser("thumbnails", help="Generate WebP thumbnails in a separate output folder (dry run by default).")
    p.add_argument("--apply", action="store_true")
    p.add_argument("--size", type=int, default=config.THUMBNAIL_WIDTH)
    p.add_argument("--limit", type=int)
    p.add_argument("--output", help="Output directory (default: reports/media-factory/thumbnails).")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=_cmd_thumbnails)

    p = sub.add_parser("video-thumbnails", help="Extract poster frames with ffmpeg (dry run by default).")
    p.add_argument("--apply", action="store_true")
    p.add_argument("--limit", type=int)
    p.add_argument("--output", help="Output directory (default: reports/media-factory/video-thumbnails).")
    p.add_argument("--at", type=float, default=0.5, help="Seek time in seconds.")
    p.add_argument("--width", type=int, default=640)
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=_cmd_video_thumbnails)

    p = sub.add_parser("video-report", help="Print video metadata found by the stdlib parser.")
    p.set_defaults(func=_cmd_video_report)

    p = sub.add_parser("report", help="Run all read-only checks and write JSON + Markdown reports.")
    p.add_argument("--json", action="store_true")
    p.add_argument("--no-write", action="store_true", help="Print the summary without writing reports/.")
    p.set_defaults(func=_cmd_report)

    return parser


def main(argv: list[str] | None = None, root: Path | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    repo = root or config.repo_root()
    return int(args.func(repo, args))

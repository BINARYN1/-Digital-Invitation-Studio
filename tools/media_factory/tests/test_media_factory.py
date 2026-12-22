"""Tests for the Python media factory.

Run from the repository root:
  python -m unittest discover -s tools/media_factory/tests -v
  .venv-media/Scripts/python.exe -m unittest discover -s tools/media_factory/tests -v

Tests use temporary directories only. They never modify project assets.
"""
from __future__ import annotations

import json
import struct
import sys
import tempfile
import unittest
import wave
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TOOLS = ROOT / "tools"
if str(TOOLS) not in sys.path:
    sys.path.insert(0, str(TOOLS))

from media_factory.formats import (  # noqa: E402
    _image_dimensions_stdlib,
    _probe_mp3,
    human_size,
    pillow_available,
    probe_audio,
    probe_image,
    probe_video,
    sha256_file,
)
from media_factory.inventory import build_inventory, search_inventory  # noqa: E402
from media_factory.optimize import generate_thumbnails, optimize_images  # noqa: E402
from media_factory.quality import check_quality  # noqa: E402
from media_factory.references import scan_references  # noqa: E402
from media_factory.templates import validate_templates  # noqa: E402
from media_factory.video import ffmpeg_path, video_thumbnails  # noqa: E402

HAS_PILLOW = pillow_available()


# ---------------------------------------------------------------------------
# Synthetic fixtures (written to temporary directories only)
# ---------------------------------------------------------------------------


def make_png(width: int, height: int, rgb: tuple[int, int, int] = (200, 100, 50)) -> bytes:
    raw = b"".join(b"\x00" + bytes(rgb) * width for _ in range(height))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(raw))
        + chunk(b"IEND", b"")
    )


def _box(typ: bytes, payload: bytes) -> bytes:
    return struct.pack(">I", 8 + len(payload)) + typ + payload


def make_mp4(width: int = 1280, height: int = 720, duration: float = 2.0, timescale: int = 1000) -> bytes:
    mvhd_payload = (
        bytes(4)
        + struct.pack(">IIII", 0, 0, timescale, int(duration * timescale))
        + bytes(80)
    )
    tkhd_payload = bytearray(84)
    struct.pack_into(">II", tkhd_payload, 76, width << 16, height << 16)
    trak = _box(b"trak", _box(b"tkhd", bytes(tkhd_payload)))
    moov = _box(b"moov", _box(b"mvhd", mvhd_payload) + trak)
    ftyp = _box(b"ftyp", b"isom" + struct.pack(">I", 0) + b"isomiso2mp41")
    return ftyp + moov


def write(tmp: Path, rel: str, data: bytes) -> Path:
    path = tmp / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return path


def make_template_fixture(tmp: Path, with_poster: bool = True) -> None:
    write(
        tmp,
        "src/lib/templates/sitemap-paths.json",
        json.dumps(
            {
                "categories": ["nikoh"],
                "templates": ["video-wedding-1", "minimal-1"],
            }
        ).encode("utf-8"),
    )
    write(tmp, "src/lib/templates/catalog.ts", b"export const CATEGORIES = [{ id: 'nikoh' }];\n")
    write(
        tmp,
        "src/lib/video-mapping.ts",
        b"""
export const VIDEO_ASSETS: Record<string, unknown> = {
  swanGarden: {
    id: 'swanGarden',
    name: 'Swann Garden',
    desktopSrc: '/media/phones/phone1.mp4',
    mobileSrc: '/media/phones/phone1.mp4',
    desktopPoster: '/posters/swann-garden.jpg',
    mobilePoster: '/posters/swann-garden.jpg',
  },
};

const CONFIG_LIST = [
  cfg('video-wedding-1', 'swanGarden', 'botanical', 'arch', 'soft', 'below', 'ambient'),
];
""",
    )
    write(tmp, "public/media/phones/phone1.mp4", make_mp4(720, 1280, 3.0))
    if with_poster:
        write(tmp, "public/posters/swann-garden.jpg", make_png(720, 1280))


class FormatTests(unittest.TestCase):
    def test_human_size(self) -> None:
        self.assertEqual(human_size(512), "512 B")
        self.assertEqual(human_size(2048), "2.0 KB")
        self.assertEqual(human_size(5 * 1024 * 1024), "5.0 MB")

    def test_sha256_file(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            path = write(Path(td), "a.bin", b"hello")
            self.assertEqual(
                sha256_file(path),
                "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
            )

    def test_stdlib_png_dimensions(self) -> None:
        dims = _image_dimensions_stdlib(make_png(64, 48))
        self.assertEqual(dims, (64, 48, "PNG"))

    def test_probe_png(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            path = write(Path(td), "a.png", make_png(64, 48))
            meta = probe_image(path)
            self.assertFalse(meta["corrupt"])
            self.assertEqual((meta["width"], meta["height"]), (64, 48))

    def test_probe_garbage_image_is_corrupt(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            path = write(Path(td), "bad.jpg", b"this is not an image at all")
            meta = probe_image(path)
            self.assertTrue(meta["corrupt"])
            self.assertIsNone(meta["width"])

    def test_probe_mp4_metadata(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            path = write(Path(td), "clip.mp4", make_mp4(1280, 720, 2.5))
            meta = probe_video(path)
            self.assertFalse(meta["corrupt"])
            self.assertEqual(meta["container"], "mp4")
            self.assertEqual((meta["width"], meta["height"]), (1280, 720))
            self.assertAlmostEqual(meta["duration_s"], 2.5, places=2)

    def test_probe_webm_container(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            path = write(Path(td), "clip.webm", b"\x1aE\xdf\xa3" + bytes(64))
            meta = probe_video(path)
            self.assertFalse(meta["corrupt"])
            self.assertEqual(meta["container"], "webm")
            self.assertIsNone(meta["width"])

    def test_probe_garbage_video_is_corrupt(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            path = write(Path(td), "bad.mp4", b"not a video")
            self.assertTrue(probe_video(path)["corrupt"])

    def test_probe_wav_duration(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            path = Path(td) / "tone.wav"
            with wave.open(str(path), "wb") as wav:
                wav.setnchannels(1)
                wav.setsampwidth(2)
                wav.setframerate(8000)
                wav.writeframes(b"\x00\x00" * 4000)
            meta = probe_audio(path)
            self.assertEqual(meta["container"], "wav")
            self.assertFalse(meta["corrupt"])
            self.assertAlmostEqual(meta["duration_s"], 0.5, places=2)

    def test_mp3_frame_header(self) -> None:
        # MPEG1 Layer III, 128 kbps, 44100 Hz, stereo frame header.
        data = b"\xff\xfb\x90\x00" + bytes(41600 - 4)
        meta = _probe_mp3(data)
        self.assertFalse(meta["corrupt"])
        self.assertEqual(meta["bitrate_kbps"], 128)
        self.assertEqual(meta["sample_rate"], 44100)
        self.assertEqual(meta["channels"], 2)
        self.assertAlmostEqual(meta["duration_s"], 2.6, places=1)

    def test_audio_garbage_is_corrupt(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            path = write(Path(td), "bad.mp3", b"definitely not audio")
            self.assertTrue(probe_audio(path)["corrupt"])


class InventoryTests(unittest.TestCase):
    def test_inventory_detects_duplicates_and_search(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            png = make_png(32, 24)
            write(root, "public/images/a.png", png)
            write(root, "public/images/copy-of-a.png", png)
            write(root, "public/images/other.png", make_png(32, 24, (10, 20, 30)))
            write(root, "public/audio/note.txt", b"not media")
            inv = build_inventory(root)
            self.assertEqual(inv["summary"]["total_files"], 3)
            self.assertEqual(len(inv["summary"]["duplicate_groups"]), 1)
            self.assertEqual(
                inv["summary"]["duplicate_groups"][0],
                ["public/images/a.png", "public/images/copy-of-a.png"],
            )
            self.assertEqual([i["path"] for i in search_inventory(inv, "copy")], ["public/images/copy-of-a.png"])
            self.assertEqual(len(search_inventory(inv, "image")), 3)

    def test_inventory_reads_video_and_audio(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            write(root, "public/media/clip.mp4", make_mp4(640, 360, 4.0))
            write(root, "public/audio/tone.wav", b"")
            audio_path = root / "public/audio/real.wav"
            with wave.open(str(audio_path), "wb") as wav:
                wav.setnchannels(1)
                wav.setsampwidth(2)
                wav.setframerate(8000)
                wav.writeframes(b"\x00\x00" * 800)
            inv = build_inventory(root)
            by_path = {i["path"]: i for i in inv["items"]}
            self.assertEqual(by_path["public/media/clip.mp4"]["width"], 640)
            self.assertAlmostEqual(by_path["public/media/clip.mp4"]["duration_s"], 4.0, places=2)
            self.assertAlmostEqual(by_path["public/audio/real.wav"]["duration_s"], 0.1, places=2)
            self.assertTrue(by_path["public/audio/tone.wav"]["corrupt"])


class ReferenceTests(unittest.TestCase):
    def test_broken_and_unused_assets(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            write(root, "public/images/ok.png", make_png(16, 16))
            write(root, "public/images/unused.png", make_png(16, 16, (1, 2, 3)))
            write(
                root,
                "src/App.tsx",
                b"const a = '/images/ok.png';\nconst b = '/images/missing.jpg';\n",
            )
            refs = scan_references(root)
            self.assertEqual(len(refs["broken"]), 1)
            self.assertEqual(refs["broken"][0]["reference"], "/images/missing.jpg")
            self.assertEqual(refs["unused_public_assets"], ["/images/unused.png"])


class TemplateValidationTests(unittest.TestCase):
    def test_valid_fixture_passes(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_template_fixture(root)
            result = validate_templates(root)
            self.assertEqual(result["status"], "pass")
            self.assertEqual(result["templates_total"], 2)
            self.assertEqual(result["unique_ids"], 2)
            self.assertEqual(result["video_templates_total"], 1)
            self.assertEqual(result["image_based_templates_total"], 1)
            self.assertEqual(result["valid_templates"], 2)
            self.assertEqual(result["missing_assets"], [])

    def test_missing_poster_is_reported_per_template(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_template_fixture(root, with_poster=False)
            result = validate_templates(root)
            self.assertEqual(result["status"], "fail")
            self.assertEqual(len(result["missing_assets"]), 2)  # desktop + mobile poster
            self.assertIn("video-wedding-1", result["templates_with_issues"])
            self.assertEqual(result["invalid_templates"], ["video-wedding-1"])
            self.assertEqual(result["valid_templates"], 1)

    def test_duplicate_id_and_unknown_video_ref(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_template_fixture(root)
            write(
                root,
                "src/lib/templates/sitemap-paths.json",
                json.dumps(
                    {
                        "categories": ["nikoh", "ghost-category"],
                        "templates": ["video-wedding-1", "video-wedding-1", "minimal-1"],
                    }
                ).encode("utf-8"),
            )
            mapping = (root / "src/lib/video-mapping.ts").read_text(encoding="utf-8")
            mapping += "\ncfg('unknown-template', 'missingAsset', 'minimal', 'full', 'none', 'below', 'ambient');\n"
            write(root, "src/lib/video-mapping.ts", mapping.encode("utf-8"))
            result = validate_templates(root)
            self.assertEqual(result["status"], "fail")
            self.assertEqual(result["duplicate_ids"], ["video-wedding-1"])
            self.assertEqual(result["unknown_categories"], ["ghost-category"])
            self.assertEqual(result["unknown_video_templates"], ["unknown-template"])
            self.assertEqual(result["unknown_video_assets"], ["missingAsset"])


class QualityTests(unittest.TestCase):
    def test_corrupt_and_broken_assets_are_high(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            write(root, "public/images/bad.jpg", b"broken file")
            write(root, "src/App.tsx", b"const a = '/images/bad.jpg'; const b = '/images/none.png';\n")
            inv = build_inventory(root)
            refs = scan_references(root)
            tpl = validate_templates(root)
            quality = check_quality(inv, refs, tpl)
            self.assertGreaterEqual(quality["counts"]["high"], 2)
            self.assertGreaterEqual(quality["blocking"], 2)
            categories = {f["category"] for f in quality["findings"]}
            self.assertIn("integrity", categories)
            self.assertIn("references", categories)

    def test_poster_vs_video_width_rule(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_template_fixture(root)
            # Poster is 720 wide, source video is 720 wide -> no poster finding.
            quality = check_quality(build_inventory(root), scan_references(root), validate_templates(root))
            poster_findings = [f for f in quality["findings"] if "/posters/" in f["subject"]]
            self.assertEqual(poster_findings, [])
            # Replace source with a wider video -> poster is now narrower than source.
            write(root, "public/media/phones/phone1.mp4", make_mp4(1080, 1920, 3.0))
            quality2 = check_quality(build_inventory(root), scan_references(root), validate_templates(root))
            self.assertTrue(any(
                f["severity"] == "low" and "/posters/" in f["subject"] for f in quality2["findings"]
            ))

    def test_large_video_is_medium(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            # Sparse-looking large garbage MP4 header is fine for size check.
            write(root, "public/media/big.mp4", make_mp4() + bytes(9 * 1024 * 1024))
            quality = check_quality(build_inventory(root), scan_references(root), validate_templates(root))
            self.assertTrue(any(
                f["category"] == "size" and f["severity"] == "medium" for f in quality["findings"]
            ))


class OptimizeTests(unittest.TestCase):
    def test_dry_run_writes_nothing(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            write(root, "public/images/photo.png", make_png(80, 60))
            result = optimize_images(root, apply=False)
            self.assertEqual(result["candidates"], 1)
            self.assertEqual(result["mode"], "dry-run")
            self.assertTrue(result["results"][0]["planned_output"].endswith("photo.webp"))
            self.assertFalse((root / "reports").exists())

    @unittest.skipUnless(HAS_PILLOW, "Pillow is not installed in this Python environment")
    def test_optimize_preserves_source_and_writes_webp(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            src = write(root, "public/images/photo.png", make_png(120, 90))
            before = sha256_file(src)
            result = optimize_images(root, apply=True)
            self.assertEqual(result["status"], "done")
            record = result["results"][0]
            self.assertTrue(record["source_unchanged"])
            self.assertEqual(sha256_file(src), before)
            out = root / record["output"]
            self.assertTrue(out.exists())
            self.assertEqual(out.suffix, ".webp")
            self.assertGreater(record["output_bytes"], 0)
            self.assertGreaterEqual(record["mean_abs_diff_0_255"], 0)

    @unittest.skipUnless(HAS_PILLOW, "Pillow is not installed in this Python environment")
    def test_optimize_resizes_only_down(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            write(root, "public/images/wide.png", make_png(400, 200))
            result = optimize_images(root, apply=True, max_width=100)
            record = result["results"][0]
            self.assertEqual(record["output_size"], (100, 50))

    @unittest.skipUnless(HAS_PILLOW, "Pillow is not installed in this Python environment")
    def test_thumbnails_keep_aspect_ratio(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            write(root, "public/images/wide.png", make_png(400, 200))
            result = generate_thumbnails(root, apply=True, size=40)
            record = result["results"][0]
            self.assertEqual((record["width"], record["height"]), (40, 20))
            self.assertTrue((root / record["thumbnail"]).exists())


class VideoTests(unittest.TestCase):
    def test_video_thumbnails_without_ffmpeg_reports_unavailable(self) -> None:
        if ffmpeg_path() is not None:
            self.skipTest("ffmpeg is installed; the unavailable path cannot be tested here")
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            write(root, "public/media/clip.mp4", make_mp4(640, 360, 1.0))
            result = video_thumbnails(root, apply=True)
            self.assertEqual(result["status"], "unavailable")
            self.assertFalse(result["ffmpeg_available"])
            self.assertFalse((root / "reports").exists())


class RealRepoIntegrationTests(unittest.TestCase):
    """Read-only checks against the real repository data."""

    def test_real_templates_are_unique_and_complete(self) -> None:
        result = validate_templates(ROOT)
        self.assertGreater(result["templates_total"], 100)
        self.assertEqual(result["unique_ids"], result["templates_total"])
        self.assertEqual(result["duplicate_ids"], [])
        self.assertEqual(result["missing_assets"], [])
        self.assertEqual(result["status"], "pass")

    def test_real_inventory_finds_media(self) -> None:
        inv = build_inventory(ROOT)
        self.assertGreater(inv["summary"]["total_files"], 10)
        self.assertIn("image", inv["summary"]["by_category"])
        self.assertIn("video", inv["summary"]["by_category"])
        self.assertIn("audio", inv["summary"]["by_category"])


if __name__ == "__main__":
    unittest.main()

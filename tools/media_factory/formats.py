"""Low-level media probing.

Pillow is used when it is installed (the media factory virtual environment).
A small pure-stdlib fallback reads PNG, JPEG, GIF, WebP and BMP dimensions so
the core inventory still works without third-party packages.
"""
from __future__ import annotations

import hashlib
import struct
import wave
from pathlib import Path
from typing import Any

# Keep memory bounded on limited hardware.
MAX_READ_BYTES = 64 * 1024 * 1024


def human_size(n: int) -> str:
    value = float(n)
    for unit in ("B", "KB", "MB", "GB"):
        if value < 1024 or unit == "GB":
            return f"{value:.0f} {unit}" if unit == "B" else f"{value:.1f} {unit}"
        value /= 1024
    return f"{n} B"


def sha256_file(path: Path, chunk_size: int = 1024 * 1024) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        while True:
            chunk = fh.read(chunk_size)
            if not chunk:
                break
            digest.update(chunk)
    return digest.hexdigest()


# ---------------------------------------------------------------------------
# Images
# ---------------------------------------------------------------------------


def _jpeg_dimensions(data: bytes) -> tuple[int, int] | None:
    i, n = 2, len(data)
    sof_markers = {
        0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
        0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF,
    }
    while i + 9 < n:
        if data[i] != 0xFF:
            i += 1
            continue
        marker = data[i + 1]
        if marker in (0xD8, 0xD9, 0x01) or 0xD0 <= marker <= 0xD7:
            i += 2
            continue
        if marker == 0xFF:
            i += 1
            continue
        seg_len = struct.unpack(">H", data[i + 2:i + 4])[0]
        if marker in sof_markers:
            height, width = struct.unpack(">HH", data[i + 5:i + 9])
            return width, height
        if seg_len < 2:
            break
        i += 2 + seg_len
    return None


def _image_dimensions_stdlib(data: bytes) -> tuple[int, int, str] | None:
    if data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) >= 24:
        width, height = struct.unpack(">II", data[16:24])
        return width, height, "PNG"
    if data[:6] in (b"GIF87a", b"GIF89a") and len(data) >= 10:
        width, height = struct.unpack("<HH", data[6:10])
        return width, height, "GIF"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP" and len(data) >= 30:
        chunk = data[12:16]
        if chunk == b"VP8X":
            width = 1 + int.from_bytes(data[24:27], "little")
            height = 1 + int.from_bytes(data[27:30], "little")
            return width, height, "WEBP"
        if chunk == b"VP8 ":
            width = struct.unpack("<H", data[26:28])[0] & 0x3FFF
            height = struct.unpack("<H", data[28:30])[0] & 0x3FFF
            return width, height, "WEBP"
        if chunk == b"VP8L" and len(data) >= 25:
            bits = int.from_bytes(data[21:25], "little")
            width = (bits & 0x3FFF) + 1
            height = ((bits >> 14) & 0x3FFF) + 1
            return width, height, "WEBP"
    if data[:4] in (b"MM\x00*", b"II*\x00"):
        return None
    if data[:2] == b"BM" and len(data) >= 26:
        width, height = struct.unpack("<ii", data[18:26])
        return abs(width), abs(height), "BMP"
    if len(data) >= 12 and data[4:8] == b"ftyp":
        # HEIC/AVIF share the ISO base media container. Without Pillow the
        # dimensions are not parsed here.
        return None
    return None


def _pillow_modules():
    try:
        from PIL import Image, ImageChops, ImageStat  # type: ignore
        return Image, ImageChops, ImageStat
    except Exception:
        return None


def pillow_available() -> bool:
    return _pillow_modules() is not None


def _has_alpha(mode: str, info: Any = None) -> bool:
    if mode in ("RGBA", "LA", "PA"):
        return True
    if mode == "P" and isinstance(info, dict) and "transparency" in info:
        return True
    return False


def probe_image(path: Path) -> dict[str, Any]:
    result: dict[str, Any] = {
        "format": None,
        "width": None,
        "height": None,
        "has_alpha": None,
        "corrupt": False,
        "probe": None,
    }
    mods = _pillow_modules()
    if mods is not None:
        Image, _, _ = mods
        try:
            with Image.open(path) as im:
                im.load()
                result.update(
                    format=(im.format or "").lower() or None,
                    width=im.width,
                    height=im.height,
                    has_alpha=_has_alpha(im.mode, im.info),
                    probe="pillow",
                )
            return result
        except Exception:
            result["corrupt"] = True
            result["probe"] = "pillow"
            return result

    try:
        with path.open("rb") as fh:
            head = fh.read(64 * 1024)
    except OSError:
        result["corrupt"] = True
        result["probe"] = "stdlib"
        return result

    dims = _image_dimensions_stdlib(head)
    if dims is None:
        result["corrupt"] = True
        result["probe"] = "stdlib"
        return result
    width, height, fmt = dims
    result.update(width=width, height=height, format=fmt.lower(), probe="stdlib")
    return result


# ---------------------------------------------------------------------------
# MP4 / video
# ---------------------------------------------------------------------------


def _iter_boxes(data: bytes, start: int, end: int):
    i = start
    while i + 8 <= end:
        size = struct.unpack(">I", data[i:i + 4])[0]
        typ = data[i + 4:i + 8].decode("latin1")
        header = 8
        if size == 1:
            if i + 16 > end:
                return
            size = struct.unpack(">Q", data[i + 8:i + 16])[0]
            header = 16
        elif size == 0:
            size = end - i
        if size < header or i + size > end:
            return
        yield typ, i + header, i + size
        i += size


def _mp4_meta_from_bytes(data: bytes) -> dict[str, Any]:
    out: dict[str, Any] = {"duration_s": None, "width": None, "height": None, "container": "mp4"}
    moov = None
    for typ, s, e in _iter_boxes(data, 0, len(data)):
        if typ == "moov":
            moov = (s, e)
            break
    if moov is None:
        return out
    s, e = moov
    for typ, cs, ce in _iter_boxes(data, s, e):
        if typ == "mvhd":
            p = data[cs:ce]
            if len(p) >= 20:
                if p[0] == 1 and len(p) >= 32:
                    timescale, duration = struct.unpack(">IQ", p[20:32])
                else:
                    timescale, duration = struct.unpack(">II", p[12:20])
                if timescale:
                    out["duration_s"] = round(duration / timescale, 2)
        elif typ == "trak":
            for t2, ts, te in _iter_boxes(data, cs, ce):
                if t2 == "tkhd":
                    p = data[ts:te]
                    offset = 84 if (p and p[0] == 1) else 76
                    if len(p) >= offset + 8:
                        w, h = struct.unpack(">II", p[offset:offset + 8])
                        w >>= 16
                        h >>= 16
                        if w and h and (
                            out["width"] is None or w * h > out["width"] * out["height"]
                        ):
                            out["width"], out["height"] = w, h
    return out


def probe_video(path: Path) -> dict[str, Any]:
    result: dict[str, Any] = {
        "container": None,
        "width": None,
        "height": None,
        "duration_s": None,
        "frame_rate": None,
        "corrupt": False,
        "probe": "stdlib",
    }
    try:
        size = path.stat().st_size
    except OSError:
        result["corrupt"] = True
        return result
    if size == 0:
        result["corrupt"] = True
        return result
    if size > MAX_READ_BYTES:
        result["note"] = "File is larger than 64 MB; metadata skipped to keep memory low."
        return result
    try:
        data = path.read_bytes()
    except OSError:
        result["corrupt"] = True
        return result
    if len(data) >= 12 and data[4:8] == b"ftyp":
        result.update(_mp4_meta_from_bytes(data))
    elif data[:4] == b"\x1aE\xdf\xa3":
        result["container"] = "webm"
        result["note"] = "WebM (EBML) metadata is not parsed by this tool; use ffprobe when available."
    elif data[:4] == b"OggS":
        result["container"] = "ogg"
    else:
        result["corrupt"] = True
    return result


# ---------------------------------------------------------------------------
# Audio
# ---------------------------------------------------------------------------

_MP3_BITRATES_V1_L3 = (0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0)
_MP3_BITRATES_V2_L3 = (0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0)
_MP3_SAMPLE_RATES = {
    3: (44100, 48000, 32000),
    2: (22050, 24000, 16000),
    0: (11025, 12000, 8000),
}


def _decode_id3_text(payload: bytes) -> str:
    if not payload:
        return ""
    encoding = payload[0]
    raw = payload[1:]
    try:
        if encoding == 0:
            return raw.decode("latin-1", errors="replace").strip("\x00 ").strip()
        if encoding == 1:
            return raw.decode("utf-16", errors="replace").strip("\x00 ").strip()
        if encoding == 2:
            return raw.decode("utf-16-be", errors="replace").strip("\x00 ").strip()
        return raw.decode("utf-8", errors="replace").strip("\x00 ").strip()
    except Exception:
        return ""


def _parse_id3v2(data: bytes) -> tuple[int, dict[str, str]]:
    tags: dict[str, str] = {}
    if len(data) < 10 or data[:3] != b"ID3":
        return 0, tags
    size = (
        ((data[6] & 0x7F) << 21)
        | ((data[7] & 0x7F) << 14)
        | ((data[8] & 0x7F) << 7)
        | (data[9] & 0x7F)
    )
    total = 10 + size
    version = data[3]
    pos = 10
    end = min(total, len(data))
    wanted = {b"TIT2": "title", b"TPE1": "artist", b"TALB": "album"}
    while pos + 10 <= end:
        frame_id = data[pos:pos + 4]
        if frame_id == b"\x00\x00\x00\x00":
            break
        if version == 4:
            frame_size = (
                ((data[pos + 4] & 0x7F) << 21)
                | ((data[pos + 5] & 0x7F) << 14)
                | ((data[pos + 6] & 0x7F) << 7)
                | (data[pos + 7] & 0x7F)
            )
        else:
            frame_size = struct.unpack(">I", data[pos + 4:pos + 8])[0]
        if frame_size <= 0 or pos + 10 + frame_size > end:
            break
        if frame_id in wanted:
            text = _decode_id3_text(data[pos + 10:pos + 10 + frame_size])
            if text:
                tags[wanted[frame_id]] = text[:200]
        pos += 10 + frame_size
    return total, tags


def _probe_mp3(data: bytes) -> dict[str, Any]:
    out: dict[str, Any] = {
        "container": "mp3",
        "duration_s": None,
        "bitrate_kbps": None,
        "sample_rate": None,
        "channels": None,
        "tags": {},
        "corrupt": True,
        "probe": "stdlib",
    }
    start, tags = _parse_id3v2(data)
    out["tags"] = tags
    tail = 128 if len(data) > 128 and data[-128:-125] == b"TAG" else 0
    audio_end = len(data) - tail
    scan_end = min(audio_end, start + 8192)
    frame = None
    for i in range(start, max(scan_end - 4, start)):
        if data[i] == 0xFF and (data[i + 1] & 0xE0) == 0xE0:
            frame = i
            break
    if frame is None:
        return out
    b1, b2, b3 = data[frame + 1], data[frame + 2], data[frame + 3]
    version_bits = (b1 >> 3) & 0x03
    layer_bits = (b1 >> 1) & 0x03
    bitrate_idx = (b2 >> 4) & 0x0F
    sr_idx = (b2 >> 2) & 0x03
    if layer_bits != 1 or version_bits not in (3, 2, 0) or sr_idx == 3:
        return out
    table = _MP3_BITRATES_V1_L3 if version_bits == 3 else _MP3_BITRATES_V2_L3
    bitrate = table[bitrate_idx]
    sample_rate = _MP3_SAMPLE_RATES[version_bits][sr_idx]
    if bitrate <= 0 or sample_rate <= 0:
        return out
    channels = 1 if ((b3 >> 6) & 0x03) == 3 else 2
    audio_bytes = audio_end - start
    out.update(
        duration_s=round(audio_bytes * 8 / (bitrate * 1000), 2),
        bitrate_kbps=bitrate,
        sample_rate=sample_rate,
        channels=channels,
        corrupt=False,
    )
    return out


def probe_audio(path: Path) -> dict[str, Any]:
    out: dict[str, Any] = {
        "container": None,
        "duration_s": None,
        "bitrate_kbps": None,
        "sample_rate": None,
        "channels": None,
        "tags": {},
        "corrupt": False,
        "probe": "stdlib",
    }
    try:
        size = path.stat().st_size
    except OSError:
        out["corrupt"] = True
        return out
    if size == 0:
        out["corrupt"] = True
        return out
    if size > MAX_READ_BYTES:
        out["note"] = "File is larger than 64 MB; metadata skipped to keep memory low."
        return out
    try:
        data = path.read_bytes()
    except OSError:
        out["corrupt"] = True
        return out

    if data[:4] == b"RIFF" and len(data) >= 12 and data[8:12] == b"WAVE":
        out["container"] = "wav"
        try:
            with wave.open(str(path), "rb") as wav:
                rate = wav.getframerate()
                out.update(
                    sample_rate=rate,
                    channels=wav.getnchannels(),
                    duration_s=round(wav.getnframes() / rate, 2) if rate else None,
                    bitrate_kbps=round(wav.getframerate() * wav.getnchannels() * wav.getsampwidth() * 8 / 1000),
                )
        except Exception:
            out["corrupt"] = True
        return out

    if data[:4] == b"OggS":
        out["container"] = "ogg"
        return out

    if len(data) >= 12 and data[4:8] == b"ftyp":
        out["container"] = "m4a"
        meta = _mp4_meta_from_bytes(data)
        out["duration_s"] = meta.get("duration_s")
        return out

    if path.suffix.lower() == ".mp3" or data[:3] == b"ID3":
        return _probe_mp3(data)

    if data[:2] == b"\xff\xf1" or data[:2] == b"\xff\xf9":
        out["container"] = "aac"
        return out

    out["corrupt"] = True
    return out

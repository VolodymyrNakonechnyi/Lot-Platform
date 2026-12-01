"""Minimal builder and PNG renderer for Pencil .pen documents (frames, rectangles, text, triangle arrow heads)."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

FONT = "Inter"
COLORS = {
    "bg": "#FFFFFF", "card": "#F5F7FA", "stroke": "#D0D7DE", "text": "#1B1F24", "muted": "#57606A", "primary": "#1F6FEB",
    "draft": "#9E9E9E", "pending": "#F9A825", "published": "#2E7D32", "reserved": "#1565C0", "sold": "#6A1B9A",
    "rejected": "#C62828", "blocked": "#C62828", "expired": "#616161", "cancelled": "#616161",
    "critical": "#B3261E", "high": "#E8710A", "medium": "#C9A400", "low": "#2E7D32",
}


class Doc:
    def __init__(self) -> None:
        self.children: list[dict] = []
        self._n = 0

    def _id(self, hint: str) -> str:
        self._n += 1
        return hashlib.sha1(f"{hint}:{self._n}".encode()).hexdigest()[:6]

    def frame(self, name: str, x: int, y: int, w: int, h: int, fill: str = COLORS["bg"]) -> "Frame":
        node = {"type": "frame", "id": self._id(name), "x": x, "y": y, "name": name, "clip": True, "width": w, "height": h,
                "fill": fill, "layout": "none", "children": []}
        self.children.append(node)
        return Frame(self, node)

    def save(self, path: Path) -> Path:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps({"version": "2.11", "children": self.children}, ensure_ascii=False, indent=2), encoding="utf-8")
        return path


class Frame:
    def __init__(self, doc: Doc, node: dict) -> None:
        self.doc, self.node = doc, node

    def _add(self, node: dict) -> dict:
        self.node["children"].append(node)
        return node

    def rect(self, x, y, w, h, fill=COLORS["card"], stroke=COLORS["stroke"], radius=8, thickness=1.5):
        node = {"type": "rectangle", "id": self.doc._id("r"), "x": x, "y": y, "fill": fill, "width": w, "height": h, "cornerRadius": radius}
        if stroke:
            node["stroke"] = {"align": "inside", "thickness": thickness, "fill": stroke}
        return self._add(node)

    def text(self, x, y, content, size=14, weight="normal", fill=COLORS["text"]):
        return self._add({"type": "text", "id": self.doc._id("t"), "x": x, "y": y, "fill": fill, "content": content,
                          "fontFamily": FONT, "fontSize": size, "fontWeight": weight})

    def box(self, x, y, w, h, title, body="", fill=COLORS["card"], stroke=COLORS["stroke"], title_fill=COLORS["text"], size=16):
        self.rect(x, y, w, h, fill, stroke)
        self.text(x + 14, y + 12, title, size, "700", title_fill)
        if body:
            self.text(x + 14, y + 16 + size + 8, body, size - 3, "normal", COLORS["muted"])

    def arrow(self, x1, y1, x2, y2, color=COLORS["muted"], thickness=2):
        """Orthogonal connector: horizontal then vertical segment, triangle at the end."""
        points = [(x1, y1), (x2, y2)] if y1 == y2 or x1 == x2 else [(x1, y1), (x2, y1), (x2, y2)]
        self.path(points, color, thickness)

    def path(self, points, color=COLORS["muted"], thickness=2):
        """Orthogonal polyline through the points with a triangle at the last point."""
        segments = [(a[0], a[1], b[0], b[1]) for a, b in zip(points, points[1:])]
        for a, b, c, d in segments:
            self.rect(min(a, c) - (thickness / 2 if a == c else 0), min(b, d) - (thickness / 2 if b == d else 0),
                      max(abs(c - a), thickness), max(abs(d - b), thickness), color, None, 0)
        a, b, c, d = segments[-1]
        rotation = 90 if c > a else -90 if c < a else 180 if d > b else 0
        self._add({"type": "polygon", "polygonCount": 3, "id": self.doc._id("p"), "x": c - 7, "y": d - 7, "rotation": rotation,
                   "fill": color, "width": 14, "height": 14})


def render(path: Path, out_dir: Path, scale: float = 1.0) -> list[Path]:
    """PNG per top-level frame, for reviewers without Pencil and for the thesis."""
    from PIL import Image, ImageDraw, ImageFont

    fonts = {"normal": "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "700": "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"}
    data = json.loads(path.read_text(encoding="utf-8"))
    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    for frame in data["children"]:
        img = Image.new("RGB", (int(frame["width"] * scale), int(frame["height"] * scale)), frame.get("fill", "#FFFFFF"))
        draw = ImageDraw.Draw(img)
        for node in frame["children"]:
            x, y = node["x"] * scale, node["y"] * scale
            if node["type"] == "rectangle":
                box = [x, y, x + node["width"] * scale, y + node["height"] * scale]
                stroke = node.get("stroke")
                draw.rounded_rectangle(box, radius=node.get("cornerRadius", 0) * scale, fill=node["fill"],
                                       outline=stroke["fill"] if stroke else None, width=max(1, int((stroke or {}).get("thickness", 1) * scale)))
            elif node["type"] == "text":
                font = ImageFont.truetype(fonts.get(str(node.get("fontWeight", "normal")), fonts["normal"]), int(node["fontSize"] * scale * 0.92))
                draw.multiline_text((x, y), node["content"], fill=node["fill"], font=font, spacing=int(4 * scale))
            elif node["type"] == "polygon":
                w, h = node["width"] * scale, node["height"] * scale
                cx, cy = x + w / 2, y + h / 2
                tip = {0: [(cx, y), (x, y + h), (x + w, y + h)], 90: [(x + w, cy), (x, y), (x, y + h)],
                       180: [(cx, y + h), (x, y), (x + w, y)], -90: [(x, cy), (x + w, y), (x + w, y + h)]}
                draw.polygon(tip.get(int(node.get("rotation", 0)), tip[0]), fill=node["fill"])
        target = out_dir / f"{path.stem}__{frame['name'].lower().replace(' ', '-').replace('/', '-')}.png"
        img.save(target)
        written.append(target)
    return written

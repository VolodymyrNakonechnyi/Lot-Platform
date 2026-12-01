"""Pencil designs of the implemented web apps: docs/design/client.pen and docs/design/admin.pen.

Tokens mirror apps/*/src/index.css (dark scheme), so the frames match what the apps render.
"""
from __future__ import annotations

from pen import Doc, Frame

T = {
    "bg": "#16171D", "surface": "#1F2028", "border": "#2E303A", "text": "#9CA3AF", "heading": "#F3F4F6",
    "accent": "#C084FC", "accent_bg": "#2A2140", "accent_border": "#6B4A8F", "danger": "#E05252",
    "success": "#3FA372", "warning": "#D69E2E",
}
STATUS = {"pending": T["warning"], "published": T["success"], "blocked": T["danger"], "rejected": T["danger"]}

LOTS = [
    ("Монети УНР, набір 5 шт.", "COLLECTIBLES", "3 500,00 грн", "1 bid", "2 d 23 h left", "МУ"),
    ("ThinkPad X1 Carbon Gen 9", "ELECTRONICS", "22 000,00 грн", "2 bids", "5 d 23 h left", "TX"),
    ("Вінтажний фотоапарат Zenit-E", "COLLECTIBLES", "1 500,00 грн", "0 bids", "8 d 23 h left", "ВФ"),
    ("iPhone 13 128GB", "PHONES", "12 000,00 грн", "0 bids", "7 d 2 h left", "I1"),
    ("Кобзар, видання 1964 р.", "BOOKS", "800,00 грн", "3 bids", "4 h 10 min left", "КВ"),
    ("Програвач Електроніка Б1-01", "ELECTRONICS", "2 400,00 грн", "5 bids", "1 d 6 h left", "ПЕ"),
]


def _chip(f: Frame, x: int, y: int, label: str, selected: bool = False) -> int:
    w = 26 + len(label) * 8
    f.rect(x, y, w, 34, T["accent_bg"] if selected else T["bg"], T["accent_border"] if selected else T["border"], 17, 1)
    f.text(x + 13, y + 8, label, 14, "normal", T["accent"] if selected else T["text"])
    return x + w + 8


def _button(f: Frame, x: int, y: int, w: int, label: str, kind: str = "primary") -> None:
    fill, stroke, color = {
        "primary": (T["accent"], None, "#FFFFFF"),
        "soft": (T["accent_bg"], T["accent_border"], T["accent"]),
        "danger": (T["bg"], T["danger"], T["danger"]),
        "ghost": (T["bg"], T["border"], T["heading"]),
    }[kind]
    f.rect(x, y, w, 40 if kind == "primary" else 30, fill, stroke, 8 if kind == "primary" else 6, 1)
    f.text(x + 14, y + (11 if kind == "primary" else 7), label, 15 if kind == "primary" else 13, "700" if kind == "primary" else "normal", color)


def _input(f: Frame, x: int, y: int, w: int, label: str, value: str = "", placeholder: bool = False) -> None:
    f.text(x, y, label, 13, "normal", T["text"])
    f.rect(x, y + 20, w, 42, T["bg"], T["border"], 8, 1)
    if value:
        f.text(x + 12, y + 32, value, 15, "normal", T["text"] if placeholder else T["heading"])


def _client_header(f: Frame, width: int, user: str | None) -> None:
    f.rect(0, 0, width, 56, T["bg"], T["border"], 0, 1)
    pad = max(16, (width - 1180) // 2 + 16)
    f.text(pad, 17, "Lot Platform", 16, "700", T["heading"])
    if width > 600:
        f.text(pad + 118, 18, "Auctions", 15, "normal", T["text"])
    if user:
        f.text(width - pad - 150, 18, user, 15, "normal", T["heading"])
        f.text(width - pad - 72, 18, "Sign out", 15, "normal", T["text"])
    else:
        _button(f, width - pad - 86, 8, 86, "Sign in")


def _card(f: Frame, x: int, y: int, w: int, lot: tuple) -> None:
    name, category, price, bids, left, initials = lot
    f.rect(x, y, w, 330, T["bg"], T["border"], 12, 1)
    f.rect(x + 1, y + 1, w - 2, int(w * 0.75), T["accent_bg"], None, 11)
    f.text(x + w // 2 - 28, y + int(w * 0.75) // 2 - 22, initials, 40, "700", T["accent"])
    body = y + int(w * 0.75) + 14
    f.text(x + 14, body, category, 11, "normal", T["text"])
    f.text(x + 14, body + 22, name, 16, "700", T["heading"])
    f.text(x + 14, body + 52, price, 18, "700", T["heading"])
    f.text(x + w - 14 - len(bids) * 7, body + 55, bids, 13, "normal", T["text"])
    f.text(x + 14, body + 84, left, 13, "normal", T["accent"])


def client() -> Doc:
    doc = Doc()
    f = doc.frame("Catalog", 0, 0, 1440, 1000, T["bg"])
    _client_header(f, 1440, "Taras")
    left = 146
    f.text(left, 90, "Live auctions", 32, "700", T["heading"])
    x = left
    for i, label in enumerate(["All", "Electronics", "Collectibles", "Books", "Phones"]):
        x = _chip(f, x, 142, label, i == 0)
    for i, lot in enumerate(LOTS):
        _card(f, left + (i % 4) * 292, 200 + (i // 4) * 350, 276, lot)
    f.text(left, 940, "GET /lots?limit=60[&categoryId] · useCatalog() refetches every 30 s", 13, "normal", T["text"])

    f = doc.frame("Lot page", 1500, 0, 1440, 1000, T["bg"])
    _client_header(f, 1440, "Taras")
    f.text(left, 82, "← All auctions", 15, "normal", T["text"])
    f.rect(left, 120, 650, 488, T["accent_bg"], None, 12)
    f.text(left + 270, 320, "МУ", 72, "700", T["accent"])
    f.text(left, 636, "Description", 18, "700", T["heading"])
    f.text(left, 668, "Набір із п’яти монет 1918–1920 рр., стан VF, з сертифікатом.", 15, "normal", T["text"])
    f.text(left, 712, "Details", 18, "700", T["heading"])
    for i, (k, v) in enumerate([("Country", "УНР"), ("Year", "1918–1920"), ("Grade", "VF")]):
        f.text(left + i * 220, 744, k, 13, "normal", T["text"])
        f.text(left + i * 220, 764, v, 15, "normal", T["heading"])
    px = left + 682
    f.rect(px, 120, 466, 500, T["bg"], T["border"], 12, 1)
    f.text(px + 20, 146, "COLLECTIBLES", 11, "normal", T["text"])
    f.text(px + 20, 170, "Монети УНР, набір 5 шт.", 24, "700", T["heading"])
    f.text(px + 20, 220, "Current bid", 15, "normal", T["text"])
    f.text(px + 20, 242, "3 500,00 грн", 30, "700", T["heading"])
    f.text(px + 20, 284, "1 bid · step 1,00 грн", 13, "normal", T["text"])
    f.rect(px + 20, 314, 426, 1, T["border"], None, 0)
    for i, (k, v) in enumerate([("Ends", "4 груд. 2026, 21:51"), ("Time left", "2 d 23 h left"), ("Seller", "Marta")]):
        f.text(px + 20 + i * 142, 330, k, 12, "normal", T["text"])
        f.text(px + 20 + i * 142, 350, v, 14, "normal", T["heading"])
    f.rect(px + 20, 392, 426, 1, T["border"], None, 0)
    _input(f, px + 20, 414, 300, "Your bid, UAH", "3501.00", placeholder=True)
    _button(f, px + 334, 435, 112, "Place bid")
    f.text(px + 20, 492, "Minimum 3 501,00 грн", 13, "normal", T["text"])
    f.text(px + 20, 520, "Your bid is in.", 15, "normal", T["success"])
    f.text(px + 20, 560, "POST /lots/:id/bids → setQueryData(lot) + invalidate catalog", 12, "normal", T["text"])

    f = doc.frame("Bid panel states", 3000, 0, 1440, 430, T["bg"])
    f.text(60, 40, "Bid panel states (LotPage → BidForm)", 26, "700", T["heading"])
    states = [
        ("Visitor", "no session", None, "Sign in to bid"),
        ("Seller", "own lot", "This is your lot – sellers cannot bid.", None),
        ("Not started", "startDate in future", "Bidding opens 3 груд. 2026, 21:51.", None),
        ("Closed", "status ≠ published", "Bidding is closed for this lot.", None),
        ("Server error", "409 / 403 from API", "A seller cannot bid on their own lot", None),
    ]
    for i, (title, cause, note, button) in enumerate(states):
        x = 60 + i * 270
        f.rect(x, 110, 250, 260, T["bg"], T["border"], 12, 1)
        f.text(x + 18, 130, title, 18, "700", T["heading"])
        f.text(x + 18, 160, cause, 13, "normal", T["accent"])
        f.text(x + 18, 196, "3 500,00 грн", 22, "700", T["heading"])
        if button:
            _button(f, x + 18, 250, 150, button)
        if note:
            color = T["danger"] if title == "Server error" else T["text"]
            words, line, lines = note.split(), "", []
            for word in words:
                if len(line) + len(word) > 26:
                    lines.append(line)
                    line = word
                else:
                    line = f"{line} {word}".strip()
            lines.append(line)
            f.text(x + 18, 250, "\n".join(lines), 14, "normal", color)

    f = doc.frame("Sign in", 4500, 0, 1440, 800, T["bg"])
    _client_header(f, 1440, None)
    f.text(620, 190, "Sign in", 40, "700", T["heading"])
    _input(f, 560, 270, 320, "Email", "taras@example.com")
    _input(f, 560, 350, 320, "Password", "••••••••••••")
    _button(f, 560, 440, 320, "Sign in")
    f.text(560, 500, "After sign-in: setQueryData(['auth','me']) and navigate('/')", 13, "normal", T["text"])

    f = doc.frame("Catalog mobile", 6000, 0, 390, 844, T["bg"])
    _client_header(f, 390, None)
    f.text(16, 76, "Live auctions", 26, "700", T["heading"])
    x = 16
    for i, label in enumerate(["All", "Electronics", "Books"]):
        x = _chip(f, x, 118, label, i == 0)
    _card(f, 16, 170, 358, LOTS[0])
    _card(f, 16, 530, 358, LOTS[1])

    f = doc.frame("Design tokens", 6450, 0, 900, 520, T["bg"])
    f.text(40, 36, "Tokens · apps/*/src/index.css (dark)", 24, "700", T["heading"])
    for i, (name, value) in enumerate(T.items()):
        x, y = 40 + (i % 4) * 210, 100 + (i // 4) * 120
        f.rect(x, y, 60, 60, value, T["border"], 8, 1)
        f.text(x + 72, y + 10, name, 14, "700", T["heading"])
        f.text(x + 72, y + 32, value, 13, "normal", T["text"])
    f.text(40, 470, "Font: system-ui 16 px · radius 8 (inputs), 12 (cards), 999 (chips) · max width 1180", 14, "normal", T["text"])
    return doc


def _admin_shell(f: Frame, active: str, height: int = 900) -> None:
    f.rect(0, 0, 220, height, T["bg"], T["border"], 0, 1)
    f.text(22, 24, "Lot Platform · admin", 15, "700", T["heading"])
    for i, label in enumerate(["Moderation", "Categories"]):
        y = 62 + i * 46
        if label == active:
            f.rect(14, y, 192, 40, T["accent_bg"], None, 6)
        f.text(24, y + 10, label, 15, "normal", T["accent"] if label == active else T["text"])
    f.text(22, height - 100, "Vova", 15, "normal", T["heading"])
    f.text(22, height - 76, "admin", 13, "normal", T["text"])
    f.text(22, height - 44, "Sign out", 15, "normal", T["text"])


def _table_head(f: Frame, x: int, y: int, w: int, columns: list[tuple[str, int]]) -> None:
    f.rect(x, y, w, 40, T["surface"], T["border"], 8, 1)
    for label, cx in columns:
        f.text(x + cx, y + 12, label, 12, "700", T["text"])


def admin() -> Doc:
    doc = Doc()
    rows = [
        ("iPhone 13 128GB, ідеальний стан", "Phones", "Taras", "pending", "12 000,00 грн", "0", "09.12.26, 21:51"),
        ("Кобзар, видання 1964 р.", "Books", "Ihor", "pending", "800,00 грн", "0", "06.12.26, 21:51"),
        ("Програвач Електроніка Б1-01", "Electronics", "Marta", "pending", "2 400,00 грн", "0", "11.12.26, 10:00"),
        ("Підозріло дешевий PS5", "Electronics", "Ihor", "blocked", "2 000,00 грн", "0", "05.12.26, 21:51"),
    ]
    columns = [("LOT", 16), ("SELLER", 380), ("STATUS", 480), ("PRICE", 610), ("BIDS", 760), ("ENDS", 830)]
    actions = {"pending": [("approve", "soft"), ("reject", "danger")], "published": [("block", "danger")], "blocked": [("unblock", "soft")]}

    f = doc.frame("Moderation", 0, 0, 1440, 900, T["bg"])
    _admin_shell(f, "Moderation")
    f.text(246, 28, "Lots", 24, "700", T["heading"])
    tabs = ["Pending", "Published", "Blocked", "Rejected", "All"]
    x = 1416 - sum(34 + len(t) * 8 for t in tabs) + 8
    for i, label in enumerate(tabs):
        x = _chip(f, x, 26, label, i == 0)
    _table_head(f, 246, 80, 1170, columns)
    for i, (name, category, seller, status, price, bids, ends) in enumerate(rows):
        y = 120 + i * 60
        f.rect(246, y, 1170, 60, T["bg"], T["border"], 0, 1)
        f.text(262, y + 12, name, 15, "700", T["heading"])
        f.text(262, y + 34, category, 12, "normal", T["text"])
        f.text(626, y + 20, seller, 15, "normal", T["text"])
        f.rect(726, y + 18, 84, 24, T["bg"], STATUS[status], 12, 1)
        f.text(738, y + 22, status, 12, "normal", STATUS[status])
        f.text(856, y + 20, price, 15, "normal", T["text"])
        f.text(1006, y + 20, bids, 15, "normal", T["text"])
        f.text(1076, y + 20, ends, 14, "normal", T["text"])
        bx = 1404 - sum(40 + len(a) * 7 for a, _ in actions[status]) + 10
        for label, kind in actions[status]:
            _button(f, bx, y + 15, 30 + len(label) * 7, label, kind)
            bx += 40 + len(label) * 7
    f.text(246, 400, "GET /lots/moderation?status=pending · useLotAction() invalidates ['admin','lots'] after every action", 13, "normal", T["text"])

    f = doc.frame("Categories", 1500, 0, 1440, 900, T["bg"])
    _admin_shell(f, "Categories")
    f.text(246, 28, "Categories", 24, "700", T["heading"])
    _input(f, 246, 76, 214, "Name", "Board Games")
    _input(f, 472, 76, 214, "Slug", "board-games", placeholder=True)
    _input(f, 698, 76, 120, "Parent", "–")
    _button(f, 830, 96, 120, "Add category", "soft")
    _table_head(f, 246, 160, 1170, [("NAME", 16), ("SLUG", 220), ("PARENT", 520)])
    for i, (name, slug, parent) in enumerate([("Electronics", "electronics", "–"), ("Collectibles", "collectibles", "–"), ("Books", "books", "–"), ("Phones", "phones", "Electronics")]):
        y = 200 + i * 50
        f.rect(246, y, 1170, 50, T["bg"], T["border"], 0, 1)
        f.text(262, y + 15, name, 15, "700", T["heading"])
        f.rect(462, y + 10, 16 + len(slug) * 9, 30, T["surface"], None, 4)
        f.text(470, y + 15, slug, 15, "normal", T["heading"])
        f.text(766, y + 15, parent, 15, "normal", T["text"])
        _button(f, 1340, y + 10, 64, "delete", "danger")

    f = doc.frame("Sign in", 3000, 0, 1440, 900, T["bg"])
    f.text(590, 280, "Lot Platform · admin", 28, "700", T["heading"])
    _input(f, 560, 340, 320, "Email", "vova@example.com")
    _input(f, 560, 420, 320, "Password", "••••••••••••")
    f.rect(560, 504, 320, 34, T["accent_bg"], T["accent_border"], 6, 1)
    f.text(690, 512, "Sign in", 14, "normal", T["accent"])

    f = doc.frame("No access", 4500, 0, 1440, 900, T["bg"])
    f.text(620, 330, "No access", 28, "700", T["heading"])
    f.text(560, 380, "Your account is not an administrator.", 16, "normal", T["text"])
    _button(f, 620, 420, 180, "Use another account", "ghost")
    f.text(470, 500, "Moderators land here today – see openspec change allow-moderators-to-moderate", 13, "normal", T["warning"])
    return doc

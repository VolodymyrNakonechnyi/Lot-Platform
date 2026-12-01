"""Builds docs/design/{architecture,screens,client,admin,quality-map}.pen and PNG exports.

The quality map is rebuilt from .quality/report.json after every codeqa run:
    python scripts/design/build_designs.py --only quality-map
"""
from __future__ import annotations

import argparse
import json
from collections import defaultdict
from pathlib import Path

from app_designs import admin, client
from pen import COLORS, Doc, render

ROOT = Path(__file__).resolve().parents[2]
DESIGN = ROOT / "docs" / "design"
LEVEL_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3}
ACTION_UA = {"security": "усунути вразливість", "refactor": "рефакторинг", "tests": "додати тести", "review": "рецензування", "dedupe": "дублювання", "lint": "лінтер"}


def architecture() -> Doc:
    doc = Doc()
    f = doc.frame("Modules and queues", 0, 0, 1600, 900)
    f.text(60, 40, "Lot-Platform: модулі, події та черги", 30, "700")
    f.text(60, 84, "NestJS 12 (Fastify) · Drizzle + PostgreSQL · BullMQ + Redis · React 19", 16, "normal", COLORS["muted"])
    f.box(60, 160, 260, 110, "client · admin", "React 19 + TanStack Query\n:5173 покупці · :5174 адмінка")
    f.box(60, 330, 260, 110, "@app/contracts", "Zod-схеми, LOT_STATUS,\nROLE, DTO", COLORS["card"], COLORS["primary"])
    modules = [("auth", "пароль, magic link, OIDC,\nMFA, сесії, JWT"), ("user", "профіль /me,\nподії користувача"), ("lots", "CRUD, модерація,\nставки, State pattern"),
               ("categories", "категорії\nй атрибути"), ("queue", "BullMQ, Bull Board"), ("mail", "шаблони листів")]
    f.rect(400, 140, 760, 470, "#FFFFFF", COLORS["primary"], 12, 2)
    f.text(420, 152, "API · apps/api", 18, "700", COLORS["primary"])
    for i, (name, body) in enumerate(modules):
        x, y = 420 + (i % 3) * 245, 200 + (i // 3) * 190
        f.box(x, y, 225, 150, name, body)
    f.box(1240, 160, 300, 100, "PostgreSQL", "users, lots, bids, categories,\nsessions, payments", "#E8F5E9", COLORS["low"])
    f.box(1240, 300, 300, 100, "Redis", "черги BullMQ, кеш,\nсховище throttler", "#FFF3E0", COLORS["high"])
    f.box(1240, 440, 300, 100, "SMTP / Mailpit", "лист «вашу ставку перебили»,\nверифікація, magic link", "#F3E5F5", COLORS["sold"])
    f.box(1240, 580, 300, 100, "S3", "зображення лотів", COLORS["card"])
    f.arrow(320, 215, 400, 215, COLORS["primary"])
    f.arrow(190, 330, 190, 270, COLORS["primary"])
    f.arrow(1160, 210, 1240, 210)
    f.arrow(1160, 350, 1240, 350)
    f.arrow(1160, 490, 1240, 490)
    f.rect(400, 660, 1140, 180, "#FFFDE7", COLORS["pending"], 12, 2)
    f.text(420, 672, "Потік події «ставку перебили»", 18, "700")
    steps = ["LotsController\nPOST /lots/:id/bids", "PublishedState\n.placeBid", "LotsService.addBid\nFOR UPDATE", "LotOutbidEvent\n(EventEmitter2)", "LotsQueueProducer\nчерга lots", "LotsProcessor\nOutbidMail"]
    for i, step in enumerate(steps):
        x = 420 + i * 186
        f.rect(x, 720, 166, 90, "#FFFFFF", COLORS["stroke"])
        f.text(x + 10, 738, step, 13, "normal")
        if i:
            f.arrow(x - 20, 765, x, 765)
    s = doc.frame("Lot state machine", 0, 960, 1600, 760)
    s.text(60, 40, "Стани лота (apps/api/src/lots/state)", 30, "700")
    s.text(60, 84, "Кожен стан – окремий клас; недозволений перехід кидає ConflictException; запис – compare-and-set changeStatus(id, from, to)", 15, "normal", COLORS["muted"])
    pos = {"draft": (60, 200), "pending": (380, 200), "published": (700, 200), "reserved": (1020, 200), "sold": (1340, 200),
           "rejected": (380, 460), "blocked": (700, 460), "expired": (1020, 460), "cancelled": (60, 460)}
    for name, (x, y) in pos.items():
        s.rect(x, y, 200, 80, "#FFFFFF", COLORS[name], 40, 3)
        s.text(x + 24, y + 26, name, 20, "700", COLORS[name])
    s.arrow(260, 240, 380, 240)
    s.text(272, 214, "submit", 13)
    s.arrow(580, 240, 700, 240)
    s.text(596, 214, "approve", 13)
    s.arrow(900, 240, 1020, 240)
    s.text(916, 214, "reserve", 13)
    s.arrow(1220, 240, 1340, 240)
    s.text(1250, 214, "sell", 13)
    s.arrow(450, 280, 450, 460)
    s.text(460, 360, "reject", 13)
    s.arrow(530, 460, 530, 280)
    s.text(540, 400, "submit", 13)
    s.arrow(790, 280, 790, 460)
    s.text(800, 360, "block", 13)
    s.path([(740, 540), (740, 600), (320, 600), (320, 250), (260, 250)])
    s.text(330, 578, "unblock → draft", 13)
    s.path([(880, 280), (880, 330), (1120, 330), (1120, 460)])
    s.text(960, 336, "expire", 13)
    s.arrow(100, 280, 100, 460)
    s.text(110, 360, "cancel", 13)
    s.path([(800, 200), (800, 150), (36, 150), (36, 500), (60, 500)])
    s.text(330, 128, "cancel (лише без ставок)", 13)
    s.rect(60, 640, 1480, 100, COLORS["card"], COLORS["stroke"])
    s.text(80, 656, "Ставка (лише published): не продавець · до endDate · перша ≥ startPrice · наступна ≥ лідер + minBidStep · рядок лота під FOR UPDATE", 15)
    s.text(80, 690, "Перевірити агентами: startDate, порівняння сум як decimal, повторна перевірка статусу в транзакції, @SkipThrottle на LotsController", 15, "normal", COLORS["critical"])
    return doc


def _input(f, x, y, w, label, value="", disabled=False):
    f.text(x, y, label, 13, "normal", COLORS["muted"])
    f.rect(x, y + 22, w, 44, "#F0F0F0" if disabled else "#FFFFFF", COLORS["stroke"], 6)
    if value:
        f.text(x + 12, y + 34, value, 15, "normal", COLORS["muted"] if disabled else COLORS["text"])


def _button(f, x, y, w, label, fill=COLORS["primary"], text_fill="#FFFFFF"):
    f.rect(x, y, w, 46, fill, None, 8)
    f.text(x + 18, y + 13, label, 15, "700", text_fill)


def _badge(f, x, y, status):
    f.rect(x, y, 112, 28, COLORS[status], None, 14)
    f.text(x + 14, y + 5, status, 13, "700", "#FFFFFF")


def _header(f, title):
    f.rect(0, 0, 1280, 64, "#FFFFFF", COLORS["stroke"], 0)
    f.text(32, 18, "Lot-Platform", 20, "700", COLORS["primary"])
    f.text(240, 22, "Каталог    Мої лоти    Модерація", 15, "normal", COLORS["muted"])
    f.text(1080, 22, "olena@example.com", 14, "normal", COLORS["muted"])
    f.text(32, 92, title, 28, "700")


def screens() -> Doc:
    doc = Doc()
    f = doc.frame("Sign in", 0, 0, 1280, 800, "#F5F7FA")
    f.rect(440, 120, 400, 520, "#FFFFFF", COLORS["stroke"], 16)
    f.text(480, 160, "Вхід", 28, "700")
    f.text(480, 204, "Аукціонна платформа Lot-Platform", 14, "normal", COLORS["muted"])
    _input(f, 480, 250, 320, "Електронна пошта", "olena@example.com")
    _input(f, 480, 330, 320, "Пароль", "••••••••••")
    _button(f, 480, 420, 320, "Увійти")
    _button(f, 480, 480, 320, "Надіслати magic link", "#FFFFFF", COLORS["primary"])
    f.text(480, 548, "Увійти через Google · Забули пароль?", 14, "normal", COLORS["primary"])
    f.text(480, 590, "Після 5 невдалих спроб – пауза (throttler)", 12, "normal", COLORS["muted"])
    f = doc.frame("Lot catalogue", 1340, 0, 1280, 800)
    _header(f, "Каталог лотів")
    f.rect(32, 150, 260, 600, COLORS["card"], COLORS["stroke"])
    f.text(52, 170, "Категорії", 16, "700")
    f.text(52, 206, "Електроніка\nМеблі\nКолекціонування\nТранспорт", 15, "normal", COLORS["muted"])
    lots = [("Годинник Omega 1968", "published", "12 400 ₴", "2 дні 4 год"), ("Крісло Eames", "published", "8 150 ₴", "5 год"), ("Велосипед Brompton", "reserved", "21 000 ₴", "завершено"),
            ("Марки УНР, 12 шт", "published", "3 300 ₴", "1 день"), ("Камера Leica M6", "sold", "74 000 ₴", "продано"), ("Платівка The Beatles", "expired", "–", "без ставок")]
    for i, (name, status, price, left) in enumerate(lots):
        x, y = 320 + (i % 3) * 310, 150 + (i // 3) * 300
        f.rect(x, y, 290, 280, "#FFFFFF", COLORS["stroke"], 12)
        f.rect(x + 12, y + 12, 266, 130, COLORS["card"], None, 8)
        f.text(x + 18, y + 156, name, 16, "700")
        _badge(f, x + 18, y + 188, status)
        f.text(x + 18, y + 228, f"Поточна ставка: {price}", 14)
        f.text(x + 18, y + 250, f"До завершення: {left}", 13, "normal", COLORS["muted"])
    f = doc.frame("Lot page", 2680, 0, 1280, 800)
    _header(f, "Годинник Omega Seamaster 1968")
    _badge(f, 32, 140, "published")
    f.rect(32, 190, 600, 400, COLORS["card"], COLORS["stroke"], 12)
    f.text(52, 610, "Опис, атрибути категорії (бренд, рік, стан), способи доставки, політика повернення", 14, "normal", COLORS["muted"])
    f.rect(670, 140, 578, 300, "#FFFFFF", COLORS["stroke"], 12)
    f.text(694, 160, "Поточна ставка", 14, "normal", COLORS["muted"])
    f.text(694, 184, "12 400 ₴", 34, "700")
    f.text(694, 236, "Мінімальна наступна ставка: 12 650 ₴ (крок 250 ₴)", 14)
    _input(f, 694, 268, 300, "Ваша ставка, ₴", "12 650")
    _button(f, 1010, 290, 210, "Зробити ставку")
    f.text(694, 360, "До завершення: 2 дні 4 год · завершення 05.12.2026 18:00", 13, "normal", COLORS["muted"])
    f.text(694, 384, "Продавець не бачить форми ставки; для інших статусів форма вимкнена", 12, "normal", COLORS["muted"])
    f.rect(670, 470, 578, 260, "#FFFFFF", COLORS["stroke"], 12)
    f.text(694, 490, "Історія ставок", 16, "700")
    f.text(694, 526, "12 400 ₴   ma***@gmail.com    сьогодні 14:02\n12 150 ₴   ol***@ukr.net      сьогодні 13:47\n11 900 ₴   ma***@gmail.com    вчора 21:15\n11 000 ₴   ig***@lnu.edu.ua   вчора 10:03", 14)
    f.rect(880, 740, 368, 48, "#FFF3E0", COLORS["high"], 8)
    f.text(896, 754, "Вашу ставку перебили – лист надіслано", 13, "700", COLORS["high"])
    f = doc.frame("Seller lot editor", 4020, 0, 1280, 800)
    _header(f, "Новий лот")
    _input(f, 32, 150, 560, "Назва", "Годинник Omega Seamaster 1968")
    _input(f, 32, 230, 270, "Категорія", "Годинники")
    _input(f, 322, 230, 270, "Стан (атрибут категорії)", "вживаний")
    _input(f, 32, 310, 270, "Стартова ціна, ₴", "10 000")
    _input(f, 322, 310, 270, "Крок ставки, ₴", "250")
    _input(f, 32, 390, 270, "Початок", "01.12.2026 10:00")
    _input(f, 322, 390, 270, "Завершення", "05.12.2026 18:00")
    f.rect(640, 150, 600, 300, COLORS["card"], COLORS["stroke"], 12)
    f.text(660, 170, "Зображення (S3)", 16, "700")
    f.text(660, 206, "Перетягніть файли: JPEG / PNG / WebP, до 10 МБ", 14, "normal", COLORS["muted"])
    _button(f, 32, 500, 250, "Зберегти чернетку", "#FFFFFF", COLORS["primary"])
    _button(f, 300, 500, 290, "Надіслати на модерацію")
    f.text(32, 570, "draft → pending; після схвалення адміністратором – published", 14, "normal", COLORS["muted"])
    f = doc.frame("Moderation queue", 5360, 0, 1280, 800)
    _header(f, "Модерація")
    f.rect(32, 150, 1216, 50, COLORS["card"], COLORS["stroke"], 0)
    f.text(52, 165, "Лот                               Продавець            Подано             Статус        Дії", 15, "700")
    for i, (name, seller, date, status) in enumerate([("Годинник Omega 1968", "olena", "01.12 10:04", "pending"), ("Крісло Eames", "taras", "30.11 19:30", "pending"), ("iPhone 17 «новий»", "x_trader", "30.11 08:12", "blocked")]):
        y = 210 + i * 70
        f.rect(32, y, 1216, 60, "#FFFFFF", COLORS["stroke"], 0)
        f.text(52, y + 18, f"{name:<34}{seller:<21}{date:<19}", 15)
        _badge(f, 790, y + 16, status)
        _button(f, 960, y + 7, 120, "Схвалити" if status == "pending" else "Розблок.", COLORS["low"] if status == "pending" else COLORS["primary"])
        _button(f, 1096, y + 7, 130, "Відхилити" if status == "pending" else "Деталі", COLORS["critical"] if status == "pending" else COLORS["muted"])
    f.text(32, 450, "Доступ: AdminGuard (лише ROLE.ADMIN; роль MODERATOR зараз не має доступу)", 14, "normal", COLORS["muted"])
    return doc


def module_of(path: str) -> str:
    parts = path.split("/")
    if parts[:3] == ["apps", "api", "src"] and len(parts) > 4:
        return f"api/{parts[3]}"
    if parts[:2] == ["apps", "api"]:
        return "api/core"
    if parts[:2] in (["apps", "client"], ["apps", "admin"]):
        return parts[1]
    if parts[:2] == ["packages", "shared"]:
        return "shared"
    return parts[0]


def quality_map(report: dict) -> Doc:
    doc = Doc()
    rm = report["repo_metrics"]
    groups: dict[str, list[dict]] = defaultdict(list)
    for item in report["files"]:
        groups[module_of(item["path"])].append(item)
    width = 1600
    f = doc.frame("Quality risk board", 0, 0, width, 260 + 230 * ((len(groups) + 3) // 4))
    f.text(60, 40, f"Карта ризиків якості · оцінка {rm['grade']} · індекс {rm['quality_index']:.1f}/100", 30, "700")
    f.text(60, 84, f"codeqa, знімок {str(report['snapshot'])[:10]} · файлів {int(rm['source_files'])} · SLOC {int(rm['sloc'])} · модулів з тестами {rm['modules_with_tests']:.0%} · дублювання {rm['dup_ratio']:.1%}", 16, "normal", COLORS["muted"])
    for i, level in enumerate(["critical", "high", "medium", "low"]):
        f.rect(60 + i * 170, 124, 22, 22, COLORS[level], None, 4)
        f.text(90 + i * 170, 124, level, 14)
    ordered = sorted(groups.items(), key=lambda kv: (min(LEVEL_ORDER[x["risk_level"]] for x in kv[1]), -max(x["risk"] for x in kv[1])))
    for i, (module, items) in enumerate(ordered):
        x, y = 60 + (i % 4) * 375, 180 + (i // 4) * 230
        level = min((x_["risk_level"] for x_ in items), key=LEVEL_ORDER.get)
        top = max(items, key=lambda x_: x_["risk"])
        actions = sorted({a for x_ in items for a in x_["actions"]})
        f.rect(x, y, 355, 210, "#FFFFFF", COLORS[level], 12, 3)
        f.rect(x, y, 355, 10, COLORS[level], None, 0)
        f.text(x + 18, y + 24, module, 20, "700")
        f.text(x + 18, y + 58, f"{len(items)} файлів · {int(sum(x_['metrics'].get('sloc', 0) for x_ in items))} SLOC · max V(G) {int(max(x_['metrics'].get('cc_max', 0) for x_ in items))}", 13, "normal", COLORS["muted"])
        f.text(x + 18, y + 84, f"найризикованіший: {top['path'].split('/')[-1]} ({top['risk']:.2f})", 13)
        f.text(x + 18, y + 110, "дії: " + (", ".join(ACTION_UA[a] for a in actions) if actions else "немає"), 13, "normal", COLORS[level] if actions else COLORS["muted"])
        tested = sum(1 for x_ in items if x_["metrics"].get("has_test"))
        f.text(x + 18, y + 136, f"з тестами: {tested}/{len(items)} · комітів за рік: {int(sum(x_['metrics'].get('commits', 0) for x_ in items))}", 13, "normal", COLORS["muted"])
    return doc


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", choices=["architecture", "screens", "client", "admin", "quality-map"])
    parser.add_argument("--report", default=str(ROOT / ".quality" / "report.json"))
    args = parser.parse_args()
    builders = {"architecture": architecture, "screens": screens, "client": client, "admin": admin}
    for name, build in builders.items():
        if args.only in (None, name):
            render(build().save(DESIGN / f"{name}.pen"), DESIGN / "export")
    if args.only in (None, "quality-map") and Path(args.report).exists():
        render(quality_map(json.loads(Path(args.report).read_text(encoding="utf-8"))).save(DESIGN / "quality-map.pen"), DESIGN / "export")
    print(sorted(p.name for p in (DESIGN / "export").glob("*.png")))


if __name__ == "__main__":
    main()

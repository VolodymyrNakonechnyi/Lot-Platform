# Lot-Platform

> Онлайн-аукціон з налаштованою командою LLM-агентів якості коду: базовий стан проєкту, від якого агенти почали оцінку і зміни.

Гілка `agents` містить вебзастосунок і конфігурацію команди агентів (`.omp/`) з аналізатором codeqa. Зміна «дозволити модераторам модерувати лоти», яку агенти оформили, реалізували і перевірили, а також аналізатори astqa і treeqa та збирання доказів для рев’ю (`pnpm review`) – у гілці [`feat/allow-moderators`](https://github.com/VolodymyrNakonechnyi/Lot-Platform/tree/feat/allow-moderators), створеній від цієї.

Репозиторій є прикладом застосування мультиагентної системи підтримки прийняття рішень для аналізу якості програмного коду (магістерська робота). Переносна конфігурація команди агентів винесена в окремий репозиторій [omp-configure](https://github.com/VolodymyrNakonechnyi/omp-configure).

---

## Автор

- ПІБ: Наконечний Володимир
- Група: ФеІм-24
- Керівник: Бойко Ярослав, доцент кафедри
- Заклад: Львівський національний університет імені Івана Франка, факультет електроніки та комп’ютерних технологій
- Дата виконання: 02.12.2026

---

## Загальна інформація

- Тип проєкту: вебзастосунок (REST API, клієнтський застосунок, адмін-панель) і конфігурація команди LLM-агентів
- Мова програмування: TypeScript (Node.js 24)
- Фреймворки і бібліотеки: NestJS 12 (Fastify), Drizzle ORM, PostgreSQL, BullMQ і Redis, React 19, Vite, TanStack Query, Zod, Jest
- Агентне середовище: oh-my-pi, Claude Code, OpenSpec
- Аналізатор коду: codeqa (оцінка ризику файлів, Python 3.10+, підключається через `CODEQA_HOME`)

---

## Опис функціоналу

Аукціон:

- реєстрація і вхід (пароль, magic link, Google OIDC, MFA, сесії, JWT);
- створення лота продавцем, подання на модерацію, скасування;
- модерація: схвалення, відхилення, блокування і розблокування лотів (у цій гілці – лише адміністратор);
- ставки з перевіркою мінімального кроку і блокуванням рядка лота в транзакції;
- лист попередньому лідерові, якого перебили (черга BullMQ);
- завантаження зображень лота напряму в S3/MinIO за підписаним URL;
- каталог із категоріями і пошуком, адмін-панель категорій.

Команда агентів якості (`.omp/`):

- 8 агентів: координатор `quality-lead` і спеціалісти `architect`, `security-auditor`, `test-engineer`, `code-reviewer`, `spec-steward`, `ui-designer`, `frontend-engineer`;
- оцінка гілки з планом робіт і вердиктом `pass` / `pass-with-actions` / `block`;
- специфікація змін в OpenSpec і їх реалізація;
- вимірювання проєкту codeqa: ризик файлів, рекомендації, індекс якості A–E (`pnpm quality`);
- хуки, що блокують секрети, згенеровані файли, push у `main` і `--no-verify`.

---

## Опис основних каталогів і файлів

| Каталог / файл                              | Призначення                                                                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `apps/api`                                  | REST API на NestJS: модулі `auth`, `user`, `lots`, `categories`, `storage`, `queue`, `mail`, `db` |
| `apps/api/src/lots/state`                   | життєвий цикл лота (патерн State): один клас на кожен статус                                      |
| `apps/api/src/db/schema.ts`                 | схема бази даних Drizzle                                                                          |
| `apps/client`                               | застосунок покупця і продавця (порт 5173)                                                         |
| `apps/admin`                                | адмін-панель модерації і категорій (порт 5174)                                                    |
| `packages/shared`                           | спільні Zod-схеми, перелічення і типи (`@app/contracts`)                                          |
| `openspec/specs`, `openspec/changes`        | специфікації поведінки і зміни, архів виконаних змін                                              |
| `.omp/`                                     | конфігурація команди агентів: агенти, навички, команди, правила, хуки, інструменти, MCP           |
| `scripts/ai`                                | перевірка конфігурації агентів, каталог, генерація шару Claude Code                               |
| `scripts/quality/analyze.sh`, `codeqa.yaml` | запуск codeqa і область аналізу (лише `apps` і `packages`)                                        |
| `docs/design`                               | макети Pencil і експортовані знімки екранів                                                       |
| `AGENTS.md`                                 | інструкція для агентів: стек, команди, архітектурні правила                                       |

---

## Як запустити проєкт з нуля

### 1. Встановлення інструментів

- Node.js 24.7+ і pnpm 10
- Docker і Docker Compose (PostgreSQL, Mailpit, MinIO)
- Redis 7 (локально)
- Python 3.10+ і клон codeqa (для `pnpm quality`)
- для роботи агентів: oh-my-pi або Claude Code з доступом до мовної моделі

### 2. Клонування репозиторію

```bash
git clone https://github.com/VolodymyrNakonechnyi/Lot-Platform.git
cd Lot-Platform
git checkout agents
```

### 3. Встановлення залежностей

```bash
pnpm install
pnpm build:shared
```

### 4. Створення файлу .env

```bash
cp apps/api/.env.example apps/api/.env
```

У `apps/api/.env` заповнити значення:

```
DATABASE_URL=postgres://user:password@localhost:5432/bullmq
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3000
SMTP_URL=smtp://localhost:1025
WEB_ORIGIN=http://localhost:5173
ADMIN_ORIGIN=http://localhost:5174
APP_URL=http://localhost:3000
JWT_PRIVATE_KEY="<ключ P-256 PKCS#8, команда генерації наведена в .env.example>"
SEED_PASSWORD=<пароль демо-користувачів>
S3_ENDPOINT=https://localhost:9000
S3_BUCKET=lot-images
CDN_BASE_URL=https://localhost:9000/lot-images
```

Решта змінних описана в `apps/api/.env.example`.

### 5. Запуск

```bash
pnpm db:up                                   # PostgreSQL, Mailpit, MinIO
pnpm --filter ./apps/api db:migrate
pnpm --filter ./apps/api db:seed && pnpm db:seed:demo
pnpm dev:api                                 # http://localhost:3000, Swagger: /docs
pnpm dev:client                              # http://localhost:5173
pnpm dev:admin                               # http://localhost:5174
```

### 6. Перевірки і аналіз якості

```bash
pnpm typecheck && pnpm lint && pnpm test
pnpm ai:check                                # цілісність конфігурації агентів
pnpm spec:validate                           # специфікації OpenSpec
CODEQA_HOME=<шлях до codeqa> pnpm quality    # звіт у .quality/report.md
```

### 7. Запуск команди агентів

```bash
omp "Run the quality-lead agent on the current branch"
```

або в Claude Code: `pnpm ai:claude`, потім `claude` у корені репозиторію і команди `/quality-analyze`, `/quality-gate`, `/spec-from-finding`.

---

## API приклади

### Вхід

`POST /auth/sign-in`

```json
{ "email": "taras@example.com", "password": "<SEED_PASSWORD>" }
```

Відповідь: `{ "mfaRequired": false }`; сесія встановлюється в cookie. Якщо `mfaRequired` дорівнює `true`, далі `POST /auth/mfa/verify` з кодом.

### Лоти

`GET /lots` – каталог опублікованих лотів (публічний).

`POST /lots` – створити лот (автентифікований користувач):

```json
{
  "name": "Фотоапарат Зеніт-Е",
  "categoryId": 3,
  "startPrice": "1500.00",
  "minBidStep": "50.00",
  "description": "Робочий, з об’єктивом Геліос-44",
  "startDate": "2026-12-05T10:00:00Z",
  "endDate": "2026-12-12T10:00:00Z"
}
```

`POST /lots/:id/submit` – подати на модерацію.

`POST /lots/:id/bids` – зробити ставку:

```json
{ "amount": "1550.00" }
```

### Модерація

`GET /lots/moderation` – лоти на модерації (адміністратор).

`POST /lots/:id/approve`, `POST /lots/:id/reject`, `POST /lots/:id/block`, `POST /lots/:id/unblock` – дії модерації (адміністратор). Модератор у цій гілці отримує 403; доступ модератора додано в гілці `feat/allow-moderators`.

Повна схема запитів – Swagger на `/docs`.

---

## Інструкція для користувача

1. Клієнтський застосунок (http://localhost:5173):
   - каталог лотів з фільтром за категоріями;
   - сторінка лота: опис, зображення, поточна ціна, історія ставок, форма ставки;
   - «Увійти» – вхід за паролем або magic link; гість бачить «Sign in to bid»;
   - продавець створює лот, подає його на модерацію і бачить на своєму лоті «This is your lot».
2. Адмін-панель (http://localhost:5174):
   - вкладки Pending, Published, Blocked;
   - кнопки Approve, Reject, Block, Unblock;
   - розділ Categories – створення, редагування і видалення категорій.
3. Демо-користувачі (пароль `SEED_PASSWORD`): `vova@example.com` – адміністратор, `olena@example.com` – модератор (у цій гілці без доступу до модерації), `taras@example.com`, `marta@example.com` – продавці, `ihor@example.com` – покупець.

---

## Приклади і знімки екрана

- Каталог: `docs/design/export/client-catalog.png`
- Сторінка лота: `docs/design/export/client-lot.png`
- Модерація: `docs/design/export/admin__moderation.png`
- Карта ризиків якості: `docs/design/export/quality-map__quality-risk-board.png`
- Машина станів лота: `docs/design/export/architecture__lot-state-machine.png`

---

## Проблеми і рішення

| Проблема                                        | Рішення                                                                                      |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------- |
| API не стартує: помилка змінних оточення        | перевірити `apps/api/.env` за `.env.example`, особливо `JWT_PRIVATE_KEY` у лапках            |
| CORS-помилка в браузері                         | `WEB_ORIGIN` і `ADMIN_ORIGIN` мають збігатися з адресами застосунків                         |
| Помилки типів у `apps/*` після зміни контрактів | виконати `pnpm build:shared`                                                                 |
| Зображення не завантажуються                    | запустити MinIO, створити бакет `lot-images` з анонімним читанням, перевірити `CDN_BASE_URL` |
| `pnpm ai:check` не проходить після зміни `.omp` | виконати `pnpm ai:fix`                                                                       |
| `codeqa not found` під час `pnpm quality`       | встановити codeqa (`pip install -e <клон>`) або задати `CODEQA_HOME`                         |
| 7 тестів CategoriesService не проходять         | відомий збій цієї гілки (ключ атрибута унікальний глобально), зафіксований агентами в оцінці |

---

## Використані джерела

- Документація NestJS – https://docs.nestjs.com
- Документація Drizzle ORM – https://orm.drizzle.team
- Документація BullMQ – https://docs.bullmq.io
- Документація React і TanStack Query – https://react.dev, https://tanstack.com/query
- OpenSpec – https://github.com/Fission-AI/OpenSpec
- oh-my-pi – https://github.com/can1357/oh-my-pi

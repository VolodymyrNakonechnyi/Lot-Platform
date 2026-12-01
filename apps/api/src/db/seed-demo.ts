import { existsSync } from 'node:fs';
import { eq, inArray } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { LOT_STATUS, type LotStatus } from '@app/contracts';
import { appConfig } from '../config/config';
import { bids, categories, lots, users } from './schema';

const DAY = 24 * 60 * 60 * 1000;

const demoCategories = [
  { name: 'Electronics', slug: 'electronics', parent: null },
  { name: 'Collectibles', slug: 'collectibles', parent: null },
  { name: 'Books', slug: 'books', parent: null },
  { name: 'Phones', slug: 'phones', parent: 'electronics' },
] as const;

interface DemoLot {
  name: string;
  category: (typeof demoCategories)[number]['slug'];
  seller: string;
  status: LotStatus;
  startPrice: string;
  startsInDays: number;
  endsInDays: number;
  description: string;
  bids?: [string, string][];
}

const demoLots: DemoLot[] = [
  {
    name: 'iPhone 13 128GB, ідеальний стан',
    category: 'phones',
    seller: 'taras',
    status: LOT_STATUS.PENDING,
    startPrice: '12000.00',
    startsInDays: 1,
    endsInDays: 8,
    description: 'Батарея 89 %, повний комплект, без подряпин.',
  },
  {
    name: 'Кобзар, видання 1964 р.',
    category: 'books',
    seller: 'ihor',
    status: LOT_STATUS.PENDING,
    startPrice: '800.00',
    startsInDays: 1,
    endsInDays: 5,
    description: 'Ювілейне видання, тверда обкладинка.',
  },
  {
    name: 'Вінтажний фотоапарат Zenit-E',
    category: 'collectibles',
    seller: 'marta',
    status: LOT_STATUS.PUBLISHED,
    startPrice: '1500.00',
    startsInDays: -1,
    endsInDays: 9,
    description: 'Робочий, з об’єктивом Helios-44-2.',
  },
  {
    name: 'ThinkPad X1 Carbon Gen 9',
    category: 'electronics',
    seller: 'taras',
    status: LOT_STATUS.PUBLISHED,
    startPrice: '21000.00',
    startsInDays: -1,
    endsInDays: 6,
    description: 'i7-1165G7, 16 GB, 512 GB SSD.',
    bids: [
      ['ihor', '21500.00'],
      ['marta', '22000.00'],
    ],
  },
  {
    name: 'Монети УНР, набір 5 шт.',
    category: 'collectibles',
    seller: 'marta',
    status: LOT_STATUS.PUBLISHED,
    startPrice: '3200.00',
    startsInDays: -2,
    endsInDays: 3,
    description: 'Набір із п’яти монет 1918–1920 рр., стан VF.',
  },
  {
    name: 'Підозріло дешевий PS5',
    category: 'electronics',
    seller: 'ihor',
    status: LOT_STATUS.BLOCKED,
    startPrice: '2000.00',
    startsInDays: -3,
    endsInDays: 4,
    description: 'Заблоковано модератором: ознаки шахрайства.',
  },
  {
    name: 'Програвач Електроніка Б1-01',
    category: 'electronics',
    seller: 'marta',
    status: LOT_STATUS.REJECTED,
    startPrice: '2400.00',
    startsInDays: 2,
    endsInDays: 10,
    description: 'Відхилено: немає фото.',
  },
];

async function seedDemo(): Promise<void> {
  if (existsSync('.env')) process.loadEnvFile('.env');

  const pool = new Pool({ connectionString: appConfig().database.url });
  const db = drizzle(pool);

  try {
    const people = await db
      .select({ id: users.id, username: users.username })
      .from(users)
      .where(inArray(users.username, ['taras', 'marta', 'ihor']));
    const userId = new Map(people.map((u) => [u.username, u.id]));
    if (userId.size < 3) {
      throw new Error('run `pnpm --filter ./apps/api db:seed` first');
    }

    for (const category of demoCategories) {
      const parentId = category.parent
        ? (
            await db
              .select({ id: categories.id })
              .from(categories)
              .where(eq(categories.slug, category.parent))
          )[0]?.id
        : null;
      await db
        .insert(categories)
        .values({ name: category.name, slug: category.slug, parentId })
        .onConflictDoNothing({ target: categories.slug });
    }
    const rows = await db
      .select({ id: categories.id, slug: categories.slug })
      .from(categories);
    const categoryId = new Map(rows.map((c) => [c.slug, c.id]));

    const existing = new Set(
      (await db.select({ name: lots.name }).from(lots)).map((l) => l.name),
    );
    const now = Date.now();
    let created = 0;

    for (const lot of demoLots) {
      if (existing.has(lot.name)) continue;
      await db.transaction(async (tx) => {
        const [row] = await tx
          .insert(lots)
          .values({
            name: lot.name,
            categoryId: categoryId.get(lot.category)!,
            sellerId: userId.get(lot.seller)!,
            status: lot.status,
            startPrice: lot.startPrice,
            description: lot.description,
            startDate: new Date(now + lot.startsInDays * DAY),
            endDate: new Date(now + lot.endsInDays * DAY),
          })
          .returning({ id: lots.id });
        for (const [bidder, amount] of lot.bids ?? []) {
          await tx
            .insert(bids)
            .values({ lotId: row.id, userId: userId.get(bidder)!, amount });
        }
      });
      created += 1;
    }

    console.log(
      `demo: ${demoCategories.length} categories, ${created} new of ${demoLots.length} lots`,
    );
  } finally {
    await pool.end();
  }
}

seedDemo().catch((error) => {
  console.error(error);
  process.exit(1);
});

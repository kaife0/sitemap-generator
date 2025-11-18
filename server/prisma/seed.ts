import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create a test user
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      passwordHash: hashedPassword,
    },
  });

  console.log('✅ Created test user:', user.email);

  // Create a sample sitemap
  const sitemap = await prisma.sitemap.create({
    data: {
      userId: user.id,
      url: 'https://example.com',
      pagesCount: 5,
      options: {
        maxDepth: 2,
        maxPages: 100,
        respectRobotsTxt: true,
        excludePatterns: ['/admin'],
        includePatterns: [],
        userAgent: 'SwiftSitemap/1.0',
        delay: 1000,
        timeout: 30000,
        usePlaywright: false,
      },
      status: 'COMPLETED',
      fileKey: 'sitemaps/sample/sitemap.xml',
      finishedAt: new Date(),
    },
  });

  console.log('✅ Created sample sitemap:', sitemap.id);

  // Create a sample crawl job
  await prisma.crawlJob.create({
    data: {
      sitemapId: sitemap.id,
      status: 'COMPLETED',
      progress: 100,
      logs: 'Sample crawl completed successfully',
    },
  });

  console.log('✅ Created sample crawl job');

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

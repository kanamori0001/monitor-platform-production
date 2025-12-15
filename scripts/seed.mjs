import { drizzle } from 'drizzle-orm/mysql2';
import { offers } from '../drizzle/schema.js';
import 'dotenv/config';

const db = drizzle(process.env.DATABASE_URL);

const sampleOffers = [
  {
    createdBy: 1,
    title: 'オンラインアンケート調査',
    description: '新商品に関するアンケートにご協力ください。所要時間は約10分です。',
    category: 'survey',
    reward: 500,
    status: 'open',
    targetRegions: 'kanto,kansai',
    targetAgeMin: 20,
    targetAgeMax: 40,
    targetInterests: 'shopping,fashion',
  },
  {
    createdBy: 1,
    title: '飲食店モニター募集',
    description: '新規オープンのレストランでお食事をして、感想をお聞かせください。',
    category: 'monitor',
    reward: 3000,
    status: 'open',
    targetRegions: 'kanto',
    targetAgeMin: 25,
    targetAgeMax: 50,
    targetInterests: 'food,dining',
  },
  {
    createdBy: 1,
    title: 'アプリレビュー執筆',
    description: '新しいスマートフォンアプリを使用して、レビュー記事を執筆してください。',
    category: 'review',
    reward: 1500,
    status: 'open',
    targetAgeMin: 18,
    targetAgeMax: 35,
    targetInterests: 'technology,apps',
  },
  {
    createdBy: 1,
    title: 'データ入力作業',
    description: '顧客情報をExcelに入力する作業です。在宅で可能です。',
    category: 'data_entry',
    reward: 2000,
    status: 'open',
    targetOccupations: 'student,freelancer',
  },
  {
    createdBy: 1,
    title: '美容製品モニター',
    description: '新しいスキンケア製品を試用して、感想をお聞かせください。',
    category: 'monitor',
    reward: 2500,
    status: 'open',
    targetGenders: 'female',
    targetAgeMin: 20,
    targetAgeMax: 45,
    targetInterests: 'beauty,skincare',
  },
];

async function seed() {
  try {
    console.log('🌱 Seeding database...');
    
    for (const offer of sampleOffers) {
      await db.insert(offers).values(offer);
      console.log(`✅ Created offer: ${offer.title}`);
    }
    
    console.log('✨ Seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();

// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Seed data untuk development/testing
  console.log('Seeding database...');
  
  // Tambahkan seed data jika diperlukan
  // Contoh:
  /*
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'hashed_password_here', // Gunakan bcrypt untuk hash password
      role: 'ADMIN',
    },
  });
  
  console.log('Created/updated admin user:', adminUser);
  */
  
  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
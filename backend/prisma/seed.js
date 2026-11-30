import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin@1234', 10);
  const ownerPassword = await bcrypt.hash('Owner@1234', 10);
  const userPassword = await bcrypt.hash('User@12345', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@storeplus.app' },
    update: {},
    create: {
      name: 'System Primary Administrator',
      email: 'admin@storeplus.app',
      password: adminPassword,
      address: '100 Market Street, Suite 400, San Francisco, CA',
      role: Role.ADMIN,
    },
  });

  const ownerLumina = await prisma.user.upsert({
    where: { email: 'owner.lumina@storeplus.app' },
    update: {},
    create: {
      name: 'Lumina Concept Store Owner',
      email: 'owner.lumina@storeplus.app',
      password: ownerPassword,
      address: '245 Mercer Street, SoHo, New York, NY',
      role: Role.STORE_OWNER,
    },
  });

  const ownerKinetix = await prisma.user.upsert({
    where: { email: 'owner.kinetix@storeplus.app' },
    update: {},
    create: {
      name: 'Kinetix Sneaker Hub Founder',
      email: 'owner.kinetix@storeplus.app',
      password: ownerPassword,
      address: '718 Melrose Avenue, Los Angeles, CA',
      role: Role.STORE_OWNER,
    },
  });

  const ownerVelvet = await prisma.user.upsert({
    where: { email: 'owner.velvet@storeplus.app' },
    update: {},
    create: {
      name: 'Velvet Bean Roastery Owner',
      email: 'owner.velvet@storeplus.app',
      password: ownerPassword,
      address: '412 South Congress Avenue, Austin, TX',
      role: Role.STORE_OWNER,
    },
  });

  const userAlex = await prisma.user.upsert({
    where: { email: 'alex.user@storeplus.app' },
    update: {},
    create: {
      name: 'Alexander Benjamin Carter',
      email: 'alex.user@storeplus.app',
      password: userPassword,
      address: '89 Bedford Street, West Village, New York, NY',
      role: Role.USER,
    },
  });

  const userSam = await prisma.user.upsert({
    where: { email: 'sam.user@storeplus.app' },
    update: {},
    create: {
      name: 'Samantha Elizabeth Brooks',
      email: 'sam.user@storeplus.app',
      password: userPassword,
      address: '1540 Abbot Kinney Blvd, Venice, CA',
      role: Role.USER,
    },
  });

  const storeLumina = await prisma.store.upsert({
    where: { email: 'contact@luminastore.app' },
    update: { bannerImage: '/images/store-cover-1.png' },
    create: {
      name: 'Lumina Lifestyle Concept Store',
      email: 'contact@luminastore.app',
      address: '245 Mercer Street, SoHo, New York, NY',
      bannerImage: '/images/store-cover-1.png',
      ownerId: ownerLumina.id,
    },
  });

  const storeKinetix = await prisma.store.upsert({
    where: { email: 'hello@kinetixkicks.app' },
    update: { bannerImage: '/images/store-cover-2.png' },
    create: {
      name: 'Kinetix Urban Sneaker Flagship',
      email: 'hello@kinetixkicks.app',
      address: '718 Melrose Avenue, Los Angeles, CA',
      bannerImage: '/images/store-cover-2.png',
      ownerId: ownerKinetix.id,
    },
  });

  const storeVelvet = await prisma.store.upsert({
    where: { email: 'brew@velvetbeanco.app' },
    update: { bannerImage: '/images/store-cover-3.png' },
    create: {
      name: 'Velvet Bean Artisan Coffee Co',
      email: 'brew@velvetbeanco.app',
      address: '412 South Congress Avenue, Austin, TX',
      bannerImage: '/images/store-cover-3.png',
      ownerId: ownerVelvet.id,
    },
  });

  const seedRatings = [
    { userId: userAlex.id, storeId: storeLumina.id, rating: 5 },
    { userId: userAlex.id, storeId: storeKinetix.id, rating: 4 },
    { userId: userAlex.id, storeId: storeVelvet.id, rating: 5 },
    { userId: userSam.id, storeId: storeLumina.id, rating: 4 },
    { userId: userSam.id, storeId: storeKinetix.id, rating: 5 },
  ];

  for (const item of seedRatings) {
    await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: item.userId,
          storeId: item.storeId,
        },
      },
      update: { rating: item.rating },
      create: item,
    });
  }

  console.log('Seeded StorePlus database:', {
    admin: admin.email,
    stores: [storeLumina.name, storeKinetix.name, storeVelvet.name],
    users: [userAlex.email, userSam.email],
  });
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

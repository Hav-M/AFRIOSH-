const bcrypt = require('bcryptjs');
const { prisma } = require('../src/lib/prisma');

const ADMIN_EMAIL = 'admin@afriosh.com';
const ADMIN_PASSWORD = 'Admin@12345';

const DEFAULT_METHODS = [
  {
    type: 'bank',
    name: 'Commercial Bank of Ethiopia (CBE)',
    bankName: 'Commercial Bank of Ethiopia',
    accountHolder: 'Afriosh Training Center',
    accountNumber: '1000123456789',
    requiresProof: true,
    sortOrder: 1,
  },
  {
    type: 'bank',
    name: 'Awash Bank',
    bankName: 'Awash Bank',
    accountHolder: 'Afriosh Training Center',
    accountNumber: '0123456789012',
    requiresProof: true,
    sortOrder: 2,
  },
  {
    type: 'mobile',
    name: 'Telebirr',
    walletNumber: '+251 911 234 567',
    requiresProof: true,
    sortOrder: 3,
  },
  {
    type: 'mobile',
    name: 'CBE Birr',
    walletNumber: '+251 911 876 543',
    requiresProof: true,
    sortOrder: 4,
  },
  {
    type: 'mobile',
    name: 'Awash Birr',
    walletNumber: '+251 922 111 222',
    requiresProof: true,
    sortOrder: 5,
  },
  {
    type: 'chapa',
    name: 'Chapa Online Checkout',
    isInstant: true,
    requiresProof: false,
    sortOrder: 6,
  },
];

async function seedAdmin() {
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: 'admin', passwordHash: hash },
    create: {
      firstName: 'Admin',
      lastName: 'User',
      email: ADMIN_EMAIL,
      passwordHash: hash,
      role: 'admin',
    },
  });
}

async function seedPaymentMethods() {
  const count = await prisma.paymentMethod.count();
  if (count > 0) return;

  for (const method of DEFAULT_METHODS) {
    await prisma.paymentMethod.create({ data: method });
  }
}

async function main() {
  await seedAdmin();
  await seedPaymentMethods();
  console.log('Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

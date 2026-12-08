// Creates an admin account. Run from Backend/: npm run admin:create
// Never changes an existing account.
const readline = require('readline/promises');
const { Writable } = require('stream');

const { prisma } = require('../src/lib/prisma');
const { hashPassword } = require('../src/utils/password');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function promptForAdmin() {
  let muted = false;
  const output = new Writable({
    write(chunk, encoding, callback) {
      if (!muted) process.stdout.write(chunk, encoding);
      callback();
    },
  });
  const rl = readline.createInterface({ input: process.stdin, output, terminal: true });

  const ask = async (label) => (await rl.question(`${label}: `)).trim();
  const askHidden = async (label) => {
    process.stdout.write(`${label}: `);
    muted = true;
    try {
      return await rl.question('');
    } finally {
      muted = false;
      process.stdout.write('\n');
    }
  };

  try {
    const admin = {
      firstName: await ask('First name'),
      middleName: await ask('Middle name'),
      lastName: await ask('Last name'),
      email: (await ask('Email')).toLowerCase(),
    };
    const password = await askHidden('Password (at least 12 characters)');
    const confirmation = await askHidden('Confirm password');
    return { admin, password, confirmation };
  } finally {
    rl.close();
  }
}

async function main() {
  if (!process.stdin.isTTY) throw new Error('Run this command in an interactive terminal.');

  const { admin, password, confirmation } = await promptForAdmin();

  if (!admin.firstName || !admin.middleName || !admin.lastName) {
    throw new Error('All name fields are required.');
  }
  if (!EMAIL_RE.test(admin.email)) throw new Error('Enter a valid email address.');
  if (password.length < 12) throw new Error('Password must be at least 12 characters.');
  // bcrypt ignores everything after 72 bytes.
  if (Buffer.byteLength(password) > 72) throw new Error('Password must be 72 bytes or less.');
  if (password !== confirmation) throw new Error('Passwords do not match.');

  const existing = await prisma.user.findUnique({ where: { email: admin.email } });
  if (existing) throw new Error('That email already has an account. Nothing was changed.');

  await prisma.user.create({
    data: { ...admin, passwordHash: await hashPassword(password), role: 'admin' },
  });
  console.log(`Admin account created for ${admin.email}`);
}

main()
  .catch((error) => {
    console.error(`Could not create admin: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

/**
 * One-time bootstrap: creates the first admin (and the institute, if it doesn't exist yet).
 * Run it by hand against the database you want — there is deliberately no HTTP route for this.
 *
 *   MONGODB_URI="mongodb+srv://..." npm run create-admin -- \
 *     --email you@college.edu --first Asha --last Verma \
 *     --institute-name "ABC College" --institute-code ABC
 *
 * Optional: --password <value>   (default: a random one, printed once)
 *
 * It refuses to touch an existing account, so it can never reset someone's password. To change an
 * admin's password later use "Forgot password?" on the sign-in page.
 */
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from '../config/database';

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function randomPassword(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.randomBytes(14), (b) => alphabet[b % alphabet.length]).join('');
}

async function main() {
  const email = arg('email')?.trim().toLowerCase();
  const firstName = arg('first')?.trim();
  const lastName = arg('last')?.trim();
  const instituteName = arg('institute-name')?.trim();
  const instituteCode = arg('institute-code')?.trim().toUpperCase();
  const password = arg('password') ?? randomPassword();

  if (!email || !firstName || !lastName || !instituteName || !instituteCode) {
    console.error('Missing options. Required: --email --first --last --institute-name --institute-code');
    process.exit(1);
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    console.error(`"${email}" is not a valid email address.`);
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('The password must be at least 8 characters.');
    process.exit(1);
  }

  await connectDatabase();
  const { User } = await import('../features/users/user.model');
  const { Institute } = await import('../features/institutes/institute.model');

  if (await User.findOne({ email })) {
    console.error(`An account with ${email} already exists — nothing changed.`);
    await disconnectDatabase();
    process.exit(1);
  }

  const existing = await Institute.findOne({ code: instituteCode, isDeleted: false });
  const institute = existing ?? (await Institute.create({ name: instituteName, code: instituteCode }));

  await User.create({
    firstName,
    lastName,
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: 'admin',
    instituteId: institute._id.toString(),
    status: 'active',
  });

  console.log(`${existing ? 'Using existing' : 'Created'} institute ${institute.name} (${institute.code})`);
  console.log('Created admin account');
  console.log(`  Login ID: ${email}`);
  if (!arg('password')) console.log(`  Password: ${password}   <- shown once, change it after you sign in`);
  await disconnectDatabase();
}

main().catch((err) => {
  console.error('Failed:', (err as Error).message);
  process.exit(1);
});

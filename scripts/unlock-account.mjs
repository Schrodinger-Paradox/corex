/**
 * Unlock a locked account and reset login attempts.
 * Usage: node --env-file=.env scripts/unlock-account.mjs testadmin@sdnbvc.edu.in
 */
import mongoose from 'mongoose';

const email = process.argv[2];
if (!email) { console.error('Usage: node scripts/unlock-account.mjs <email>'); process.exit(1); }

await mongoose.connect(process.env.MONGODB_URI);

const result = await mongoose.connection.db.collection('users').updateOne(
  { email: email.toLowerCase() },
  { $set: { loginAttempts: 0, lockUntil: null } }
);

if (result.matchedCount === 0) {
  console.error('User not found:', email);
} else {
  console.log('✅ Unlocked:', email);
}

await mongoose.disconnect();

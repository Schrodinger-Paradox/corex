/**
 * COREX — Create Super Admin
 * Usage: node scripts/create-super-admin.mjs
 *
 * Reads from environment variables:
 *   SA_NAME, SA_EMAIL, SA_LOGIN_ID, SA_PASSWORD, MONGODB_URI, TOTP_ENCRYPTION_KEY
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import argon2 from 'argon2';
import crypto from 'node:crypto';

const REQUIRED = ['MONGODB_URI', 'SA_NAME', 'SA_EMAIL', 'SA_LOGIN_ID', 'SA_PASSWORD', 'TOTP_ENCRYPTION_KEY'];
for (const key of REQUIRED) {
  if (!process.env[key]) { console.error(`Missing: ${key}`); process.exit(1); }
}

await mongoose.connect(process.env.MONGODB_URI);

const UserSchema = new mongoose.Schema({
  name:              String,
  email:             String,
  loginId:           String,
  passwordHash:      String,
  roles:             [String],
  status:            { type: String, default: 'active' },
  tokenVersion:      { type: Number, default: 0 },
  mustChangePassword:{ type: Boolean, default: false },
  isHosteller:       { type: Boolean, default: false },
  phone:             { type: String, default: '' },
  totpSecret:        String,
  totpEnabled:       { type: Boolean, default: false },
  totpRecoveryCodes: [String],
  loginAttempts:     { type: Number, default: 0 },
  lockUntil:         Date,
  departmentId:      mongoose.Schema.Types.ObjectId,
  classId:           mongoose.Schema.Types.ObjectId,
  archivedAt:        Date,
}, { timestamps: true });

const User = mongoose.models.User ?? mongoose.model('User', UserSchema);

const existing = await User.findOne({ email: process.env.SA_EMAIL.toLowerCase() });
if (existing) {
  console.log('Super Admin already exists:', existing.email);
  await mongoose.disconnect();
  process.exit(0);
}

const hash = await argon2.hash(process.env.SA_PASSWORD, { type: argon2.argon2id });

await User.create({
  name:              process.env.SA_NAME,
  email:             process.env.SA_EMAIL.toLowerCase(),
  loginId:           process.env.SA_LOGIN_ID.toLowerCase(),
  passwordHash:      hash,
  roles:             ['SA'],
  mustChangePassword: false,
});

console.log('✅ Super Admin created:', process.env.SA_EMAIL);
await mongoose.disconnect();

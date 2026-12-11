/**
 * COREX — Demo seed
 * Idempotent: safe to run multiple times.
 * Usage: node scripts/seed.mjs
 *
 * Creates:
 *   - 5 departments
 *   - 1 HOD per department
 *   - 2–3 faculty per department
 *   - 6–8 students per department across years
 *   - 1 Security staff, 1 Maintenance, 1 Warden, 1 Campus Admin
 *   - Rooms (Auditorium, Mini Auditorium, Seminar Halls 1-3)
 *   - Sample batch schedules (3rd year BSc CS with AI → 9-to-4)
 *
 * All passwords: Corex@2024  (must be changed in production)
 */

import mongoose from 'mongoose';
import argon2 from 'argon2';

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI not set'); process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
console.log('Connected to MongoDB');

const DEFAULT_PASSWORD = process.env.DEMO_PASSWORD ?? 'Codex2026';
const hash = await argon2.hash(DEFAULT_PASSWORD, { type: argon2.argon2id });

// ── Schema definitions (minimal, matches models) ──────────────────────────

const DeptSchema = new mongoose.Schema({
  name: String, code: String, stream: String,
  hodId: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });
const Dept = mongoose.models.Department ?? mongoose.model('Department', DeptSchema);

const UserSchema = new mongoose.Schema({
  name: String, email: String, loginId: String, passwordHash: String,
  roles: [String], departmentId: mongoose.Schema.Types.ObjectId,
  classId: mongoose.Schema.Types.ObjectId, status: { type: String, default: 'active' },
  tokenVersion: { type: Number, default: 0 }, mustChangePassword: { type: Boolean, default: true },
  isHosteller: Boolean, phone: String, totpEnabled: { type: Boolean, default: false },
  totpSecret: String, totpRecoveryCodes: [String], loginAttempts: { type: Number, default: 0 },
  lockUntil: Date, archivedAt: Date,
}, { timestamps: true });
const User = mongoose.models.User ?? mongoose.model('User', UserSchema);

const RoomSchema = new mongoose.Schema({
  name: String, block: String, floor: Number, number: String,
  type: String, capacity: Number, facilities: [String], active: Boolean,
}, { timestamps: true });
const Room = mongoose.models.Room ?? mongoose.model('Room', RoomSchema);

const ClassSchema = new mongoose.Schema({
  name: String, departmentId: mongoose.Schema.Types.ObjectId,
  year: Number, section: String, advisorId: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });
const Class = mongoose.models.Class ?? mongoose.model('Class', ClassSchema);

const BatchScheduleSchema = new mongoose.Schema({
  departmentId: mongoose.Schema.Types.ObjectId, year: Number, section: String,
  shiftType: String, shiftStart: String, shiftEnd: String, label: String,
}, { timestamps: true });
const BatchSchedule = mongoose.models.BatchSchedule ?? mongoose.model('BatchSchedule', BatchScheduleSchema);

// ── Clear existing demo data ──────────────────────────────────────────────
// Drop collections entirely so stale indexes don't cause conflicts
await Promise.all([
  mongoose.connection.db.dropCollection('departments').catch(() => {}),
  mongoose.connection.db.dropCollection('users').catch(() => {}),
  mongoose.connection.db.dropCollection('rooms').catch(() => {}),
  mongoose.connection.db.dropCollection('classes').catch(() => {}),
  mongoose.connection.db.dropCollection('batchschedules').catch(() => {}),
]);
console.log('Cleared existing data');

// ── Departments ───────────────────────────────────────────────────────────
const deptData = [
  { name: 'BSc Computer Science with AI',  code: 'CSAI', stream: 'Self-Finance' },
  { name: 'BSc Mathematics',               code: 'MATH', stream: 'Aided'        },
  { name: 'BA English Literature',         code: 'ENGL', stream: 'Aided'        },
  { name: 'BCom Commerce',                 code: 'COMM', stream: 'Aided'        },
  { name: 'BSc Physics',                   code: 'PHYS', stream: 'Aided'        },
];
const depts = await Dept.insertMany(deptData);
console.log(`Created ${depts.length} departments`);

// ── Helper ────────────────────────────────────────────────────────────────
async function makeUser({ name, email, loginId, roles, deptId, classId, isHosteller, phone, mustChange = true }) {
  return User.create({
    name, email: email.toLowerCase(), loginId: loginId.toLowerCase(),
    passwordHash: hash, roles, departmentId: deptId ?? null, classId: classId ?? null,
    isHosteller: isHosteller ?? false, phone: phone ?? '',
    mustChangePassword: mustChange,
    status: 'active',
  });
}

// ── Special accounts ─────────────────────────────────────────────────────
await makeUser({ name: 'Campus Administrator', email: 'admin@sdnbvc.edu.in',       loginId: 'admin@sdnbvc.edu.in',       roles: ['CA'], mustChange: false });
await makeUser({ name: 'Gate Security',        email: 'security.gate1@sdnbvc.edu.in', loginId: 'security.gate1@sdnbvc.edu.in', roles: ['SEC'], mustChange: false });
await makeUser({ name: 'Hostel Warden',        email: 'warden@sdnbvc.edu.in',        loginId: 'warden@sdnbvc.edu.in',        roles: ['WRD'], mustChange: false });
await makeUser({ name: 'Maintenance Staff',    email: 'maintenance1@sdnbvc.edu.in',  loginId: 'maintenance1@sdnbvc.edu.in',  roles: ['MNT'], mustChange: false });
console.log('Created special accounts');

// ── Department-specific users ─────────────────────────────────────────────
const deptCodes    = ['csai', 'math', 'engl', 'comm', 'phys'];
const deptNames    = ['CS-AI', 'Math', 'English', 'Commerce', 'Physics'];
const deptLastnames = ['Sharma', 'Rajan', 'Kumar', 'Nair', 'Pillai'];

const hodIds = {};

for (let i = 0; i < depts.length; i++) {
  const dept     = depts[i];
  const code     = deptCodes[i];
  const dname    = deptNames[i];
  const surname  = deptLastnames[i];
  const deptId   = dept._id;

  // HOD
  const hod = await makeUser({
    name:    `Dr. Meena ${surname}`,
    email:   `hod.${code}@sdnbvc.edu.in`,
    loginId: `hod.${code}@sdnbvc.edu.in`,
    roles:   ['HOD'],
    deptId,
    mustChange: false,
  });
  hodIds[String(deptId)] = hod._id;
  await Dept.updateOne({ _id: deptId }, { hodId: hod._id });

  // Faculty × 2
  const fac1 = await makeUser({
    name: `Prof. Priya ${surname}`, email: `priya.${code}@sdnbvc.edu.in`,
    loginId: `priya.${code}@sdnbvc.edu.in`, roles: ['FAC'], deptId,
  });
  await makeUser({
    name: `Prof. Kavitha ${surname}`, email: `kavitha.${code}@sdnbvc.edu.in`,
    loginId: `kavitha.${code}@sdnbvc.edu.in`, roles: ['FAC'], deptId,
  });

  // Classes: year 1, 2, 3 (section A)
  for (let yr = 1; yr <= 3; yr++) {
    const cls = await Class.create({
      name: `${dname} Year ${yr} - A`,
      departmentId: deptId, year: yr, section: 'A',
      advisorId: fac1._id,
    });

    // Students × 6
    for (let s = 1; s <= 6; s++) {
      const rollYear = 2024 - yr + 1;
      const roll = `${rollYear}${code}${String(s).padStart(3, '0')}`;
      await makeUser({
        name:       `Student ${dname.replace('-','')}${yr}${String(s).padStart(2,'0')}`,
        email:      `${roll}@sdnbvc.edu.in`,
        loginId:    `${roll}@sdnbvc.edu.in`,
        roles:      ['STU'],
        deptId,
        classId:    cls._id,
        isHosteller: s <= 2, // first 2 are hostellers
        phone:      `98${String(9000000 + i * 1000 + yr * 100 + s)}`,
      });
    }
  }

  console.log(`  ${dname}: HOD + 2 faculty + 18 students + 3 classes`);
}

// ── Batch schedule: 3rd year BSc CS with AI → 9-to-4 ─────────────────────
const csaiDept = depts.find(d => d.code === 'CSAI');
await BatchSchedule.create({
  departmentId: csaiDept._id, year: 3, section: 'A',
  shiftType: 'NINE_TO_FOUR', shiftStart: '09:00', shiftEnd: '16:00',
  label: '9 to 4',
});
// All other dept/year combos default to Shift 1
for (const dept of depts) {
  for (let yr = 1; yr <= 3; yr++) {
    if (dept.code === 'CSAI' && yr === 3) continue; // already set
    await BatchSchedule.create({
      departmentId: dept._id, year: yr, section: 'A',
      shiftType: 'SHIFT1', shiftStart: '08:50', shiftEnd: '16:30',
      label: 'Shift 1',
    });
  }
}
console.log('Batch schedules created');

// ── Rooms ─────────────────────────────────────────────────────────────────
await Room.insertMany([
  { name: 'Auditorium',      block: 'Main',  floor: 0, number: 'AUD-01',  type: 'auditorium',    capacity: 350, facilities: ['projector', 'mic', 'ac', 'stage'], active: true },
  { name: 'Mini Auditorium', block: 'Main',  floor: 1, number: 'MAUD-01', type: 'auditorium',    capacity: 90,  facilities: ['projector', 'mic', 'ac'],          active: true },
  { name: 'Seminar Hall 1',  block: 'Block A', floor: 1, number: 'SH-01', type: 'seminar_hall',  capacity: 65,  facilities: ['projector', 'whiteboard'],         active: true },
  { name: 'Seminar Hall 2',  block: 'Block A', floor: 2, number: 'SH-02', type: 'seminar_hall',  capacity: 65,  facilities: ['projector', 'whiteboard'],         active: true },
  { name: 'Seminar Hall 3',  block: 'Block B', floor: 1, number: 'SH-03', type: 'seminar_hall',  capacity: 65,  facilities: ['projector', 'whiteboard', 'ac'],   active: true },
]);
console.log('Rooms created');

// ── Testing master account ────────────────────────────────────────────────
await makeUser({
  name: 'Test Super Admin', email: 'testadmin@sdnbvc.edu.in',
  loginId: 'testadmin@sdnbvc.edu.in', roles: ['SA'], mustChange: false,
});
console.log('Test SA account: testadmin@sdnbvc.edu.in / Corex@2024');

// Summary
const userCount = await User.countDocuments();
console.log(`\n✅ Seed complete. Total users: ${userCount}`);
console.log('\nTest accounts (all password: Codex2026):');
console.log('  SA:      testadmin@sdnbvc.edu.in');
console.log('  CA:      admin@sdnbvc.edu.in');
console.log('  HOD(CS): hod.csai@sdnbvc.edu.in');
console.log('  FAC(CS): priya.csai@sdnbvc.edu.in');
console.log('  STU:     2024csai001@sdnbvc.edu.in');
console.log('  SEC:     security.gate1@sdnbvc.edu.in');
console.log('  WRD:     warden@sdnbvc.edu.in');
console.log('  MNT:     maintenance1@sdnbvc.edu.in');

await mongoose.disconnect();

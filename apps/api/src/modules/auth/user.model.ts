import mongoose, { Schema, type Document } from 'mongoose';
import type { Role } from '../../../../../packages/shared/src/roles.ts';

export interface IUser extends Document {
  _id:            mongoose.Types.ObjectId;
  name:           string;
  email:          string;
  loginId:        string;         // register no, staff ID, or email
  passwordHash:   string;
  roles:          Role[];
  departmentId:   mongoose.Types.ObjectId | null;
  classId:        mongoose.Types.ObjectId | null;
  status:         'active' | 'suspended' | 'left' | 'alumni';
  tokenVersion:   number;         // increment to invalidate all tokens
  mustChangePassword: boolean;
  isHosteller:    boolean;
  phone:          string;
  totpSecret:     string | null;  // AES-256 encrypted
  totpEnabled:    boolean;
  totpRecoveryCodes: string[];    // hashed
  loginAttempts:  number;
  lockUntil:      Date | null;
  createdAt:      Date;
  updatedAt:      Date;
  archivedAt:     Date | null;
}

const UserSchema = new Schema<IUser>(
  {
    name:           { type: String, required: true, trim: true },
    email:          { type: String, required: true, lowercase: true, trim: true },
    loginId:        { type: String, required: true, lowercase: true, trim: true },
    passwordHash:   { type: String, required: true, select: false },
    roles:          { type: [String], required: true },
    departmentId:   { type: Schema.Types.ObjectId, ref: 'Department', default: null },
    classId:        { type: Schema.Types.ObjectId, ref: 'Class', default: null },
    status:         { type: String, enum: ['active', 'suspended', 'left', 'alumni'], default: 'active' },
    tokenVersion:   { type: Number, default: 0 },
    mustChangePassword: { type: Boolean, default: true },
    isHosteller:    { type: Boolean, default: false },
    phone:          { type: String, default: '' },
    totpSecret:     { type: String, default: null, select: false },
    totpEnabled:    { type: Boolean, default: false },
    totpRecoveryCodes: { type: [String], select: false, default: [] },
    loginAttempts:  { type: Number, default: 0 },
    lockUntil:      { type: Date, default: null },
    archivedAt:     { type: Date, default: null },
  },
  { timestamps: true },
);

UserSchema.index({ email:   1 }, { unique: true });
UserSchema.index({ loginId: 1 }, { unique: true });
UserSchema.index({ roles:   1 });
UserSchema.index({ departmentId: 1 });
UserSchema.index({ status:  1 });

export const UserModel = mongoose.model<IUser>('User', UserSchema);

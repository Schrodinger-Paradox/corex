import mongoose, { Schema, type Document } from 'mongoose';

export interface IPasswordReset extends Document {
  userId:    mongoose.Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt:    Date | null;
}

const PasswordResetSchema = new Schema<IPasswordReset>({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  tokenHash: { type: String, required: true, select: false },
  expiresAt: { type: Date, required: true },
  usedAt:    { type: Date, default: null },
});

PasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
PasswordResetSchema.index({ userId: 1 });

export const PasswordResetModel = mongoose.model<IPasswordReset>('PasswordReset', PasswordResetSchema);

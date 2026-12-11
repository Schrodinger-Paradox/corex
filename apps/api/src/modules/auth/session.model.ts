import mongoose, { Schema, type Document } from 'mongoose';

export interface ISession extends Document {
  userId:       mongoose.Types.ObjectId;
  refreshHash:  string;
  familyId:     string;      // all tokens in a rotation chain share this
  expiresAt:    Date;
  revokedAt:    Date | null;
  device:       string;
  createdAt:    Date;
}

const SessionSchema = new Schema<ISession>(
  {
    userId:      { type: Schema.Types.ObjectId, ref: 'User', required: true },
    refreshHash: { type: String, required: true, select: false },
    familyId:    { type: String, required: true },
    expiresAt:   { type: Date, required: true },
    revokedAt:   { type: Date, default: null },
    device:      { type: String, default: '' },
  },
  { timestamps: true },
);

SessionSchema.index({ userId:    1 });
SessionSchema.index({ familyId:  1 });
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL

export const SessionModel = mongoose.model<ISession>('Session', SessionSchema);

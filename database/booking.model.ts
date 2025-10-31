import mongoose, { Schema, Model, HydratedDocument, Types } from 'mongoose';

export interface BookingAttrs {
  eventId: Types.ObjectId;
  email: string;
}

export interface Booking extends BookingAttrs {}
export type BookingDoc = HydratedDocument<Booking> & { createdAt: Date; updatedAt: Date };
export type BookingModel = Model<Booking>;

const emailValidator = {
  validator: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  message: 'Invalid email format.',
};

const BookingSchema = new Schema<Booking>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    email: { type: String, required: true, trim: true, validate: emailValidator },
  },
  { timestamps: true, versionKey: false }
);

// Index for faster lookups by event
// Index for faster lookups by event
BookingSchema.index({ eventId: 1 });

// Pre-save: ensure referenced Event exists; validate email format (schema-level) again defensively
BookingSchema.pre('save', async function (next) {
  try {
    const doc = this as HydratedDocument<Booking> & { createdAt: Date; updatedAt: Date };

    // Validate email quickly here as well
    if (!doc.email || !emailValidator.validator(doc.email)) {
      throw new Error('Invalid email format.');
    }

    // Only verify reference when new or when eventId changes
    if (doc.isNew || doc.isModified('eventId')) {
      const EventModel = mongoose.models.Event;
      if (!EventModel) {
        throw new Error('Event model is not registered.');
      }
      const exists = await (EventModel as mongoose.Model<any>).exists({ _id: doc.eventId });
      if (!exists) {
        throw new Error('Referenced eventId does not exist.');
      }
    }

    return next();
  } catch (err) {
    return next(err as Error);
  }
});

export const Booking: BookingModel =
  (mongoose.models.Booking as BookingModel) || mongoose.model<Booking, BookingModel>('Booking', BookingSchema);

export default Booking;

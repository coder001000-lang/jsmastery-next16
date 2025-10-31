import mongoose, { Schema, Model, HydratedDocument } from 'mongoose';

// Event document shape
type Mode = 'online' | 'offline' | 'hybrid' | string;

export interface EventAttrs {
  title: string;
  slug?: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string; // stored as ISO date string (YYYY-MM-DD)
  time: string; // stored as HH:mm (24h)
  mode: Mode;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
}

export interface Event extends EventAttrs {}
export type EventDoc = HydratedDocument<Event> & { createdAt: Date; updatedAt: Date };
export type EventModel = Model<Event>;

// Helpers
const slugify = (title: string): string =>
  title
    .toLowerCase()
    .trim()
    .replace(/['”"“]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const toISODate = (input: string): string => {
  const s = input.trim();
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) {
    throw new Error('Invalid date format; provide a parsable date (e.g., 2025-01-31).');
  }
  // Keep only YYYY-MM-DD (ISO calendar date)
  return d.toISOString().slice(0, 10);
};

const toHHmm = (input: string): string => {
  const s = input.trim().toLowerCase();
  // 12h formats like `7pm`, `7:05 pm`
  const m12 = s.match(/^([1-9]|1[0-2])(?::([0-5]\d))?\s*(am|pm)$/i);
  if (m12) {
    let hour = parseInt(m12[1], 10);
    const minute = m12[2] ? parseInt(m12[2], 10) : 0;
    const ampm = m12[3].toLowerCase();
    if (ampm === 'pm' && hour !== 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  // 24h formats like `07:05`, `7:5`, `2300` or `23:00`
  const m24a = s.match(/^([01]?\d|2[0-3]):([0-5]?\d)$/); // H:MM or HH:MM
  if (m24a) {
    const hh = String(parseInt(m24a[1], 10)).padStart(2, '0');
    const mm = String(parseInt(m24a[2], 10)).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  const m24b = s.match(/^([01]?\d|2[0-3])([0-5]\d)$/); // e.g., 930 => 09:30
  if (m24b) {
    const hh = String(parseInt(m24b[1], 10)).padStart(2, '0');
    const mm = m24b[2];
    return `${hh}:${mm}`;
  }
  throw new Error('Invalid time format; use HH:mm, H:mm, or h[:mm]am/pm.');
};

const nonEmptyString = {
  validator: (v: string) => typeof v === 'string' && v.trim().length > 0,
  message: 'Field is required and cannot be empty.',
};

const nonEmptyStringArray = {
  validator: (v: unknown) => Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === 'string' && s.trim().length > 0),
  message: 'Array must contain at least one non-empty string.',
};

const EventSchema = new Schema<Event>(
  {
    title: { type: String, required: true, trim: true, validate: nonEmptyString },
    slug: { type: String, unique: true, index: true }, // unique slug, auto-generated
    description: { type: String, required: true, trim: true, validate: nonEmptyString },
    overview: { type: String, required: true, trim: true, validate: nonEmptyString },
    image: { type: String, required: true, trim: true, validate: nonEmptyString },
    venue: { type: String, required: true, trim: true, validate: nonEmptyString },
    location: { type: String, required: true, trim: true, validate: nonEmptyString },
    date: { type: String, required: true, trim: true, validate: nonEmptyString },
    time: { type: String, required: true, trim: true, validate: nonEmptyString },
    mode: { type: String, required: true, trim: true, validate: nonEmptyString },
    audience: { type: String, required: true, trim: true, validate: nonEmptyString },
    agenda: { type: [String], required: true, validate: nonEmptyStringArray },
    organizer: { type: String, required: true, trim: true, validate: nonEmptyString },
    tags: { type: [String], required: true, validate: nonEmptyStringArray },
  },
  { timestamps: true, versionKey: false }
);

// Ensure uniqueness at the DB level as a safeguard
EventSchema.index({ slug: 1 }, { unique: true });

// Pre-save: generate slug on new/changed title; normalize date/time; trim arrays
EventSchema.pre('save', function (next) {
  try {
    const doc = this as HydratedDocument<Event> & { createdAt: Date; updatedAt: Date };

    // Normalize/trim array fields
    if (Array.isArray(doc.agenda)) doc.agenda = doc.agenda.map((s) => s.trim());
    if (Array.isArray(doc.tags)) doc.tags = doc.tags.map((s) => s.trim());

    // Generate slug only when title changes or slug is missing
    if (doc.isNew || doc.isModified('title') || !doc.slug) {
      if (!doc.title || !doc.title.trim()) throw new Error('Title is required.');
      doc.slug = slugify(doc.title);
    }

    // Normalize date (YYYY-MM-DD) and time (HH:mm)
    if (doc.isNew || doc.isModified('date')) {
      doc.date = toISODate(doc.date);
    }
    if (doc.isNew || doc.isModified('time')) {
      doc.time = toHHmm(doc.time);
    }

    // Quick check for all required string fields not being empty after trimming
const requiredStrings: Array<keyof Event> = [
      'title',
      'description',
      'overview',
      'image',
      'venue',
      'location',
      'date',
      'time',
      'mode',
      'audience',
      'organizer',
    ];
    for (const k of requiredStrings) {
      const val = doc[k];
      if (typeof val !== 'string' || val.trim().length === 0) {
        throw new Error(`${String(k)} is required and cannot be empty.`);
      }
    }

    // Arrays must remain non-empty
    if (!Array.isArray(doc.agenda) || doc.agenda.length === 0) {
      throw new Error('agenda must contain at least one item.');
    }
    if (!Array.isArray(doc.tags) || doc.tags.length === 0) {
      throw new Error('tags must contain at least one item.');
    }

    return next();
  } catch (err) {
    return next(err as Error);
  }
});

export const Event: EventModel =
  (mongoose.models.Event as EventModel) || mongoose.model<Event, EventModel>('Event', EventSchema);

export default Event;

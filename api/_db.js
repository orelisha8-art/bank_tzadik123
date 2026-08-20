import mongoose from 'mongoose';

let cached = globalThis._mongoose;
if (!cached) {
  cached = globalThis._mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, { dbName: 'bank_app' })
      .then((m) => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

const expenseSchema = new mongoose.Schema({ company: String, amount: Number }, { _id: false });
const incomeSchema = new mongoose.Schema({ source: String, amount: Number }, { _id: false });

const customerSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  fullName: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  balance: { type: Number, required: true },
  expenses: { type: [expenseSchema], default: [] },
  income: { type: [incomeSchema], default: [] },
});

export const Customer = mongoose.models.Customer || mongoose.model('Customer', customerSchema);

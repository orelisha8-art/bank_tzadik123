import { connectDB, Customer } from './_db.js';

function validateCommon({ id, fullName, balance }) {
  if (!/^\d{9}$/.test(id)) return 'ת"ז חייבת להכיל בדיוק 9 ספרות';
  if (!fullName || fullName.trim().length < 4) return 'שם מלא חייב להכיל לפחות 4 תווים';
  if (typeof balance !== 'number' || Number.isNaN(balance) || balance < 0 || balance > 1000000) {
    return 'כסף חייב להיות מספר בין 0 ל-1,000,000';
  }
  return null;
}

export default async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    const customers = await Customer.find({}, { password: 0, __v: 0 }).lean();
    return res.status(200).json(customers);
  }

  if (req.method === 'POST') {
    const { id, fullName, password, balance } = req.body;
    const trimmedName = (fullName || '').trim();

    const error = validateCommon({ id, fullName: trimmedName, balance });
    if (error) return res.status(400).json({ error });
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'ססמא חייבת להכיל לפחות 6 תווים' });
    }

    if (await Customer.findOne({ id })) {
      return res.status(409).json({ error: 'ת"ז זו כבר קיימת במערכת' });
    }
    if (await Customer.findOne({ fullName: trimmedName })) {
      return res.status(409).json({ error: 'שם המשתמש כבר קיים במערכת' });
    }

    const customer = await Customer.create({
      id,
      fullName: trimmedName,
      password,
      balance,
      expenses: [],
    });
    const obj = customer.toObject();
    delete obj.password;
    delete obj._id;
    delete obj.__v;
    return res.status(201).json(obj);
  }

  if (req.method === 'PUT') {
    const originalId = req.query.id;
    const { id, fullName, password, balance } = req.body;
    const trimmedName = (fullName || '').trim();

    const error = validateCommon({ id, fullName: trimmedName, balance });
    if (error) return res.status(400).json({ error });
    if (password && password.length < 6) {
      return res.status(400).json({ error: 'ססמא חייבת להכיל לפחות 6 תווים' });
    }

    if (id !== originalId && (await Customer.findOne({ id }))) {
      return res.status(409).json({ error: 'ת"ז זו כבר קיימת במערכת' });
    }
    if (await Customer.findOne({ fullName: trimmedName, id: { $ne: originalId } })) {
      return res.status(409).json({ error: 'שם המשתמש כבר קיים במערכת' });
    }

    const update = { id, fullName: trimmedName, balance };
    if (password) update.password = password;

    const updated = await Customer.findOneAndUpdate({ id: originalId }, update, {
      new: true,
      projection: { password: 0, __v: 0 },
    }).lean();

    if (!updated) return res.status(404).json({ error: 'לקוח לא נמצא' });
    return res.status(200).json(updated);
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    await Customer.deleteOne({ id });
    return res.status(204).end();
  }

  res.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}

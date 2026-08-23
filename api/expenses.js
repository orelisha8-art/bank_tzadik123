import { connectDB, Customer } from './_db.js';

export default async function handler(req, res) {
  await connectDB();

  if (req.method === 'POST') {
    const { customerId, company, amount } = req.body;
    const amt = Number(amount);
    const customer = await Customer.findOneAndUpdate(
      { id: customerId },
      { $push: { expenses: { company, amount: amt } }, $inc: { balance: -amt } },
      { new: true, projection: { password: 0, __v: 0 } },
    ).lean();
    if (!customer) return res.status(404).json({ error: 'לקוח לא נמצא' });
    return res.status(201).json(customer);
  }

  if (req.method === 'DELETE') {
    const { customerId, index } = req.query;
    const customer = await Customer.findOne({ id: customerId });
    if (!customer) return res.status(404).json({ error: 'לקוח לא נמצא' });

    const [removed] = customer.expenses.splice(Number(index), 1);
    if (removed) customer.balance += removed.amount;
    await customer.save();

    const obj = customer.toObject();
    delete obj.password;
    delete obj._id;
    delete obj.__v;
    return res.status(200).json(obj);
  }

  res.setHeader('Allow', 'POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}

import { connectDB, Customer } from './_db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { username, password } = req.body;

  if (username === 'ADMIN' && password === 'ADMIN') {
    return res.status(200).json({ isAdmin: true });
  }

  await connectDB();
  const customer = await Customer.findOne({ fullName: username, password }).lean();

  if (!customer) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  delete customer.password;
  delete customer._id;
  delete customer.__v;
  return res.status(200).json(customer);
}

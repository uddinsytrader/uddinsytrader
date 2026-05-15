import clientPromise from '../../lib/mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
  const collection = db.collection('orders');

  if (req.method === 'GET') {
    try {
      const orders = await collection.find({}).sort({ createdAt: -1 }).toArray();
      res.status(200).json(orders);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch orders' });
    }
  } else if (req.method === 'POST') {
    try {
      const { customer, items, totalAmount } = req.body;
      const newOrder = {
        _id: `ORD-${Date.now()}`,
        customer,
        items,
        totalAmount,
        paymentMethod: req.body.paymentMethod || 'Cash on Delivery',
        status: 'Pending',
        createdAt: new Date().toISOString()
      };
      await collection.insertOne(newOrder);
      res.status(201).json(newOrder);
    } catch (error) {
      console.error('Order saving error:', error);
      res.status(500).json({ error: 'Failed to save order', message: error.message || error.toString() });
    }
  } else if (req.method === 'PUT') {
    try {
      const { id, status } = req.body;
      await collection.updateOne({ _id: id }, { $set: { status } });
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update order status' });
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.body;
      await collection.deleteOne({ _id: id });
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete order' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

import clientPromise from '../../lib/mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
  const collection = db.collection('settings');

  if (req.method === 'GET') {
    try {
      const settings = await collection.findOne({ type: 'payment' });
      res.status(200).json(settings || { jazzcash: '', easypaisa: '', bankName: '', bankAccount: '', bankTitle: '', whatsapp: '', shippingRate: 0 });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch settings' });
    }
  } else if (req.method === 'PUT') {
    try {
      const { jazzcash, easypaisa, bankName, bankAccount, bankTitle, whatsapp, shippingRate } = req.body;
      const updatedSettings = { type: 'payment', jazzcash, easypaisa, bankName, bankAccount, bankTitle, whatsapp, shippingRate: Number(shippingRate) || 0 };
      await collection.updateOne({ type: 'payment' }, { $set: updatedSettings }, { upsert: true });
      res.status(200).json(updatedSettings);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update payment settings' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

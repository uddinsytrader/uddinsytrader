import clientPromise from '../../lib/mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
  const collection = db.collection('subbrands');

  if (req.method === 'GET') {
    try {
      const subbrands = await collection.find({}).toArray();
      res.status(200).json({ subbrands });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch subbrands' });
    }
  } else if (req.method === 'POST') {
    try {
      const { newSubBrand } = req.body;
      newSubBrand._id = `subbrand-${Date.now()}`;
      await collection.insertOne(newSubBrand);
      res.status(201).json(newSubBrand);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save subbrand' });
    }
  } else if (req.method === 'PUT') {
    try {
      const { updatedSubBrand } = req.body;
      const id = updatedSubBrand._id;
      delete updatedSubBrand._id;
      await collection.updateOne({ _id: id }, { $set: updatedSubBrand });
      res.status(200).json({ ...updatedSubBrand, _id: id });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update subbrand' });
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.body;
      await collection.deleteOne({ _id: id });
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete subbrand' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

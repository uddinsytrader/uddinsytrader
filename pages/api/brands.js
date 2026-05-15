import clientPromise from '../../lib/mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
  const collection = db.collection('brands');

  if (req.method === 'GET') {
    try {
      const brands = await collection.find({}).toArray();
      res.status(200).json({ brands });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch brands' });
    }
  } else if (req.method === 'POST') {
    try {
      const { newBrand } = req.body;
      newBrand._id = `brand-${Date.now()}`;
      await collection.insertOne(newBrand);
      res.status(201).json(newBrand);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save brand' });
    }
  } else if (req.method === 'PUT') {
    try {
      const { updatedBrand } = req.body;
      const id = updatedBrand._id;
      delete updatedBrand._id;
      await collection.updateOne({ _id: id }, { $set: updatedBrand });
      res.status(200).json({ ...updatedBrand, _id: id });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update brand' });
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.body;
      await collection.deleteOne({ _id: id });
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete brand' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

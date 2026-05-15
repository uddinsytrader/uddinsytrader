import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
  const collection = db.collection('products');

  if (req.method === 'GET') {
    try {
      const products = await collection.find({}).toArray();
      res.status(200).json({ products });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  } else if (req.method === 'POST') {
    try {
      const { newProduct } = req.body;
      newProduct.slug = { current: newProduct.name.toLowerCase().replace(/ /g, '-') };
      
      const result = await collection.insertOne(newProduct);
      res.status(201).json({ ...newProduct, _id: result.insertedId });
    } catch (error) {
      res.status(500).json({ error: 'Failed to save product' });
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.body;
      let queryId = id;
      try { queryId = new ObjectId(id); } catch(e) {}
      await collection.deleteOne({ $or: [{ _id: id }, { _id: queryId }] });
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete product' });
    }
  } else if (req.method === 'PUT') {
    try {
      const { updatedProduct } = req.body;
      const id = updatedProduct._id;
      let queryId = id;
      try { queryId = new ObjectId(id); } catch(e) {}
      delete updatedProduct._id; // Remove _id from update body
      
      updatedProduct.slug = { current: updatedProduct.name.toLowerCase().replace(/ /g, '-') };
      
      await collection.updateOne({ $or: [{ _id: id }, { _id: queryId }] }, { $set: updatedProduct });
      res.status(200).json({ ...updatedProduct, _id: id });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update product' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

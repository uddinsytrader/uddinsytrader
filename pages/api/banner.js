import clientPromise from '../../lib/mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
  const collection = db.collection('banners');

  if (req.method === 'GET') {
    try {
      const banners = await collection.find({}).toArray();
      res.status(200).json(banners);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch banners' });
    }
  } else if (req.method === 'PUT') {
    try {
      const { updatedBannerArray } = req.body;
      
      // Replace all banners with the new array
      await collection.deleteMany({});
      if (updatedBannerArray && updatedBannerArray.length > 0) {
        await collection.insertMany(updatedBannerArray);
      }
      
      res.status(200).json(updatedBannerArray);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update banner data' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

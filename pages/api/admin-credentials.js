import clientPromise from '../../lib/mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
  const collection = db.collection('admin');

  // Check session
  const cookies = req.headers.cookie || '';
  if (!cookies.includes('admin_session=')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'PUT') {
    try {
      const { newUsername, newPassword, currentPassword } = req.body;
      const current = await collection.findOne({});
      
      if (currentPassword !== current.password) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }
      
      const updated = {
        username: newUsername || current.username,
        password: newPassword || current.password
      };
      
      await collection.updateOne({}, { $set: updated });
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update credentials' });
    }
  } else {
    res.setHeader('Allow', ['PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

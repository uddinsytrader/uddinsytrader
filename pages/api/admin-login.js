import clientPromise from '../../lib/mongodb';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { username, password } = req.body;

    const client = await clientPromise;
    const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
    const adminCollection = db.collection('admin');

    const adminCredentials = await adminCollection.findOne({});

    if (username === adminCredentials.username && password === adminCredentials.password) {
      // Set a simple session cookie (valid 8 hours)
      const sessionToken = Buffer.from(`${username}:${Date.now()}`).toString('base64');
      res.setHeader('Set-Cookie', `admin_session=${sessionToken}; Path=/; HttpOnly; Max-Age=28800; SameSite=Strict`);
      res.status(200).json({ success: true });
    } else {
      res.status(401).json({ error: 'Invalid username or password' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

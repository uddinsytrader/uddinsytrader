export default function handler(req, res) {
  res.setHeader('Set-Cookie', 'admin_session=; Path=/; HttpOnly; Max-Age=0; SameSite=Strict');
  res.status(200).json({ success: true });
}

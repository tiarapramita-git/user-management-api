import pool from '../config/db.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';
import bcrypt from 'bcryptjs';

// Ambil semua user (opsional untuk admin)
export const getUsers = async (req, res) => {
  const { rows } = await pool.query('SELECT id, username, email, role, avatar_url FROM users');
  res.json(rows);
};

// Upload avatar ke Cloudinary
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const uploadStream = () =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'avatars' },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });

    const result = await uploadStream();
    const { id } = req.user;

    await pool.query(
      'UPDATE users SET avatar_url = $1, updated_at = NOW() WHERE id = $2',
      [result.secure_url, id]
    );

    res.json({ message: 'Avatar uploaded', url: result.secure_url });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
};

// ✅ Update profil user sendiri
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id; // dari token JWT
    const { username, email, password } = req.body;

    // Validasi input
    if (email && !email.includes('@')) {
      return res.status(400).json({ message: 'Email tidak valid' });
    }
    if (password && password.length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter' });
    }

    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const query = `
      UPDATE users
      SET
        username = COALESCE($1, username),
        email = COALESCE($2, email),
        password = COALESCE($3, password),
        updated_at = NOW()
      WHERE id = $4
      RETURNING id, username, email, role, avatar_url, updated_at
    `;
    const values = [username, email, hashedPassword, userId];
    const { rows } = await pool.query(query, values);

    res.json({ message: 'Profil berhasil diperbarui', user: rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Gagal update profil', error: err.message });
  }
};
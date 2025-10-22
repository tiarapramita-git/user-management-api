import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
dotenv.config();

console.log("✅ .env berhasil dimuat");
console.log("🌩️ Coba konek ke Cloudinary dengan data berikut:");
console.log({
  name: process.env.CLOUDINARY_NAME,
  key: process.env.CLOUDINARY_KEY ? "OK" : "MISSING",
  secret: process.env.CLOUDINARY_SECRET ? "OK" : "MISSING"
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET
});

console.log("🚀 Mulai upload ke Cloudinary...");

const uploadPromise = cloudinary.uploader.upload('./profil.jpg', { folder: 'avatars', timeout: 60000 });

uploadPromise
  .then(result => console.log('✅ Upload sukses:', result.secure_url))
  .catch(err => console.error('❌ Upload gagal:', err));

// Mengenkripsi file CSV menjadi data.enc (AES-256-GCM, kunci dari PBKDF2).
// Pemakaian:
//   node encrypt.js "Price List LCD icell.csv" "PASSWORD_ANDA"
// Hasil: data.enc  (file inilah yang di-upload ke GitHub, BUKAN file CSV-nya)

const fs = require('fs');
const crypto = require('crypto');

const [, , input, password, output = 'data.enc'] = process.argv;

if (!input || !password) {
  console.log('Pemakaian: node encrypt.js "Price List LCD icell.csv" "PASSWORD" [data.enc]');
  process.exit(1);
}

const ITER = 600000;
const salt = crypto.randomBytes(16);
const iv = crypto.randomBytes(12);
const key = crypto.pbkdf2Sync(password, salt, ITER, 32, 'sha256');

const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
const encrypted = Buffer.concat([
  cipher.update(fs.readFileSync(input)),
  cipher.final(),
  cipher.getAuthTag(), // WebCrypto mengharapkan tag di akhir ciphertext
]);

fs.writeFileSync(
  output,
  JSON.stringify({
    v: 1,
    iter: ITER,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    data: encrypted.toString('base64'),
  })
);

console.log('Selesai: ' + output + ' (' + (encrypted.length / 1024).toFixed(1) + ' KB)');

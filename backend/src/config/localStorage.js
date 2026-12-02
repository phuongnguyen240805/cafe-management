const fs = require('fs/promises');
const path = require('path');
const root = process.env.UPLOAD_DIR || '/app/uploads';
module.exports = { from(bucket) {
  if (!['product-images', 'payment-proofs'].includes(bucket)) throw Error('Unknown upload bucket');
  return {
    async upload(filename, buffer, options = {}) {
      try {
        if (!/^image\/(jpeg|png|webp|gif)$/.test(options.contentType || '')) throw Error('Only JPEG, PNG, WebP and GIF images are allowed');
        if (buffer.length > 8 * 1024 * 1024) throw Error('Image exceeds 8 MB');
        const destination = path.resolve(root, bucket, filename);
        if (!destination.startsWith(path.resolve(root, bucket) + path.sep)) throw Error('Invalid upload path');
        await fs.mkdir(path.dirname(destination), { recursive: true });
        await fs.writeFile(destination, buffer);
        return { data: { path: filename }, error: null };
      } catch (error) { return { data: null, error }; }
    },
    getPublicUrl(filename) { return { data: { publicUrl: `/uploads/${bucket}/${filename}` } }; }
  };
} };

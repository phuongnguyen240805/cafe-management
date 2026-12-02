import React, { useState } from 'react';

/** Reserve image space and keep a useful visual if a product image is unavailable. */
export default function CafeImage({ src, alt, eager = false, width = 1200, height = 900, ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  return <img {...props} src={!src || failedSrc === src ? '/images/coffee-ritual.jpg' : src} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" onError={() => setFailedSrc(src)} />;
}

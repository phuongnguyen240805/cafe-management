import React, { useState } from 'react';

/** Reserve image space and keep a useful visual if a product image is unavailable. */
export default function CafeImage({ src, alt, fallbackSrc = '/images/coffee-ritual.jpg', eager = false, width = 1200, height = 900, ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  return <img {...props} src={!src || failedSrc === src ? fallbackSrc : src} alt={failedSrc === src && src ? `Illustrative café photograph; original photo unavailable. ${alt}` : alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" onError={() => setFailedSrc(src)} />;
}

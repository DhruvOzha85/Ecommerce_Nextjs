"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

const FALLBACK_IMAGE = "/images/logo.png";

type ProductImageProps = Omit<ImageProps, "src"> & {
  src?: string | null;
};

export default function ProductImage({
  src,
  alt,
  ...rest
}: ProductImageProps) {
  const initialSrc =
    src && src.trim().length > 0 ? src.trim() : FALLBACK_IMAGE;
  const [imgSrc, setImgSrc] = useState(initialSrc);

  return (
    <Image
      {...rest}
      src={imgSrc}
      alt={alt}
      unoptimized
      onError={() => {
        if (imgSrc !== FALLBACK_IMAGE) {
          setImgSrc(FALLBACK_IMAGE);
        }
      }}
    />
  );
}

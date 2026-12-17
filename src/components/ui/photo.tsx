import { Package } from "lucide-react";
import Image from "next/image";

type Props = { src: string; alt: string; sizes: string; priority?: boolean };

export function Photo({ src, alt, sizes, priority }: Props) {
  return (
    <div className="relative grid aspect-square w-full place-items-center overflow-hidden bg-canvas text-muted">
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} loading={priority ? "eager" : "lazy"} className="object-cover" />
      ) : (
        <Package size={24} aria-hidden />
      )}
    </div>
  );
}

export function Thumb({ src }: { src: string }) {
  return (
    <div className="w-12 shrink-0 overflow-hidden rounded-md border border-line">
      <Photo src={src} alt="" sizes="48px" />
    </div>
  );
}

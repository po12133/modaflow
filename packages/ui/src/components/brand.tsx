import Image from "next/image";
import Link from "next/link";
import { BRAND_ASSETS, BRAND_NAME, type BrandAsset } from "../config/brand";
import { cn } from "../lib/utils";

export function LogoMark({ className }: { className?: string }) {
  const { src, width, height } = BRAND_ASSETS.appIcon;
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt=""
      aria-hidden="true"
      className={cn("size-8 shrink-0 rounded-[22%]", className)}
    />
  );
}

interface BrandLogoProps {
  asset?: BrandAsset;
  className?: string;
  priority?: boolean;
}

export function BrandLogo({ asset = BRAND_ASSETS.horizontalCompact, className, priority }: BrandLogoProps) {
  return (
    <Image
      src={asset.src}
      width={asset.width}
      height={asset.height}
      alt={BRAND_NAME}
      priority={priority}
      className={cn("h-auto w-[180px] max-w-full", className)}
    />
  );
}

export function Brand({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex shrink-0 items-center", className)}>
      <BrandLogo priority />
    </Link>
  );
}

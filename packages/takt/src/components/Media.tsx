"use client";
import { type ReactNode, useState, useRef } from "react";
import { Button } from "./Button.js";
import { Dialog } from "./Overlays.js";
import { Icon } from "./Icon.js";
import { IconButton } from "./IconButton.js";
export interface GalleryImage {
  src: string;
  alt: string;
}
export interface FileEntry {
  id: string;
  name: string;
  href?: string;
  meta?: string;
  thumbnail?: string;
}

export interface FileTriggerProps {
  onSelect: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  maxSize?: number;
  capture?: "user" | "environment";
  children: ReactNode;
}
export function FileTrigger({
  onSelect,
  accept,
  multiple = false,
  disabled = false,
  maxSize,
  capture,
  children,
}: FileTriggerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [error, set] = useState(false);
  return (
    <div className="tk-pile">
      <input
        type="file"
        ref={input}
        hidden
        multiple={multiple}
        capture={capture}
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          const invalid = files.some(
            (f) => maxSize != null && f.size > maxSize,
          );
          set(invalid);
          if (!invalid && files.length) onSelect(files);
        }}
      />
      <Button
        icon="upload"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        {children}
      </Button>
      {error && <span role="alert">File exceeds the size limit.</span>}
    </div>
  );
}

export interface PhotoCaptureProps {
  onCapture: (file: File) => void;
  label?: string;
  disabled?: boolean;
  capture?: "user" | "environment";
}
export function PhotoCapture({
  onCapture,
  label = "Take photo",
  disabled = false,
  capture = "environment",
}: PhotoCaptureProps) {
  return (
    <FileTrigger
      accept="image/*"
      capture={capture}
      disabled={disabled}
      onSelect={(files) => onCapture(files[0])}
    >
      {label}
    </FileTrigger>
  );
}

export interface ImageProps {
  src: string;
  alt: string;
  width?: number;
  fit?: "cover" | "contain";
  fallback?: ReactNode;
}
export function Image({
  src,
  alt,
  width,
  fit = "cover",
  fallback,
}: ImageProps) {
  const [failed, set] = useState<string>();
  return failed === src || !src ? (
    <>{fallback ?? <span role="status">{alt || "Image unavailable"}</span>}</>
  ) : (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="tk-visual"
      width={width}
      style={{ objectFit: fit, borderRadius: "var(--tk-radius)" }}
      onError={() => set(src)}
    />
  );
}

export interface ThumbnailProps {
  src: string;
  alt: string;
  size?: number;
}
export function Thumbnail({ src, alt, size = 56 }: ThumbnailProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{
        objectFit: "cover",
        borderRadius: "var(--tk-radius)",
        maxWidth: "100%",
      }}
      loading="lazy"
    />
  );
}

export interface LightboxProps {
  images: readonly GalleryImage[];
  index: number | null;
  onChange: (index: number | null) => void;
  title?: string;
}
export function Lightbox({
  images,
  index,
  onChange,
  title = "Photos",
}: LightboxProps) {
  const i = index ?? 0;
  const image = images[i];
  return (
    <Dialog
      open={index !== null && !!image}
      onOpenChange={(v) => {
        if (!v) onChange(null);
      }}
    >
      <Dialog.Content
        title={title}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" && i > 0) onChange(i - 1);
          if (e.key === "ArrowRight" && i < images.length - 1) onChange(i + 1);
        }}
      >
        {image && <Image src={image.src} alt={image.alt} />}
        <div className="tk-between">
          <IconButton
            label="Previous image"
            icon="arrow-left"
            disabled={!i}
            onClick={() => onChange(i - 1)}
          />
          {image?.alt}
          <IconButton
            label="Next image"
            icon="arrow-right"
            disabled={i >= images.length - 1}
            onClick={() => onChange(i + 1)}
          />
        </div>
      </Dialog.Content>
    </Dialog>
  );
}

export interface ImageGridProps {
  images: readonly GalleryImage[];
  size?: number;
  onSelect: (index: number) => void;
}
export function ImageGrid({ images, size = 86, onSelect }: ImageGridProps) {
  return (
    <div className="tk-lineup">
      {images.map((image, i) => (
        <button
          className="tk-photo"
          type="button"
          key={i}
          onClick={() => onSelect(i)}
        >
          <Thumbnail src={image.src} alt={image.alt} size={size} />
        </button>
      ))}
    </div>
  );
}

export interface ImageGalleryProps {
  images: readonly GalleryImage[];
  title?: string;
  size?: number;
}
export function ImageGallery({
  images,
  title = "Gallery",
  size = 86,
}: ImageGalleryProps) {
  const [index, set] = useState<number | null>(null);
  return (
    <section className="tk-pile">
      <strong>{title}</strong>
      <ImageGrid images={images} size={size} onSelect={set} />
      <Lightbox images={images} index={index} onChange={set} title={title} />
    </section>
  );
}

export interface ImageAnnotatorProps {
  src: string;
  alt: string;
  value: readonly { x: number; y: number }[];
  onChange: (points: { x: number; y: number }[]) => void;
  disabled?: boolean;
}
export function ImageAnnotator({
  src,
  alt,
  value,
  onChange,
  disabled = false,
}: ImageAnnotatorProps) {
  const [cursor, move] = useState({ x: 50, y: 50 });
  return (
    <div className="tk-pile">
      <button
        type="button"
        className="tk-screen tk-photo"
        disabled={disabled}
        aria-label={alt + ". Arrow keys move the pin. Enter places it."}
        onKeyDown={(e) => {
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          const step = (dir: string, opposite: string) =>
            e.key === dir ? 2 : e.key === opposite ? -2 : 0;
          const clamp = (v: number) => Math.max(0, Math.min(100, v));
          move({
            x: clamp(cursor.x + step("ArrowRight", "ArrowLeft")),
            y: clamp(cursor.y + step("ArrowDown", "ArrowUp")),
          });
        }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          onChange([
            ...value,
            e.detail
              ? {
                  x: ((e.clientX - r.left) * 100) / r.width,
                  y: ((e.clientY - r.top) * 100) / r.height,
                }
              : cursor,
          ]);
        }}
      >
        <img src={src} className="tk-visual" width="100%" alt={alt} />
        {[...value, cursor].map(({ x, y }, i) => (
          <span
            className="tk-pin"
            data-cursor={i === value.length}
            key={i}
            style={{ top: y + "%", left: x + "%" }}
          >
            {i === value.length ? "+" : i + 1}
          </span>
        ))}
      </button>
      <Button
        disabled={disabled || !value.length}
        icon="undo"
        onClick={() => onChange(value.slice(0, -1))}
      >
        Undo
      </Button>
    </div>
  );
}

export interface FileListProps {
  items: readonly FileEntry[];
  onRemove?: (id: string) => void;
  emptyText?: string;
  layout?: "list" | "grid";
}
export function FileList({
  items,
  onRemove,
  emptyText = "No files",
  layout = "list",
}: FileListProps) {
  return (
    <div className={layout === "grid" ? "tk-matrix" : "tk-pile"}>
      {!items.length && emptyText}
      {items.map((f) => (
        <div key={f.id} className={layout === "grid" ? "tk-slab" : "tk-lineup"}>
          {f.thumbnail ? (
            <Thumbnail src={f.thumbnail} alt="" />
          ) : (
            <Icon name="document" />
          )}
          <div className="tk-spread">
            {f.href ? (
              <a href={f.href} download={f.name}>
                {f.name}
              </a>
            ) : (
              f.name
            )}
            <small className="tk-subtext">{f.meta}</small>
          </div>
          {onRemove && (
            <IconButton
              label={"Remove " + f.name}
              icon="close"
              onClick={() => onRemove(f.id)}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** FileList with its grid layout fixed. */
export interface FileGridProps extends Omit<FileListProps, "layout"> {}
export function FileGrid(props: FileGridProps) {
  return <FileList {...props} layout="grid" />;
}

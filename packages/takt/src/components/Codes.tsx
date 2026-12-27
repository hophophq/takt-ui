import JsBarcode from "jsbarcode";

export interface BarcodeProps {
  value: string;
  format?: "ean8" | "ean13" | "code128";
  height?: number;
  moduleWidth?: number;
  showText?: boolean;
}
export function Barcode({
  value,
  format = "code128",
  height = 64,
  moduleWidth = 2,
  showText = true,
}: BarcodeProps) {
  const out: { encodings?: { text: string; data: string }[] } = {};
  try {
    if (format === "code128" && !/^[ -~]+$/.test(value)) throw Error();
    JsBarcode(out, value, { format, flat: true });
  } catch {
    return <span role="alert">Check the {format.toUpperCase()} value.</span>;
  }
  const bits = out.encodings?.map((e) => e.data).join("") ?? "";
  const label = out.encodings?.map((e) => e.text).join("") || value;
  const width = (bits.length + 24) * moduleWidth;
  return (
    <svg
      className="tk-visual"
      role="img"
      aria-label={label}
      width={width}
      height={height + 32}
      viewBox={"0 0 " + width + " " + (height + 32)}
    >
      <rect width="100%" height="100%" fill="var(--tk-paper)" />
      <g fill="var(--tk-paper-ink)" shapeRendering="crispEdges">
        {[...bits].map(
          (bit, i) =>
            bit === "1" && (
              <rect
                key={i}
                x={(12 + i) * moduleWidth}
                y="6"
                width={moduleWidth}
                height={height}
              />
            ),
        )}
      </g>
      {showText && (
        <text
          x="50%"
          y={height + 24}
          textAnchor="middle"
          fill="var(--tk-paper-ink)"
        >
          {label}
        </text>
      )}
    </svg>
  );
}

import QRCode from "qrcode";

export async function Qr({
  value,
  size = 120,
}: {
  value: string;
  size?: number;
}) {
  const svg = await QRCode.toString(value, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
  });
  return (
    <span
      role="img"
      aria-label="QR code"
      style={{ width: size, height: size, display: "inline-block" }}
      dangerouslySetInnerHTML={{
        __html: svg.replace("<svg", `<svg width="${size}" height="${size}"`),
      }}
    />
  );
}

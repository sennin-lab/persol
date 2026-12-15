import { QRCodeSVG } from 'qrcode.react';

// includeMargin で白い余白を付けると、カメラで読み取りやすくなる
export function CardQR({ value }: { value: string }) {
  return (
    <QRCodeSVG value={value} size={160} fgColor="#172334" bgColor="#ffffff" level="M" includeMargin />
  );
}

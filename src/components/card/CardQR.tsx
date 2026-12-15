import { QRCodeSVG } from 'qrcode.react';

export function CardQR({ value }: { value: string }) {
  return <QRCodeSVG value={value} size={160} fgColor="#172334" bgColor="#ffffff" level="M" />;
}

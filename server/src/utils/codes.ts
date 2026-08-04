import QRCode from "qrcode";
import bwipjs from "bwip-js";

export async function generateQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 220,
    color: { dark: "#0b3d91", light: "#ffffff" }
  });
}

export async function generateBarcodeDataUrl(payload: string): Promise<string> {
  const png = await bwipjs.toBuffer({
    bcid: "code128",
    text: payload,
    scale: 3,
    height: 12,
    includetext: true,
    textxalign: "center",
    backgroundcolor: "ffffff",
    barcolor: "0b3d91"
  });
  return `data:image/png;base64,${png.toString("base64")}`;
}

export function buildTicketNumber(registrationNumber: string): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `HT-${registrationNumber}-${rand}`;
}

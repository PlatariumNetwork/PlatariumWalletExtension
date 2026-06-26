import qrcode from 'qrcode-generator';

/** Draw a QR code onto a canvas (dark on light). */
export function drawQrToCanvas(canvas, text, { margin = 10, dark = '#09090b', light = '#fafafa', size = 148 } = {}) {
  if (!canvas || !text) return;
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  const inner = size - margin * 2;
  const cell = Math.max(1, Math.floor(inner / count));
  const qrSide = count * cell;
  const offset = Math.floor((size - qrSide) / 2);
  canvas.width = size;
  canvas.height = size;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = dark;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
      }
    }
  }
}

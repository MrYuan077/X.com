const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

// Official X logo path used by X/Twitter brand assets (viewBox 0 0 24 24).
const X_LOGO_PATH =
  'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z';

const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256];
const PNG_SIZE = 1024;

const html = `<!DOCTYPE html>
<html>
<body>
<canvas id="c"></canvas>
<script>
const LOGO = ${JSON.stringify(X_LOGO_PATH)};
window.renderIcon = (size) => {
  const canvas = document.getElementById('c');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  // 留出适当透明边距，使图标在 Windows 任务栏/桌面上与系统图标视觉大小一致
  const margin = size * 0.06;
  const boxSize = size - margin * 2;
  const radius = boxSize * 0.22;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(margin, margin, boxSize, boxSize, radius);
  ctx.fillStyle = '#000000';
  ctx.fill();

  // 在较大尺寸下添加极细微描边，确保深色任务栏/壁纸上也能看清圆角轮廓
  if (size >= 24) {
    const strokeWidth = Math.max(1, size * 0.014);
    ctx.beginPath();
    ctx.roundRect(
      margin + strokeWidth / 2,
      margin + strokeWidth / 2,
      boxSize - strokeWidth,
      boxSize - strokeWidth,
      Math.max(0, radius - strokeWidth / 2)
    );
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#ffffff';
  const innerPad = boxSize * 0.21;
  const inner = boxSize - innerPad * 2;
  ctx.translate(margin + innerPad, margin + innerPad);
  ctx.scale(inner / 24, inner / 24);
  ctx.fill(new Path2D(LOGO));
  ctx.restore();

  return canvas.toDataURL('image/png');
};
</script>
</body>
</html>`;

function encodeIco(pngBySize) {
  const sizes = Object.keys(pngBySize)
    .map(Number)
    .sort((a, b) => a - b);
  const headerSize = 6 + 16 * sizes.length;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);

  const chunks = [header];
  let offset = headerSize;

  sizes.forEach((size, index) => {
    const png = pngBySize[size];
    const entry = 6 + index * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    chunks.push(png);
    offset += png.length;
  });

  return Buffer.concat(chunks);
}

function dataUrlToBuffer(dataUrl) {
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 256,
    height: 256,
    show: false,
    webPreferences: {
      offscreen: true
    }
  });

  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));

  const pngBySize = {};
  for (const size of ICO_SIZES) {
    const dataUrl = await win.webContents.executeJavaScript(`renderIcon(${size})`);
    pngBySize[size] = dataUrlToBuffer(dataUrl);
  }

  const largePng = dataUrlToBuffer(
    await win.webContents.executeJavaScript(`renderIcon(${PNG_SIZE})`)
  );

  const assetsDir = path.join(__dirname, '..', 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });
  fs.writeFileSync(path.join(assetsDir, 'icon.png'), largePng);
  fs.writeFileSync(path.join(assetsDir, 'icon.ico'), encodeIco(pngBySize));

  win.close();
  app.quit();
}).catch((error) => {
  console.error(error);
  app.exit(1);
});

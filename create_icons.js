const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Generate official TikTok styled SVG icon
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="110" fill="#000000"/>
  <g transform="translate(108, 90) scale(0.68)">
    <!-- Cyan Shadow Note -->
    <path d="M320,80 C320,130 350,170 410,180 L410,250 C370,250 335,230 320,205 L320,340 C320,420 250,480 170,480 C90,480 30,420 30,340 C30,260 90,200 170,200 C185,200 200,203 214,208 L214,278 C202,271 187,267 170,267 C130,267 100,297 100,340 C100,383 130,413 170,413 C210,413 245,380 245,340 L245,0 L320,0 L320,80 Z" fill="#25F4EE" transform="translate(-12, -10)"/>
    <!-- Red/Pink Shadow Note -->
    <path d="M320,80 C320,130 350,170 410,180 L410,250 C370,250 335,230 320,205 L320,340 C320,420 250,480 170,480 C90,480 30,420 30,340 C30,260 90,200 170,200 C185,200 200,203 214,208 L214,278 C202,271 187,267 170,267 C130,267 100,297 100,340 C100,383 130,413 170,413 C210,413 245,380 245,340 L245,0 L320,0 L320,80 Z" fill="#FE2C55" transform="translate(12, 10)"/>
    <!-- Main White Note -->
    <path d="M320,80 C320,130 350,170 410,180 L410,250 C370,250 335,230 320,205 L320,340 C320,420 250,480 170,480 C90,480 30,420 30,340 C30,260 90,200 170,200 C185,200 200,203 214,208 L214,278 C202,271 187,267 170,267 C130,267 100,297 100,340 C100,383 130,413 170,413 C210,413 245,380 245,340 L245,0 L320,0 L320,80 Z" fill="#FFFFFF"/>
  </g>
</svg>`;

fs.writeFileSync(path.join(iconsDir, 'icon.svg'), svgIcon, 'utf8');
console.log('TikTok SVG icon generated successfully.');


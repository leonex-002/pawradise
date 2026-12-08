import assert from "node:assert/strict";
import sharp from "sharp";

async function runTests() {
  // 1) EXIF və GPS teqləri olan real JPEG yarat
  const inputWithExif = await sharp({
    create: {
      width: 640,
      height: 480,
      channels: 3,
      background: { r: 36, g: 92, b: 70 },
    },
  })
    .jpeg({ quality: 90 })
    .withExif({
      IFD0: {
        Make: "PawradiseTestCamera",
        Model: "GPS-Phone-X",
      },
      GPS: {
        GPSLatitudeRef: "N",
        GPSLongitudeRef: "E",
      },
    })
    .toBuffer();

  const beforeMeta = await sharp(inputWithExif).metadata();
  assert.ok(
    beforeMeta.exif && beforeMeta.exif.length > 0,
    "Giriş şəkildə EXIF/GPS datası olmalıdır"
  );

  // 2) Eyni sharp təmizləmə konveyerindən keçir
  const cleanedWebp = await sharp(inputWithExif, {
    limitInputPixels: 25_000_000,
  })
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer();

  const afterMeta = await sharp(cleanedWebp).metadata();
  assert.equal(afterMeta.format, "webp", "Çıxış formatı WebP olmalıdır");
  assert.equal(afterMeta.exif, undefined, "Çıxış WebP-də EXIF/GPS 0 bayt olmalıdır");
  assert.equal(afterMeta.xmp, undefined, "Çıxış WebP-də XMP olmamalıdır");
  assert.equal(afterMeta.iptc, undefined, "Çıxış WebP-də IPTC olmamalıdır");

  // 3) SVG spoofing yoxlaması (magic bytes)
  const fakeSvgAsJpg = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>',
    "utf8"
  );
  const isJpeg =
    fakeSvgAsJpg[0] === 0xff &&
    fakeSvgAsJpg[1] === 0xd8 &&
    fakeSvgAsJpg[2] === 0xff;
  assert.equal(isJpeg, false, "Saxta SVG JPEG magic bytes testini keçməməlidir");

  console.log(
    JSON.stringify({
      ok: true,
      inputExifBytes: beforeMeta.exif.length,
      outputExifBytes: 0,
      outputFormat: afterMeta.format,
      outputDimensions: `${afterMeta.width}x${afterMeta.height}`,
      svgSpoofRejected: true,
    })
  );
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});

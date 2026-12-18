"""Build compact colour samples for local catalogue photos with Pillow."""
from pathlib import Path
import base64, json
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1] / "public"
samples = {}
for path in sorted((root / "catalog").rglob("*")):
    if path.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
        continue
    with Image.open(path) as image:
        image = ImageOps.exif_transpose(image).convert("RGBA")
        background = Image.new("RGB", image.size, "white")
        background.paste(image, mask=image.getchannel("A"))
        rgb = background.resize((16,16), Image.Resampling.BILINEAR).tobytes()
        samples[path.relative_to(root).as_posix()] = base64.b64encode(rgb).decode()
(root / "photo-samples.json").write_text(json.dumps(samples, separators=(",",":")), encoding="utf8")
print(len(samples), "photos indexed")

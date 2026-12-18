"""Restore curated product photos from the recorded source URLs.

Confirm usage rights and stock before publishing these draft listings.
Requires Pillow and curl.exe on Windows.
"""
import json, subprocess, tempfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps

root=Path(__file__).resolve().parents[1]
items=json.loads((root/"content/curated-catalogue.json").read_text(encoding="utf8"))
out=root/"public/catalog/curated"
out.mkdir(parents=True,exist_ok=True)

def fetch(item):
    index,entry=item
    file=out/(str(index)+".webp")
    if file.exists(): return
    with tempfile.TemporaryDirectory() as tmp:
        raw=Path(tmp)/"photo"
        subprocess.run(["curl.exe","-fLsS","--retry","2",entry["source"],"-o",str(raw)],check=True)
        with Image.open(raw) as im:
            im=ImageOps.exif_transpose(im).convert("RGBA")
            im.thumbnail((900,900),Image.Resampling.LANCZOS)
            canvas=Image.new("RGB",(960,960),"white")
            canvas.paste(im,((960-im.width)//2,(960-im.height)//2),im)
            canvas.save(file,"WEBP",quality=90)
with ThreadPoolExecutor(max_workers=8) as pool:
    list(pool.map(fetch,enumerate(items)))
print("Verified",len(items),"catalogue photo paths")

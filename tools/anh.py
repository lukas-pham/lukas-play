"""Tạo ảnh WebP cho trang từ ảnh JPG trong img/: bản gốc và bản nửa cỡ cho màn nhỏ.
Chạy lại mỗi khi thêm hoặc thay ảnh dự án:  python3 tools/anh.py   (cần Pillow)
Ảnh JPG vẫn giữ: og:image dùng img/rally.jpg, và là bản dự phòng."""
from pathlib import Path
from PIL import Image

IMG = Path(__file__).resolve().parent.parent / 'img'
for jpg in sorted(IMG.glob('*.jpg')):
    im = Image.open(jpg).convert('RGB')
    w, h = im.size
    im.save(jpg.with_suffix('.webp'), 'WEBP', quality=78, method=6)
    im.resize((w // 2, h // 2), Image.LANCZOS).save(IMG / f'{jpg.stem}-{w // 2}.webp', 'WEBP', quality=78, method=6)
    print(jpg.name, w, 'x', h, '→', jpg.stem + '.webp,', f'{jpg.stem}-{w // 2}.webp')

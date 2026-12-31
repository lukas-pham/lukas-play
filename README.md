# Hailuu Studio

https://hailuustudio.com · Trang giới thiệu các game và ứng dụng web của Hailuu Studio (trước đây là Lukas Play): Hairpin Coast, Viên Đá Đầu Tiên, Ember Cape, Sushi Đảo Nhỏ, Rally Đường Đất, Phòng Xả Xì Trét, Thị Lực Online.

Site tĩnh (HTML/CSS/JS thuần, không cần build, không có server).

## Chạy thử

```bash
python3 -m http.server 8830
# mở http://localhost:8830
```

Mở thẳng `index.html` cũng chạy. Cần mạng để tải font Google (Unbounded, Be Vietnam Pro).

## Bố cục

Không dùng lưới thẻ. Trang là một chuỗi "sân khấu" cuộn dọc:

- **Đầu trang**: chữ lớn "Chơi ngay. Không cần cài." và bộ bài: mỗi lá là ảnh điện thoại của một dự án, xoè ra, nghiêng theo con trỏ; bấm lá nào thì cuộn tới dự án đó.
- **Dải chữ chạy** nghiêng màu cam nối sang phần dự án.
- **Mỗi dự án một khối toàn màn hình**, nền theo màu của dự án, cắt chéo nối khối sau, đổi bên trái/phải xen kẽ: số thứ tự khổng lồ làm nền, tên dự án cỡ lớn, khung trình duyệt nghiêng + điện thoại chồng lên (trượt nhẹ khi cuộn), 3 điểm nổi bật thành nhãn dán.
- **Đang nấu…**: ô chờ dự án tiếp theo.
- **Template** (`#template`): hai trang bán hàng mẫu, không nằm trong danh sách dự án. Ảnh `img/stillwarm*`, `img/fieldcrate*`.
- **Liên hệ** (`#lien-he`): link email và nút chép địa chỉ. Đổi email thì sửa cả `href` và chữ của `#mail` trong `index.html` và `en/index.html`.
- Chỉ mục chương (01/03 · tên dự án) hiện ở giữa mép trên (máy tính) hoặc mép dưới (điện thoại).

Tôn trọng `prefers-reduced-motion` (tắt chuyển động, dải chữ đứng yên).

## Thêm dự án mới

1. Chụp ảnh: máy tính 960×600 (`img/<ten>.jpg`) và điện thoại 375×760 ở tỉ lệ điểm ảnh 2 (`img/<ten>-m.jpg`).
2. Thêm một mục vào `js/projects.js` (chú thích đầu tệp giải thích từng trường). Trang tự xếp dự án mới nhất lên đầu (trừ dự án có `ghim: true`, luôn đứng đầu), tự đánh số, tự thêm vào bộ bài và dải chữ.

Dự án chưa có link online thì để `link: ''`: nút hiện "Sắp mở".

Sau khi sửa `js/` hoặc `css/`, đổi số `?v=` ở các thẻ `<script>`/`<link>` trong `index.html` (vd `?v=20261212`). Cloudflare cho trình duyệt giữ JS/CSS 4 tiếng, không đổi số thì người đã vào trang vẫn thấy bản cũ.

## Hai ngôn ngữ

Tiếng Việt ở `/` (`index.html`), tiếng Anh ở `/en/` (`en/index.html`), dùng chung `css/`, `js/`, `img/`. Sửa chữ hoặc đổi số `?v=` thì sửa ở cả hai tệp HTML. Chữ của từng dự án: khối `en` trong `js/projects.js` (dự án chưa có bản tiếng Anh thì đặt `chiTiengViet: true`). Chữ do JS dựng (nút, nhãn): bảng `T` đầu `js/main.js`.

## Cấu trúc

| Tệp | Vai trò |
|---|---|
| `index.html` | Khung trang: thanh trên, đầu trang, dải chữ, chỗ chứa các khối, "Đang nấu", liên hệ, chân trang |
| `en/index.html` | Trang tiếng Anh, cùng khung |
| `css/style.css` | Toàn bộ giao diện, hiệu ứng hiện dần, responsive |
| `js/projects.js` | Dữ liệu dự án (`window.DU_AN`) |
| `js/main.js` | Dựng bộ bài, dải chữ, các khối từ dữ liệu; hiện dần khi cuộn, trượt nhẹ (parallax), chỉ mục chương |
| `img/` | Ảnh chụp các dự án |

© 2026 Hailuu Studio.

## SEO

- `<head>` của `index.html` có `canonical`, Open Graph, và JSON-LD (`Organization` + `ItemList` các dự án). Thêm dự án mới vào `js/projects.js` thì thêm luôn một mục vào `ItemList` (danh sách hiện bằng JS, JSON-LD là chỗ máy tìm kiếm đọc link chắc chắn nhất).
- `robots.txt`, `sitemap.xml`, `404.html` (có `404.html` thì Cloudflare Pages trả mã 404 cho đường dẫn sai thay vì trả trang chủ).
- Biểu tượng `img/favicon.svg`, `favicon.ico` (16/32/48) và `img/icon-96.png` (dự phòng cho Google và công cụ không đọc SVG; đừng đổi địa chỉ các tệp này), `img/icon-180.png` (iPhone, và là logo trong JSON-LD).

## Ảnh

Trang dùng ảnh WebP tạo từ các ảnh JPG trong `img/`: `ten.webp` (đúng cỡ) và `ten-480.webp` / `ten-m-375.webp` (nửa cỡ, cho màn nhỏ). Thêm hoặc thay ảnh JPG thì chạy `python3 tools/anh.py` (cần Pillow). Giữ lại ảnh JPG: `og:image` dùng `img/rally.jpg`.

## Hai trang bán hàng mẫu

`/food/` (Stillwarm, đồ ăn vừa ra bếp) và `/vegetables/` (Fieldcrate, rau củ). Cửa hàng hư cấu, không gửi đơn đi đâu: giỏ và đơn chỉ nằm trong `localStorage` của người xem. Trang chủ giới thiệu hai trang này ở mục **Template** (`#template`, viết thẳng trong `index.html` và `en/index.html`); cố ý không đưa vào `js/projects.js`.

| Tệp | Vai trò |
|---|---|
| `lib/cua-hang.js` | Lõi chung: ngày nhận, tồn kho giả lập, khung giờ, gỡ món bị vướng, đặt / sửa / huỷ |
| `lib/preact-htm.js` | Preact + htm 3.1.1 (bản standalone, giấy phép MIT và Apache 2.0) |
| `<trang>/hang.js` | Danh sách hàng, giá, ngày bán, giờ có hàng. Sửa hàng ở đây |
| `<trang>/app.js`, `style.css` | Giao diện từng trang |

Sửa JS/CSS thì đổi số `?v=` trong `<trang>/index.html`. Tham số thử: `?fresh`, `?now=2026-12-29T10:00`, `?fail=stock`, `?fail=send`.

Ảnh:
- Đồ ăn: Wikimedia Commons, CC0 hoặc phạm vi công cộng. Nguồn từng ảnh ở `food/img/SOURCES.txt`. `/clothing/` cũ được `_redirects` chuyển về `/food/`.
- Rau củ: [Fruits-360](https://github.com/fruits-360/fruits-360-original-size), Mihai Oltean, CC BY-SA 4.0. Ảnh trong `vegetables/img/` đã tách nền và chỉnh sáng, vẫn theo CC BY-SA 4.0; **phải giữ dòng ghi nguồn ở chân trang**.

/* Danh sách dự án. Thêm dự án mới: chép một mục, sửa nội dung, đặt ảnh vào img/.
   - loai: 'game' hoặc 'ung-dung'
   - ngay: ngày cập nhật gần nhất (YYYY-MM-DD); trang xếp mới nhất lên đầu
   - ghim: true để luôn đứng đầu trang, bất kể ngày; bỏ dòng này thì xếp theo ngày như thường
   - beta: true nếu đang thử nghiệm (hiện nhãn "Beta" và nút "Chơi bản beta"); bỏ dòng này khi ra bản chính thức
   - link: địa chỉ chạy online; '' nếu chưa có (nút hiện "Sắp mở")
   - anh: ảnh máy tính 960×600; anhDt: ảnh điện thoại dọc 750×1520
   - mau: nền (bg), chữ (ink), màu nhấn (accent) của cả khối, lấy theo màu của dự án
   - diem: 3 điểm nổi bật, hiện thành nhãn dán quanh ảnh (nên ngắn, dưới ~60 ký tự) */
window.DU_AN = [
  {
    id: 'hairpin-coast',
    ten: 'Hairpin Coast',
    loai: 'game',
    ngay: '2026-12-18',
    ghim: true,
    beta: true,
    link: 'https://hairpincoast.hailuustudio.com/',
    anh: 'img/hairpin.jpg',
    anhDt: 'img/hairpin-m.jpg',
    mau: { bg: '#1d2230', ink: '#fbf6ea', accent: '#f0612a' },
    khauHieu: 'Đổ đèo từ hồ mù sương xuống biển.',
    moTa: 'Game lái xe 3D chạy thẳng trên trình duyệt. Một con đường 4,2 km từ Hồ Sương xuống Bãi Gió, đổ hơn 200 m, qua 3 cua tay áo. Chạy tính giờ, lần sau đua với bóng ma của chính kỷ lục mình. Game đang ở bản beta: chơi được trọn chặng đầu tiên và vẫn đang được phát triển thêm.',
    diem: ['Vách đá, rừng thông, mặt đường ướt soi bóng trời', 'Đua với bóng ma kỷ lục của chính mình', 'Bàn phím, tay cầm hoặc cảm ứng; có bản tiếng Anh'],
  },
  {
    id: 'sushi-dao-nho',
    ten: 'Sushi Đảo Nhỏ',
    loai: 'game',
    ngay: '2026-12-11',
    link: 'https://sushistore.hailuustudio.com/',
    anh: 'img/sushi.jpg',
    anhDt: 'img/sushi-m.jpg',
    mau: { bg: '#0d2b4a', ink: '#fbf4e4', accent: '#ff8a5a' },
    khauHieu: 'Sáng ra khơi câu cá. Tối về bán sushi.',
    moTa: 'Game pixel art: lái thuyền ra bãi cá, thả câu rồi kéo căng dây với từng con cá. Ở nhà trồng lúa, nuôi gà bò; tối mở quán, nấu món và mang ra cho khách. Tiền kiếm được để nâng cấp cần câu, thuyền và quán.',
    diem: ['7 loài cá, có cá ngừ vây xanh hiếm dưới Vực Xanh', '10 món từ cá tự câu, lúa tự trồng, trứng sữa tự nuôi', 'Đồ hoạ pixel và âm nhạc đều tạo bằng code'],
  },
  {
    id: 'rally-duong-dat',
    ten: 'Rally Đường Đất',
    loai: 'game',
    ngay: '2026-12-24',
    link: 'https://duaxe.hailuustudio.com/',
    anh: 'img/rally.jpg?v=20261224',
    anhDt: 'img/rally-m.jpg?v=20261224',
    mau: { bg: '#2a1c11', ink: '#f6eee0', accent: '#ff6a1a' },
    khauHieu: 'Tạo phòng. Rủ bạn bè. Tung skill hạ nhau.',
    moTa: 'Đua rally online với bạn bè: tạo phòng, gửi link là vào, không cần tài khoản. Mới có chế độ chiến đấu: nhặt hòm đồ trên đường, tung pháo đuổi, đổ dầu, móc kéo hay húc trâu. Vẫn còn đua thường và chạy một mình phá kỷ lục.',
    diem: ['Mới: chế độ chiến đấu với 8 skill', 'Đua online tối đa 10 xe, mời bằng link hoặc mã phòng', '9 chặng, có 1 chặng chạy đêm và 1 chặng bí mật'],
  },
  {
    id: 'xa-xi-tret',
    ten: 'Phòng Xả Xì Trét',
    loai: 'game',
    ngay: '2026-12-09',
    link: 'https://xaxitret.hailuustudio.com/',
    anh: 'img/xa-xi-tret.jpg',
    anhDt: 'img/xa-xi-tret-m.jpg',
    mau: { bg: '#ffd84a', ink: '#1d1a16', accent: '#e8402f' },
    khauHieu: 'Bực sếp? Ném cà chua đi.',
    moTa: 'Game xả bực cho dân văn phòng. Ném cà chua, dép tổ ong, bánh kem vào nhân vật lật đật; đánh kiểu gì cũng bật dậy, không máu me. Bé Shiba dẫn chuyện, such wow.',
    diem: ['Dép tổ ong, bánh kem, vợt bóng bàn, búa hơi', 'Tự tạo nhân vật, dán ảnh mặt (ảnh chỉ nằm trong máy bạn)', 'Bé Shiba hỏi hôm nay bực cỡ nào'],
  },
  {
    id: 'thi-luc-online',
    ten: 'Thị Lực Online',
    loai: 'ung-dung',
    ngay: '2026-12-01',
    link: 'https://visioncheck.hailuustudio.com/',
    anh: 'img/thi-luc.jpg',
    anhDt: 'img/thi-luc-m.jpg',
    mau: { bg: '#e8f1fb', ink: '#0c2340', accent: '#1f7ae0' },
    khauHieu: 'Kiểm tra mắt tại nhà trong 10 phút.',
    moTa: 'Sáu bài sàng lọc mắt ngay trên trình duyệt. Cỡ chữ tính theo màn hình và khoảng cách thật của bạn; mỗi bài có hình động và giọng đọc hướng dẫn. Là công cụ sàng lọc, không thay cho khám bác sĩ.',
    diem: ['Thị lực, tương phản, sắc giác, loạn thị, Amsler, đỏ–xanh', 'Đo màn hình bằng thẻ ngân hàng hoặc CCCD', 'Không cần tài khoản, kết quả nằm trong máy'],
  },
];

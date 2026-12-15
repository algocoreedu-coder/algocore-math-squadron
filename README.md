# Math Squadron

Phiên ôn 1:1 sau bài học Cambridge Primary Mathematics Stage 6, Unit 10. Nội dung bám Buổi 1 của AlgoCore về ước lượng và nhân với số có một chữ số.

[Chơi trên GitHub Pages](https://algocoreedu-coder.github.io/algocore-math-squadron/) · [Ôn 6 thẻ Estimate & Match](https://algocoreedu-coder.github.io/algocore-math-squadron/practice.html)

## Nhịp ôn khoảng 30 phút

Học viên dùng giấy nháp và tự chọn đáp án. Dành khoảng 50–55 giây mỗi câu cho bước tính và xem phản hồi, khoảng 6–8 phút để bay và đấu boss, và khoảng 2 phút để giải thích cách làm sau các chặng. Nhịp thực tế tùy thời gian học viên suy nghĩ và số lần chơi lại. Đồng hồ trong game đếm thời gian đã ôn.

| Chặng | Sáu câu ôn | Boss |
|---|---|---|
| Vịnh ước lượng | Làm tròn thừa số lớn đến hàng trăm và ước lượng tích | Cá Đuối |
| Eo biển giá trị hàng | Tính tích chính xác và kiểm tra số nhớ | Song Dực |
| Quần đảo kiểm lỗi | Sửa sai theo hàng hoặc kiểm tra độ lớn | Hải Long |
| Vịnh tổng ôn | Xen kẽ ước lượng với tích chính xác | Hạm đội Lam |

## Cách chơi

- Dùng phím mũi tên hoặc WASD để lái và giữ Space để bắn. Trên màn hình cảm ứng, kéo trong vùng bay để lái và bắn. Nút **Tự bắn** dùng được với cả hai cách điều khiển.
- Bắt đầu với 3 mạng và 1 luồng đạn. Hạ máy bay mang dấu **+** rồi lái qua vật phẩm rơi để mở một câu Toán. Mỗi câu đúng từ vật phẩm nâng thêm một luồng đạn, tối đa 5. Câu bỏ lỡ xuất hiện ở trạm ôn trước boss và tính vào điểm chặng.
- Trả lời sai đặt lại chuỗi đúng. Năm câu đúng liên tiếp cộng một mạng. Trúng đạn hoặc va chạm làm mất một mạng và đưa hỏa lực về một luồng. Hết mạng kết thúc lượt chơi. Học viên có thể thử lại chặng hoặc trận boss hiện tại.
- Đúng ít nhất 5 trong 6 câu của chặng để gặp boss chuẩn. Boss khó có nhiều máu hơn và bắn dày hơn. Hạ boss để sang chặng kế tiếp. Số mạng, hỏa lực và chuỗi đúng được mang sang chặng mới.

## Mã nguồn và triển khai

`game.js` điều khiển giao diện và nhập liệu. `flight.js` điều khiển trận đấu và tiến độ. `flight-view.js` vẽ vùng bay. `questions.js` chứa nội dung Toán.

```sh
python build.py docs/index.html
```

GitHub Pages phục vụ thư mục `docs` trên nhánh `main`. HTML đã dựng nhúng hình ảnh, phông và mã chạy game. Giấy phép Montserrat nằm trong `assets/montserrat-OFL.txt`. Cảnh biển pixel được tạo bởi `paint_ocean.py`. [Bản ôn tĩnh](docs/practice.html) chạy độc lập.

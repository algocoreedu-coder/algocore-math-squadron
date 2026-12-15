# Math Squadron

Trò chơi **Estimate & Match** của AlgoCore Education cho Cambridge Primary Mathematics Stage 6, Unit 10, buổi 1.

[Mở game trên GitHub Pages](https://algocoreedu-coder.github.io/algocore-math-squadron/)

1. Làm tròn thừa số lớn đến hàng trăm gần nhất rồi ước lượng tích.
2. Bấm **Đã tính xong** và chọn máy bay mang đáp án bằng chuột, chạm hoặc phím **1–3**.
3. Tính tích chính xác và chọn lại. Ghép đúng cả hai kết quả được một điểm. Giáo viên có thể ghi thêm một điểm khi học viên giải thích được cách làm.

Giáo viên có thể mở lượt mẫu **312 × 3** trong mục **Cách chơi**.

## Mã nguồn và triển khai

Sửa giao diện trong `game.template.html` và `game.css`. Luồng chơi và dữ liệu sáu thẻ nằm trong `game.js`.

```sh
python build.py docs/index.html
```

Mở `docs/index.html` để thử tại máy. GitHub Pages phục vụ thư mục `docs` trên nhánh `main`. Tệp HTML chứa sẵn hình ảnh, phông chữ và mã chạy game. Phông Montserrat đi kèm giấy phép trong `assets/montserrat-OFL.txt`. Cảnh biển pixel được tạo bởi `paint_ocean.py`.

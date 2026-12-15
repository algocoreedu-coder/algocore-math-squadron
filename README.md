# Math Squadron

Game lái máy bay và luyện nhân dành cho Cambridge Primary Mathematics Stage 6, Unit 10 của AlgoCore Education.

[Chơi trên GitHub Pages](https://algocoreedu-coder.github.io/algocore-math-squadron/) · [Ôn 6 thẻ Estimate & Match](https://algocoreedu-coder.github.io/algocore-math-squadron/practice.html)

## Cách chơi

- Dùng phím mũi tên hoặc WASD để lái và giữ Space để bắn. Trên màn hình cảm ứng, chạm và kéo trong vùng bay để lái và bắn. Nút **Tự bắn** dùng được với cả hai cách điều khiển.
- Bắt đầu với 3 mạng và 1 luồng đạn. Trong mỗi đợt có hai máy bay mang vật phẩm **×2**. Hạ máy bay rồi lái qua vật phẩm để mở một câu ước lượng hoặc tính tích.
- Trả lời đúng sẽ có 2 luồng đạn. Câu sai đặt lại chuỗi đúng. Năm câu đúng liên tiếp được thêm một mạng. Trúng đạn hoặc va vào máy bay địch làm mất một mạng và đưa hỏa lực về 1 luồng. Hết mạng kết thúc lượt chơi.
- Qua ba đợt sẽ gặp boss. Đúng từ 5 câu trong 6 cơ hội sẽ gặp boss chuẩn. Boss khó có nhiều máu hơn, bắn rộng hơn và nhanh hơn.

## Mã nguồn và triển khai

- `game.js` điều khiển giao diện, vòng lặp và nhập liệu. `flight.js` điều khiển trận đấu và tính điểm.
- `flight-view.js` vẽ vùng bay và máy bay. `questions.js` chứa bộ câu hỏi.
- `game.template.html` và `game.css` chứa giao diện. `docs/practice.html` là bản ôn sáu thẻ dùng độc lập.

```sh
python build.py docs/index.html
```

Mở `docs/index.html` để chơi thử tại máy. GitHub Pages phục vụ thư mục `docs` trên nhánh `main`. Tệp HTML đã dựng chứa sẵn hình ảnh, phông và mã chạy game. Giấy phép Montserrat nằm trong `assets/montserrat-OFL.txt`. Cảnh biển pixel được tạo bởi `paint_ocean.py`.

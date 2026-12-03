# TFT Coach

Overlay gợi ý khi chơi TFT: đọc ảnh màn hình 1920x1080, bản tiếng Việt, mùa 19 (19.1).

## Cài trên máy Windows khác

1. Cài Python 3.12 (tick "Add to PATH").
2. Trong thư mục này chạy: `python -m pip install pillow==13.0.0 numpy==2.5.5 opencv-python-headless==5.1.0.95`
3. Cài hoặc giải nén Tesseract 5.5 sao cho có file `tools/tesseract/tesseract.exe`.
4. Bỏ vào `tools/tesseract/tessdata/`: `vie.traineddata` và `eng.traineddata` từ tessdata_fast (file sau đổi tên thành `eng_fast.traineddata`); `vie.traineddata` và `eng.traineddata` từ tessdata_best (đổi tên thành `vie_best.traineddata`, `eng_best.traineddata`).
5. Mở `chay_overlay.bat`.

Các bước trên chưa được thử trên máy khác.

Ảnh chụp trận (`captures/`, `shots/`) không nằm trong repo vì có tên người chơi khác và nội dung riêng tư. Phần lớn file trong `test/` và `tft/check.py` cần các ảnh đó để chạy.

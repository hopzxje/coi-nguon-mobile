# Cội Nguồn

Ứng dụng phả hệ dòng họ chạy trên iPhone và Android, xây bằng Expo SDK 58, React Native và TypeScript.

## Chạy thử

```bash
npm install
npx expo start
```

Mở Expo Go trên điện thoại và quét mã QR. Máy tính và điện thoại cần cùng mạng. Các thư viện đang dùng đều có trong Expo Go của SDK tương ứng.

## Bản đầu có gì

- Tổng quan dòng họ: số thành viên, thế hệ, các chi và vị khởi đầu.
- Cây phả hệ toàn bộ hoặc theo từng chi của các nhánh con trai. Chọn một chi để xem cây của chi hoặc lọc theo từng đời. Vợ/chồng đứng ngang hàng; cây dừng ở con gái và chồng của cô ấy.
- Lịch âm dương Việt Nam: xem hai loại ngày trên cùng lịch tháng, chuyển tháng và xem chi tiết ngày đã chọn. Hai ngày rằm họ 15/1 và 14/7 âm lịch được đánh dấu nổi bật, có lối tắt để mở nhanh.
- Tìm thành viên theo tên, kể cả tìm không dấu.
- Hồ sơ với ảnh, năm sinh/mất, quê quán, tiểu sử và quan hệ gia đình.
- Thêm/sửa người trong họ, người phối ngẫu và cha mẹ.
- Lưu dữ liệu cục bộ trên thiết bị. Dữ liệu ban đầu là ví dụ; có thể tạo phả hệ trống trong Cài đặt.

## Giới hạn hiện tại

Dữ liệu lưu bằng AsyncStorage trên từng thiết bị, chưa mã hóa, chưa có tài khoản, đồng bộ hoặc sao lưu. Đừng dùng bản này để chia sẻ thông tin nhạy cảm của người còn sống. Việc gỡ app hoặc thay thiết bị có thể làm mất dữ liệu. Ảnh được sao chép vào vùng tài liệu của app trên thiết bị.

## Kiểm tra

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
npx expo export --platform android
npx expo export --platform ios
```

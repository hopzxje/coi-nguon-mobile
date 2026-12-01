# Cội Nguồn

Ứng dụng phả hệ dòng họ chạy trên iPhone và Android, xây bằng Expo SDK 58, React Native và TypeScript.

## Chạy thử

```bash
npm install
npx expo start
```

Mở Expo Go trên điện thoại và quét mã QR. Máy tính và điện thoại cần cùng mạng. Dự án có `.env.local` trỏ tới Supabase của Cội Nguồn. Bảng, hai Edge Functions và tài khoản admin đã được khởi tạo.

## Đăng nhập và Supabase

- Tên đăng nhập thành viên: họ tên không dấu, viết liền với năm sinh (ví dụ `nguyenvanminh1985`). Nếu trùng, hệ thống thêm `2`, `3`... ở cuối.
- Admin đăng nhập bằng email đã tạo trong Supabase và mật khẩu riêng do admin đặt.
- Mật khẩu nhập lần đầu là năm sinh gồm 4 chữ số; ứng dụng buộc đổi mật khẩu ngay sau khi đăng nhập. Mật khẩu năm sinh dễ đoán, nên admin chỉ cấp riêng cho thành viên và yêu cầu họ đổi ngay.
- Admin thêm người còn sống để tạo hồ sơ và tài khoản cùng lúc. Chỉ admin sửa gia phả; thành viên xem.
- `.env.local` chỉ chứa URL và khóa publishable. Không đặt secret hoặc service role key trong ứng dụng.

Khởi tạo Supabase project `aruqfkxzevrmovgmkwwm`:

1. Schema từ [schema.sql](supabase/schema.sql) và hai Edge Functions `create-member`, `change-password` đã triển khai lên project. Các hàm dùng biến môi trường do Supabase cấp: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
2. Tài khoản admin đã được tạo và liên kết với gia phả. Nếu dựng project khác, tạo người dùng admin trong Authentication > Users với mật khẩu mạnh và bật Auto confirm user.
3. Với project khác, thay email trong [bootstrap-admin.sql](supabase/bootstrap-admin.sql) rồi chạy SQL Editor để liên kết admin với gia phả. Sau đó đăng nhập trong app bằng email admin và mật khẩu vừa tạo.
4. Khởi động lại `npx expo start --clear` sau khi đổi `.env.local`.

Ứng dụng chỉ hiển thị gia phả lấy từ Supabase. Dữ liệu từng lưu trên thiết bị trước đây không tự chuyển lên cơ sở dữ liệu chung; cần chuyển riêng nếu muốn giữ lại. Ảnh chân dung cục bộ cũng chưa đồng bộ lên Supabase.

## Bản đầu có gì

- Tổng quan dòng họ: số thành viên, thế hệ, các chi và vị khởi đầu.
- Cây phả hệ toàn bộ hoặc theo từng chi của các nhánh con trai. Chọn một chi để xem cây của chi hoặc lọc theo từng đời. Vợ/chồng đứng ngang hàng; cây dừng ở con gái và chồng của cô ấy.
- Lịch âm dương Việt Nam: xem hai loại ngày trên cùng lịch tháng, chuyển tháng và xem chi tiết ngày đã chọn. Hai ngày rằm họ 15/1 và 14/7 âm lịch được đánh dấu nổi bật ngay trên lịch.
- Admin có tab Lịch để thêm, sửa, xóa sự kiện dương lịch hoặc âm lịch; có thể chọn ngày một lần hoặc lặp lại hằng năm. Ngày âm lặp hằng năm chỉ hiện ở tháng thường, không lặp thêm trong tháng nhuận cùng số. Sự kiện lưu cùng gia phả trên Supabase và thành viên chỉ xem.
- Tìm thành viên theo tên, kể cả tìm không dấu.
- Hồ sơ với ảnh, năm sinh/mất, quê quán, tiểu sử và quan hệ gia đình.
- Thêm/sửa người trong họ, người phối ngẫu và cha mẹ.
- Đăng nhập, quyền admin/thành viên và lưu gia phả dùng chung qua Supabase khi cấu hình xong.

## Giới hạn hiện tại

Ảnh chân dung cũ chỉ tồn tại trên thiết bị, chưa được đồng bộ qua Supabase. Tên đăng nhập chứa năm sinh và mật khẩu ban đầu bằng năm sinh có thể đoán được; nên dùng tính năng đổi mật khẩu ngay lần đăng nhập đầu.

## Kiểm tra

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
npx expo export --platform android
npx expo export --platform ios
```

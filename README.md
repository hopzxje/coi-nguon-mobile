# Cội Nguồn

Ứng dụng phả hệ dòng họ chạy trên iPhone và Android, xây bằng Expo SDK 58, React Native và TypeScript.

## Chạy thử

```bash
npm install
npx expo start
```

Mở Expo Go trên điện thoại và quét mã QR. Máy tính và điện thoại cần cùng mạng. Dự án có `.env.local` trỏ tới Supabase của Cội Nguồn. Bảng, các Edge Functions và tài khoản admin cần được triển khai trên Supabase.

## Đăng nhập và Supabase

- Tên đăng nhập thành viên: họ tên không dấu, viết liền với năm sinh (ví dụ `nguyenvanminh1985`). Nếu trùng, hệ thống thêm `2`, `3`... ở cuối.
- Admin đăng nhập bằng email đã tạo trong Supabase và mật khẩu riêng do admin đặt.
- Mật khẩu nhập lần đầu là năm sinh gồm 4 chữ số; ứng dụng buộc đổi mật khẩu ngay sau khi đăng nhập. Mật khẩu năm sinh dễ đoán, nên admin chỉ cấp riêng cho thành viên và yêu cầu họ đổi ngay.
- Admin thêm người còn sống để tạo hồ sơ và tài khoản cùng lúc. Admin xem được cây phả hệ và quản lý tài khoản: tìm thành viên, xem trạng thái, đặt lại mật khẩu tạm theo năm sinh. Chỉ admin sửa gia phả; thành viên xem.
- Thay đổi gia phả và lịch được đẩy realtime đến thành viên đang mở app. Bảng `clan_state` cần nằm trong publication `supabase_realtime` như `schema.sql`.
- `.env.local` chỉ chứa URL và khóa publishable. Không đặt secret hoặc service role key trong ứng dụng.

Khởi tạo Supabase project `aruqfkxzevrmovgmkwwm`:

1. Chạy schema từ [schema.sql](supabase/schema.sql) và triển khai ba Edge Functions `create-member`, `change-password`, `manage-accounts` lên project. Các hàm dùng biến môi trường do Supabase cấp: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
2. Tài khoản admin đã được tạo và liên kết với gia phả. Nếu dựng project khác, tạo người dùng admin trong Authentication > Users với mật khẩu mạnh và bật Auto confirm user.
3. Với project khác, thay email trong [bootstrap-admin.sql](supabase/bootstrap-admin.sql) rồi chạy SQL Editor để liên kết admin với gia phả. Sau đó đăng nhập trong app bằng email admin và mật khẩu vừa tạo.
4. Khởi động lại `npx expo start --clear` sau khi đổi `.env.local`.

Ứng dụng chỉ hiển thị gia phả lấy từ Supabase. Dữ liệu từng lưu trên thiết bị trước đây không tự chuyển lên cơ sở dữ liệu chung; cần chuyển riêng nếu muốn giữ lại. Ảnh chân dung cục bộ cũng chưa đồng bộ lên Supabase.

## Chuẩn bị bản phát hành

`app.json` đã có package ID `com.hopzxje.coinguon` cho Android và bundle ID tương ứng cho iOS. `eas.json` có bản `preview` (APK để cài thử) và `production` (bản cho cửa hàng). Cần đăng nhập tài khoản Expo trên máy rồi liên kết dự án EAS trước khi build. Tạo hai biến `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` trong môi trường `preview` và `production` trên EAS; chỉ dùng khóa publishable, tuyệt đối không đưa service role key lên app.

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest build --platform ios --profile production
```

Để nộp cửa hàng còn cần tài khoản Google Play Console/Apple Developer, cấu hình ký ứng dụng, chính sách quyền riêng tư có URL công khai, URL hướng dẫn xóa tài khoản ngoài app cho Google Play, thông tin Data safety/App Privacy, ảnh chụp màn hình và tài khoản dùng thử để đội duyệt app đăng nhập. Xem [release-readiness.md](docs/release-readiness.md) trước khi gửi duyệt.

## Bản đầu có gì

- Tổng quan dòng họ: số thành viên, thế hệ, các chi và vị khởi đầu.
- Cây phả hệ toàn bộ hoặc theo từng chi của các nhánh con trai. Chọn một chi để xem cây của chi hoặc lọc theo từng đời. Vợ/chồng đứng ngang hàng; cây dừng ở con gái và chồng của cô ấy.
- Lịch âm dương Việt Nam: xem hai loại ngày trên cùng lịch tháng, chuyển tháng và xem chi tiết ngày đã chọn. Hai ngày rằm họ 15/1 và 14/7 âm lịch được đánh dấu nổi bật ngay trên lịch.
- Admin có tab Lịch để thêm, sửa, xóa sự kiện dương lịch hoặc âm lịch; có thể chọn ngày một lần hoặc lặp lại hằng năm. Ngày âm lặp hằng năm chỉ hiện ở tháng thường, không lặp thêm trong tháng nhuận cùng số. Sự kiện lưu cùng gia phả trên Supabase và thành viên chỉ xem.
- Trên Android/iPhone, người dùng có thể bật nhắc lịch ở cuối màn Lịch. Admin đặt giờ nhắc chung trong Cấu hình hệ thống (giờ/phút); app xin quyền thông báo và lên lịch trước rằm họ hoặc sự kiện 1 ngày theo giờ đó. Gia phả chưa đặt giờ vẫn dùng 09:00 để giữ lịch nhắc cũ. Lịch nhắc được cập nhật khi mở app và khi dữ liệu Supabase thay đổi trong lúc app đang mở; bản web không gửi thông báo. App lưu tối đa 60 ngày nhắc sắp tới trong khoảng 400 ngày và cần được mở lại để lên lịch cho các năm sau.
- Tìm thành viên theo tên, kể cả tìm không dấu.
- Hồ sơ với ảnh, năm sinh/mất, quê quán, tiểu sử và quan hệ gia đình.
- Thêm/sửa người trong họ, người phối ngẫu và cha mẹ.
- Đăng nhập, quyền admin/thành viên và lưu gia phả dùng chung qua Supabase khi cấu hình xong.
- Admin xem cây phả hệ và quản lý tài khoản thành viên. Tính năng đặt lại mật khẩu yêu cầu Edge Function `manage-accounts` đã triển khai.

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

# Kiểm tra trước khi phát hành Cội Nguồn

## Đã kiểm tra trong dự án

- Expo SDK 58, `npx expo-doctor`: 20/20.
- `npx expo lint`, `npx tsc --noEmit`: đạt.
- Bundle JavaScript Android, iOS, web: tạo được. Đây chưa phải APK/AAB/IPA có chữ ký.
- Supabase: truy vấn bảng `accounts`, `clan_state`, `account_deletion_requests` khi chưa đăng nhập trả rỗng; gọi hàm lưu gia phả, tạo thành viên, đổi mật khẩu và gửi yêu cầu xóa khi chưa đăng nhập bị từ chối. Chính sách RLS của bảng yêu cầu xóa giới hạn đọc và ghi theo tài khoản đang đăng nhập.
- `clan_state` nằm trong publication `supabase_realtime`; app đăng ký nhận thay đổi và tự làm mới khi kết nối lại.
- Không có service role key trong các file Git theo dõi. `.env.local` nằm ngoài Git.

## Rủi ro còn lại

- Mật khẩu ban đầu lấy từ năm sinh (`CN#` + năm sinh ở Supabase, người dùng chỉ nhập năm sinh). Người biết họ tên và năm sinh có thể đoán trước lần đăng nhập đầu. Chủ dự án đã chọn giữ cách này; bắt đổi mật khẩu sau lần đầu không loại bỏ rủi ro bị chiếm tài khoản trước đó.
- `npm audit --omit=dev` báo 1 chuỗi phụ thuộc mức vừa: `minimatch` 10.2.6 qua `@expo/fingerprint` và Expo. Đây là công cụ tạo fingerprint của Expo, không phải mã xử lý dữ liệu gia phả; chưa nâng ép phiên bản vì có thể gây lỗi tương thích SDK. Kiểm tra lại khi Expo phát hành bản vá.
- Chưa thử trên thiết bị Android/iPhone thật hoặc thử hai tài khoản cùng lúc. Cần kiểm tra đăng nhập, tạo người, realtime, lịch âm và yêu cầu xóa với tài khoản thử riêng trước khi gửi duyệt.

## Việc cần hoàn tất với tài khoản nhà phát triển

1. Đăng nhập Expo/EAS, khai báo hai biến `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` cho môi trường `preview` và `production`, cấu hình chứng chỉ/khoá ký, tạo APK thử và AAB/IPA phát hành.
2. Kiểm tra package ID/bundle ID `com.hopzxje.coinguon` thuộc quyền dùng của chủ dự án và chưa được dùng cho app khác. Khi đã phát hành, không thể đổi ID mà vẫn giữ cùng app trên cửa hàng.
3. Cung cấp chính sách quyền riêng tư công khai: nêu dữ liệu phả hệ, tên, năm sinh, tiểu sử, dữ liệu đăng nhập, nơi lưu Supabase, người trong họ được xem, thời gian giữ và cách xóa. Google Play yêu cầu URL công khai đang hoạt động, không phải PDF.
4. Cung cấp URL công khai để yêu cầu/hướng dẫn xóa tài khoản bên ngoài app cho Google Play. Trong app đã có nút gửi yêu cầu. Admin phải xử lý yêu cầu trong 30 ngày, xóa tài khoản Auth và xóa/ẩn dữ liệu cá nhân liên quan trong gia phả, rồi xác nhận với người yêu cầu. Nếu người yêu cầu là admin duy nhất, phải bàn giao quyền quản trị trước khi xóa.
5. Điền Data safety trên Play Console và App Privacy trên App Store Connect đúng với hành vi thực tế. Chuẩn bị ảnh màn hình điện thoại, mô tả app và tài khoản thử có dữ liệu mẫu để đội duyệt có thể đăng nhập. Không dùng tài khoản admin thật hoặc dữ liệu cá nhân thật cho đội duyệt.
6. Thử bản signed build trên Android/iPhone thật; thử kết nối mạng yếu, đăng nhập lại, phân quyền admin/thành viên, realtime và biểu mẫu yêu cầu xóa.
7. Kiểm tra quyền thông báo và nhắc lịch cục bộ trên Android/iPhone thật: bật/tắt, đăng xuất, sự kiện âm lịch tháng nhuận, sửa/xóa sự kiện từ thiết bị admin. Khi app bị đóng, sự kiện mới từ Supabase chỉ được lên lịch sau khi người dùng mở app lại.

Không có công cụ nào có thể bảo đảm trước quyết định duyệt của Google hoặc Apple. Nếu app chỉ dành cho một dòng họ cụ thể, cần cân nhắc hình thức phân phối riêng/phù hợp thay vì giả định cửa hàng công khai sẽ duyệt.

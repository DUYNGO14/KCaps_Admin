# Thiết kế: Login demo sáng/tối

## Mục tiêu

Hoàn thiện giao diện login theo ảnh tham khảo, dùng `/login-light.webp` và `/login-dark.webp` theo theme website, đồng thời cung cấp các trạng thái tương tác demo.

## Hành vi

- Trang login là Client Component để dùng theme, xác thực form cơ bản và điều hướng.
- Layout desktop chia hai phần: form bên trái, ảnh thương hiệu bên phải; trên mobile xếp dọc.
- Có nút đổi sáng/tối, form đăng nhập, chuyển sang quên mật khẩu/đăng ký, trạng thái đang gửi và thông báo lỗi/trạng thái.
- Đăng nhập demo với email hợp lệ và mật khẩu không rỗng sẽ chuyển tới `/`.
- Đăng ký/quên mật khẩu/OAuth chỉ hiển thị thông báo demo; không gửi email, tạo tài khoản hay gọi nhà cung cấp.
- Hiển thị nhãn rõ ràng rằng đây chỉ là demo và không có xác thực thật. Không bảo vệ dashboard trong phạm vi này.

## Cách tiếp cận

- **UI demo trên client (được chọn):** không cần dịch vụ ngoài, khớp yêu cầu hiện tại; không cung cấp bảo mật tài khoản.
- Nối auth provider/back-end: có xác thực thật nhưng hiện dự án chưa có cấu hình hoặc tài khoản dịch vụ.
- Xác thực admin qua biến môi trường: thêm session và bảo vệ route, vượt phạm vi demo UI đã chọn.

## Giới hạn và kiểm tra

Giữ nguyên Next.js/React và `next-themes`; dùng hai ảnh trong `public/`. Kiểm tra typecheck/lint và luồng tương tác ở login, forgot password, sign-up, đổi theme và điều hướng demo.

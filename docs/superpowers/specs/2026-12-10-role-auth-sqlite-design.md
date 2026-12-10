# Thiết kế: Đăng nhập và phân quyền admin/staff bằng SQLite local

## Ý định

Thay login demo hardcode bằng auth server-side cho ứng dụng chạy local. Admin tạo tài khoản nhân viên; tài khoản tự đăng ký bị tắt. Login API trả `{ accessToken, refreshToken, role, user }` như yêu cầu.

## Lưu trữ và phiên

- Dùng SQLite local tại `.data/auth.sqlite`, chạy qua module `node:sqlite` có sẵn trong Node 26 hiện tại; không thêm dịch vụ ngoài. `node:sqlite` hiện ở mức Release Candidate, vì vậy cấu hình này chỉ dành cho môi trường local/tạm thời.
- Lưu users (email duy nhất, tên, role, trạng thái, salt/hash mật khẩu) và refresh sessions (hash token, hết hạn, revoked/rotated).
- Hash mật khẩu bằng `scrypt`; access token JWT ký bằng `AUTH_TOKEN_SECRET`, hết hạn 15 phút; refresh token ngẫu nhiên xoay vòng, hết hạn 7 ngày.
- Login API trả object yêu cầu; đặt access/refresh trong cookie HttpOnly, SameSite=Lax, Secure khi production. Client không lưu token trong localStorage.
- Bootstrap admin duy nhất bằng `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_PASSWORD`; không có tài khoản/mật khẩu mặc định trong source.
- Có endpoint login, refresh, logout, current-user và admin-only create/list/deactivate staff. Không gửi mật khẩu/hash trong response.

## Phân quyền

- Roles: `admin` và `staff`.
- Admin-only: quản lý nhân viên (`/staff`), danh mục, CMS và cài đặt. Staff dùng dashboard và các mục nghiệp vụ còn lại.
- Kiểm tra session/role tại server layout/page và từng API/action được bảo vệ; proxy chỉ dùng để chuyển hướng sớm, không thay thế authorization phía server.
- Ẩn các mục admin-only khỏi sidebar của staff và trả 403/redirect nếu truy cập trực tiếp.

## Luồng giao diện

- Login chỉ có email/mật khẩu; bỏ đăng ký/quên mật khẩu/OAuth giả. Login thành công nhận role/user rồi chuyển dashboard.
- Thêm trang quản lý nhân viên cho admin để tạo tài khoản staff, xem danh sách và vô hiệu hóa tài khoản.
- Thêm đăng xuất để revoke refresh session và xóa cookies.

## Giới hạn

SQLite local không dùng cho serverless, nhiều instance hoặc chia sẻ giữa nhiều máy. Các dữ liệu sản phẩm/danh mục hiện tại vẫn ở IndexedDB/localStorage và các trang khác còn dữ liệu mẫu; phạm vi này bảo vệ login, route, API auth và chức năng quản lý nhân viên nhưng chưa chuyển toàn bộ dữ liệu nghiệp vụ thành database dùng chung.

## Cách tiếp cận

- **Auth server-side với SQLite local và JWT/cookies (được chọn):** đáp ứng môi trường local tạm thời, hỗ trợ nhân viên và role mà không thêm dịch vụ.
- Chỉ lưu token ở trình duyệt: không có nguồn tài khoản dùng chung và không thể kiểm soát API an toàn.
- PostgreSQL/auth provider: phù hợp triển khai nhiều máy hơn nhưng không phải môi trường local/tạm thời được chọn.

## Nguồn kỹ thuật

- Node.js SQLite API: https://nodejs.org/api/sqlite.html (Release Candidate trên Node 26; cần chuyển sang driver ổn định khi triển khai lâu dài).

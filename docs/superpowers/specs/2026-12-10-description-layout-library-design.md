# Thiết kế: Bổ sung bố cục vào thư viện mô tả

## Mục tiêu

Thêm một vài bố cục mới vào thư viện hiện tại để người nhập tự chọn khi tạo mô tả. Không tự chọn bố cục theo danh mục sản phẩm. Các block được tạo vẫn chỉnh sửa và sắp xếp như hiện nay.

## Bố cục

- **Mô tả và điểm nổi bật:** phần giới thiệu và các dòng mô tả dạng gạch đầu dòng.
- **Điểm nổi bật và ảnh thực tế:** phần giới thiệu, các dòng mô tả và ảnh minh họa.
- **Bài viết nhiều đoạn:** các phần riêng cho hướng dẫn/giải thích dài.

Thông số chính chỉ dành cho bàn phím, giữ đúng 15 trường cố định hiện có. Với sản phẩm khác, đặc điểm dạng văn xuôi hiển thị thành các dòng mô tả; các cặp tên–giá trị ngắn có thể dùng bảng thông tin linh hoạt. Các bố cục dùng theme website, không tự điền dữ kiện và cho phép chỉnh sửa trực tiếp.

## Cách tiếp cận

- **Bố cục ghép nhiều block và kiểu danh sách dòng trong thư viện hiện tại (đề xuất):** mỗi lựa chọn thêm nhóm block vào nội dung hiện có; người dùng có thể sửa, xóa và kéo sắp xếp.
- Tự áp bố cục theo loại/danh mục: ít thao tác hơn nhưng không đúng nhu cầu tự chọn và phụ thuộc dữ liệu danh mục.
- Chỉ thêm block đơn lẻ: đơn giản hơn nhưng người dùng vẫn phải tự ghép các phần như ảnh tham khảo.

## Giới hạn và kiểm tra

Không đổi danh mục sản phẩm hay nơi lưu dữ liệu. Kiểm tra typecheck/lint và thao tác thêm, sửa, kéo sắp xếp, xóa các block.

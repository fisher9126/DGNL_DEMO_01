# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:**
- **Lớp:**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):** macOS
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy mock API ở chế độ chậm (npm run api:cham) và mở trang danh sách sản phẩm.
2. Gõ từ khoá "ban" vào ô tìm kiếm (request 1 mất 2,5 giây).
3. Ngay lập tức xoá từ khoá hoặc đổi sang "chuot" (request 2 mất 0,1 giây).
```

Kết quả hiển thị:

```text
Ban đầu bảng hiển thị đúng kết quả của "chuot" (sau 0,1 giây), nhưng khoảng 2,4 giây sau bảng tự bị ghi đè lại thành kết quả của "ban".
```

Kết quả đúng:

```text
Bảng phải luôn giữ kết quả của truy vấn mới nhất ("chuot"), bỏ qua kết quả của request cũ ("ban").
```

#### b) Vì sao hook hiển thị sai

Hook `src/ai/useProductSearch_ai.js` không huỷ request cũ hoặc bỏ qua phản hồi đã lỗi thời khi `useEffect` chạy lại (thiếu `AbortController` hoặc biến cờ cleanup), dẫn đến **race condition**: request chậm gửi trước về sau sẽ ghi đè `data`, `total` và tắt `loading` sai thời điểm.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook `useProductSearch` xử lý tìm kiếm, lọc, phân trang và tránh race condition | `officemart_admin/src/hooks/useProductSearch.js` | Sửa & Giữ | Thêm `AbortController` (`signal`), kiểm tra `!controller.signal.aborted`, bỏ qua `ERR_CANCELED`, chuẩn hoá `q.trim()` và `page >= 1` | Kiểm tra với `npm run api:cham` và `npx vite build` |
| 2 | Viết trang `ProductListPage` đồng bộ URL với `useSearchParams` và xử lý edge case phân trang | `officemart_admin/src/pages/ProductListPage.jsx`, `officemart_admin/src/components/Pagination.jsx` | Sửa & Giữ | Dùng `useDebounce` cho ô tìm kiếm, reset `page` khi đổi bộ lọc, tự điều chỉnh khi `page` âm hoặc vượt quá `totalPages` | Chạy `npm run tu-kiem-tra` và `npx vite build` |

## Ghi chú (không tính điểm)

- Từ khoá tìm kiếm chỉ có khoảng trắng (`"   "`): được `.trim()` trước khi đồng bộ URL và gọi API, coi như không có từ khoá.
- Tham số `page` âm, `0` hoặc không phải số (`page=-3`, `page=abc`): hàm `parsePage` chuẩn hoá về `1`.
- Tham số `page` vượt quá tổng số trang (`page=999`): `ProductListPage` tự động điều chỉnh URL về trang cuối hợp lệ (`totalPages`).

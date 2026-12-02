# Plan nhập các commit còn lại của Cafe System

Ngày lập: 10/11/2026 (Asia/Bangkok). Cập nhật 12/11/2026: đã hoàn tất 41/41 commit nguồn qua 31 PR. Xem các báo cáo IMPORT-BATCH-2026-11-10.md, IMPORT-BATCH-2026-11-11.md và IMPORT-BATCH-2026-11-12.md.

## Trạng thái hiện tại

- Repo: https://github.com/phuongnguyen240805/cafe-management
- Đã có 41 commit nhập lại và 31 merge commit. HEAD main: `4a92485`. Nguồn nhập cuối: `be11557`. Commit nhập số 7 đã bỏ footer Claude.
- Nguồn tham chiếu: https://github.com/leah352/cafe-system; mốc kết thúc đã lấy về: `be11557240634151aae263a32bb4dba38110041f`.
- Không còn commit nguồn chờ nhập. Đã giữ đúng thứ tự nguồn đến `be11557`.

## Phân công và cách thực hiện

| Thành viên | Danh tính Git khi nhập commit | Số commit còn lại |
|---|---|---:|
| Phuong Nguyen | Phuong Nguyen <phuongnguyen240805@gmail.com> | 0 |
| DangY | DangY <ydd.23ite@vku.udn.vn> | 0 |
| VyLe | VyLe <vyltn.23ite@vku.udn.vn> | 0 |

Phân công xen kẽ ngẫu nhiên đã cố định trong bảng, tối đa 2 commit liên tiếp cho cùng người. Giữ nguyên thứ tự nguồn. Lượt 8–20 đã hoàn tất: Phuong Nguyen 4, DangY 4, VyLe 5. Lượt 21–32 đã hoàn tất: Phuong Nguyen 3, DangY 5, VyLe 4. Lượt 33–41 đã hoàn tất ngày 12/11, chia đều 3 commit/người theo yêu cầu mới; commit số 40 chuyển từ Phuong Nguyen sang DangY. Không còn commit nguồn chưa nhập. Cột đợt chỉ nhóm các lượt để tiện xem, không yêu cầu push cả đợt.

- Chỉ thực hiện đợt hoặc commit được người dùng yêu cầu; không tự tạo, tự push hay đặt lịch tự động.
- Ngày giờ từng commit sẽ chốt khi người dùng yêu cầu thực hiện; bảng này chưa ấn định ngày.
- Danh tính thứ ba: VyLe <vyltn.23ite@vku.udn.vn>. Username GitHub của DangY/VyLe sẽ cần khi mời cộng tác hoặc dùng tài khoản riêng để tạo PR.
- Tên mới bên dưới là dự kiến, giữ ý nghĩa commit nguồn. Với tiêu đề nguồn chung chung như “fix error”, cần đọc diff trước khi chốt tiêu đề chính xác.
- Giữ URL nguồn, SHA và tác giả gốc trong mô tả để xác định đây là mã nhập lại. Danh tính nhập commit không chứng minh người đó tự viết mã gốc.
- Trước mỗi đợt: kiểm tra working tree, cập nhật origin/main và đối chiếu cây mã nguồn với phiên bản nguồn trước đó.
- Sau mỗi commit: so sánh tree với commit nguồn; trước/sau push kiểm tra HEAD và trạng thái remote. Chạy build/test phù hợp nếu đợt đó bao gồm sửa mã ngoài nguồn.

## Quy tắc thời gian cho các đợt sau

Người dùng xác nhận ngày 10/11/2026: áp dụng cách giãn metadata của cả commit nhập mã và merge commit cho các đợt được yêu cầu tiếp theo.

- Dùng khoảng ngày người dùng chỉ định cho từng đợt. Giữ đúng thứ tự nguồn, quan hệ cha–con và cây mã nguồn ở từng phiên bản.
- Thời gian merge ghi trong Git phải sau commit cuối của PR và trước lượt commit tiếp theo. Giãn không đều theo khoảng ngày cho phép; lịch đợt 8–20 có các merge trong ngày cách nhau khoảng 1 giờ 24 phút đến 3 giờ 26 phút.
- Khi chỉnh ngày, ghi rõ trong mô tả merge rằng metadata được gán lại theo yêu cầu; không khẳng định đó là thời điểm phát triển, review hay merge thực tế.
- Thời điểm tạo PR, đóng PR và merge event trên GitHub không thay đổi theo metadata Git. Những merge được viết lại không giữ chữ ký Verified của GitHub.
- Nếu cần viết lại lịch sử đã push, lưu ref backup cục bộ, ghi bảng SHA cũ–mới, kiểm tra từng tree và parent mapping, rồi push bằng force-with-lease theo SHA đã đọc. Dừng nếu remote có thay đổi ngoài dự kiến.
- Quy tắc này không tự cho phép thực hiện các commit tương lai: chỉ nhập, mở PR hoặc push đợt được người dùng yêu cầu.
## Nhánh và Pull Request

| Thành viên | Nhánh dự kiến trong repo hiện tại |
|---|---|
| Phuong Nguyen | `fix/phuong-api-rewrite` |
| DangY | `fix/dangy-auth-route` |
| VyLe | `fix/vyle-deployment-config` |

- Theo yêu cầu ngày 11/11: ưu tiên tiếp tục ba nhánh hiện có trong bảng; không tạo thêm nhánh nếu chưa cần. Đợt 21–32 không tạo nhánh mới trên GitHub. Lượt 33–41 đã hoàn tất, tiếp tục dùng ba nhánh cũ.
- Mỗi lượt cập nhật nhánh thành viên từ main mới nhất, nhập commit rồi mở PR về main. Hai lượt liên tiếp của cùng người có thể gộp một PR.
- Merge PR trước rồi mới bắt đầu lượt sau, vì các snapshot nguồn phụ thuộc theo thứ tự. Không nhập snapshot độc lập từ các baseline cũ rồi merge đè lên nhau.
- Phuong Nguyen kiểm tra diff và merge PR bằng tài khoản chủ repo. Dùng Create a merge commit để giữ commit riêng; tổng số commit sẽ có thêm merge commit.
- DangY/VyLe cần được mời vào repo và đăng nhập tài khoản riêng để GitHub ghi đúng người push và tạo PR. Repo vẫn thuộc Phuong Nguyen.
- Nếu dùng toàn bộ đăng nhập hiện tại, người push, tạo PR và merge vẫn là tài khoản Phuong Nguyen. Author name/email không đổi tài khoản đăng nhập. Email tác giả cần liên kết tài khoản GitHub tương ứng để được nhận diện.
- Phân công ngẫu nhiên là kế hoạch nhập mã kế thừa, không chứng minh ai đã viết mã gốc. Giữ thông tin nguồn và không tạo hoạt động review giả dưới tên người khác.
## Danh sách đầy đủ

| STT trong repo mới | Đợt | Người nhập commit | SHA nguồn | Tiêu đề dự kiến |
|---:|---:|---|---|---|
| 8 | 1 | Phuong Nguyen | `591a92e` | build(vercel): define frontend build and output settings |
| 9 | 1 | DangY | `9977427` | fix(vercel): install dependencies with npm install |
| 10 | 1 | VyLe | `0e014a6` | fix(vercel): run install and build in the frontend directory |
| 11 | 2 | VyLe | `4951f22` | fix(cors): permit frontend origin and preflight requests |
| 12 | 2 | Phuong Nguyen | `d6a0b38` | fix(api): rewrite API version paths before mounting routes |
| 13 | 2 | DangY | `9667e43` | fix(routes): remove wildcard OPTIONS handler that breaks path parsing |
| 14 | 3 | Phuong Nguyen | `91905f2` | fix(products): expose compatible product API route |
| 15 | 3 | VyLe | `5fe8035` | fix(products): register compatibility route before API rewrite |
| 16 | 3 | VyLe | `6fd5871` | fix(routes): mount product endpoint ahead of version rewriting |
| 17 | 4 | DangY | `4784d60` | chore(debug): add API ping endpoint for connectivity checks |
| 18 | 4 | Phuong Nguyen | `7246b71` | fix(api): avoid rewriting paths that already include v1 |
| 19 | 4 | DangY | `d81294d` | fix(auth): expose compatible authentication API route |
| 20 | 5 | VyLe | `b92a489` | refactor(api): remove temporary routes and retain canonical version rewrite |
| 21 | 5 | DangY | `7a23a23` | fix(frontend): use versioned API base and honor VITE_API_URL |
| 22 | 5 | DangY | `c73544c` | chore(debug): mount operational checks under the versioned API |
| 23 | 6 | VyLe | `e969780` | fix(vercel): route SPA navigation to index.html |
| 24 | 6 | DangY | `48a5f57` | fix(orders): read order records from paginated response data |
| 25 | 6 | Phuong Nguyen | `f80798e` | fix(vercel): correct deployment routing |
| 26 | 7 | VyLe | `a36a229` | fix(orders): parse item arrays to prevent bad requests |
| 27 | 7 | DangY | `ba3daa5` | fix(reports): refresh sales totals and correct order counts |
| 28 | 7 | VyLe | `9791ef1` | fix(products): correct product status validation |
| 29 | 8 | Phuong Nguyen | `1ca77f2` | style(customer): improve responsive pages and login layout |
| 30 | 8 | VyLe | `6a99c0b` | fix(ui): correct login autofill and responsive admin and staff dashboards |
| 31 | 8 | DangY | `9179d1e` | fix(styles): restore table text visibility and dark autofill colors |
| 32 | 9 | Phuong Nguyen | `21c75a7` | fix(login): adjust mobile spacing and rounded input styles |
| 33 | 9 | Phuong Nguyen | `1db25b1` | fix(orders): validate table and delivery details and add About page |
| 34 | 9 | VyLe | `34ae58d` | refactor(auth): replace email login fields with usernames |
| 35 | 10 | DangY | `88d286e` | fix(migrations): load environment variables before database connection |
| 36 | 10 | Phuong Nguyen | `44f6fb8` | feat(checkout): revise payment options and proof requirements |
| 37 | 10 | VyLe | `24976b9` | feat(cart): show stock and enforce stock-aware quantity controls |
| 38 | 11 | DangY | `492219f` | fix(cache): refresh products after stock updates and order changes |
| 39 | 11 | Phuong Nguyen | `dd12618` | build(render): add a placeholder build script |
| 40 | 11 | DangY | `4d5c37d` | style: refresh interface theme and shared components |
| 41 | 12 | VyLe | `be11557` | style: refine dashboard and customer page presentation |

## Điểm kết thúc

Đã hoàn tất: repo có 41 commit nhập lại và 31 merge commit. Cây mã nguồn đã kiểm tra khớp chính xác mốc nguồn `be11557`. Phần sửa debug endpoint, phát triển module mới, kiểm thử, CI/CD và tài liệu theo plan ban đầu là giai đoạn tiếp theo, cần phân công theo công việc thực hiện thực tế.

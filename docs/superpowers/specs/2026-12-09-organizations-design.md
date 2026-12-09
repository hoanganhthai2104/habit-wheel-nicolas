# Organizations Design

## Intent

Cho phép một tài khoản tham gia nhiều organization, mỗi organization có thành viên, xem toàn bộ wheel của nhau và thi đua theo tháng.

## Decisions

- Thành viên trong cùng organization được xem toàn bộ tên habit, marks, streak và phần trăm của nhau.
- Mỗi người chỉ được sửa wheel của chính mình.
- Organization có owner/admin và member.
- Tham gia bằng mã hoặc link mời.
- Một user có thể thuộc nhiều organization.
- Leaderboard mặc định xếp theo số marks, phần trăm tháng và streak.

## Data and access

Thêm `organizations`, `organization_members` và `organization_invites`. Wheel cá nhân vẫn nằm trong `habit_months`; RLS cho phép đọc wheel của user nếu hai user cùng organization, nhưng chỉ owner của wheel được insert/update.

## Non-goals

Chưa thêm chat, bình luận, thông báo, hoặc chỉnh sửa habit của người khác.

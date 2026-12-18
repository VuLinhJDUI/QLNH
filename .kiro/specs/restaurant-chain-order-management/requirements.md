# Requirements Document

## Introduction

Hệ thống Quản lý Đơn hàng Chuỗi Nhà hàng (Restaurant Chain Order Management System - RCOMS) là nền tảng vận hành tập trung phục vụ chuỗi 8 nhà hàng. Hệ thống xử lý toàn bộ vòng đời đơn hàng — từ tiếp nhận tại bàn hoặc qua kênh trực tuyến, qua bếp, đến thanh toán — đồng thời cung cấp quản lý thực đơn, quản lý bàn, kiểm soát tồn kho, và báo cáo doanh thu tập trung cho ban quản lý chuỗi.

## Glossary

- **RCOMS**: Restaurant Chain Order Management System — hệ thống được mô tả trong tài liệu này.
- **Order (Đơn hàng)**: Một tập hợp các món ăn/đồ uống do khách hàng yêu cầu tại một phiên phục vụ.
- **Order_Item (Mục đơn hàng)**: Một dòng trong đơn hàng, gồm món ăn, số lượng, và ghi chú tùy chỉnh.
- **Table (Bàn)**: Vị trí ngồi vật lý trong nhà hàng, được định danh bằng mã bàn.
- **Restaurant (Nhà hàng)**: Một trong 8 cơ sở thuộc chuỗi, được định danh bằng mã nhà hàng duy nhất.
- **Menu (Thực đơn)**: Danh sách các món ăn/đồ uống có sẵn tại một hoặc nhiều nhà hàng trong chuỗi.
- **Menu_Item (Món)**: Một sản phẩm cụ thể trong thực đơn, bao gồm tên, mô tả, giá, danh mục, và trạng thái khả dụng.
- **KDS (Kitchen Display System)**: Màn hình hiển thị đơn hàng tại bếp.
- **POS (Point of Sale)**: Thiết bị/giao diện thu ngân tại nhà hàng.
- **Staff (Nhân viên)**: Người dùng hệ thống tại nhà hàng, gồm Waiter (phục vụ), Cashier (thu ngân), Kitchen_Staff (bếp), và Restaurant_Manager (quản lý nhà hàng).
- **Chain_Manager (Quản lý chuỗi)**: Người dùng có quyền xem và quản lý dữ liệu trên toàn bộ 8 nhà hàng.
- **Session (Phiên phục vụ)**: Khoảng thời gian từ khi bàn được mở đến khi thanh toán và dọn bàn xong.
- **Payment (Thanh toán)**: Hành động khách hàng thanh toán cho một đơn hàng hoặc toàn bộ phiên phục vụ.
- **Inventory (Tồn kho)**: Số lượng nguyên liệu hoặc thành phẩm còn lại tại mỗi nhà hàng.
- **Reservation (Đặt bàn)**: Yêu cầu giữ bàn trước của khách hàng cho một thời điểm cụ thể.
- **Modifier (Tùy chỉnh món)**: Yêu cầu thay đổi cách chế biến hoặc thành phần của một Order_Item.
- **Discount (Giảm giá)**: Mức giảm giá áp dụng cho Order_Item hoặc toàn bộ Order.
- **Tax (Thuế)**: Thuế giá trị gia tăng hoặc các loại thuế khác được tính vào hóa đơn.
- **Report (Báo cáo)**: Tổng hợp dữ liệu doanh thu, hiệu suất hoặc vận hành được tạo ra bởi RCOMS.

---

## Requirements

### Requirement 1: Quản lý Nhà hàng và Phân quyền

**User Story:** As a Chain_Manager, I want to manage all 8 restaurants from a central interface, so that I can configure each restaurant independently while maintaining chain-wide visibility.

#### Acceptance Criteria

1. THE RCOMS SHALL maintain a registry of exactly 8 Restaurant entities, each identified by a unique restaurant code.
2. WHEN a Staff account is created, THE RCOMS SHALL associate the account with one or more specific Restaurant entities and one or more roles (Waiter, Cashier, Kitchen_Staff, Restaurant_Manager).
3. WHILE a Staff member is logged in, THE RCOMS SHALL restrict data access to only the Restaurant entities associated with that Staff member's account.
4. WHEN a Chain_Manager is logged in, THE RCOMS SHALL grant access to aggregated and individual data for all 8 Restaurant entities.
5. IF a Staff member attempts to access data belonging to a Restaurant not in their association list, THEN THE RCOMS SHALL deny the request and return an authorization error.
6. THE RCOMS SHALL enforce role-based permissions: Waiter may create and modify Orders; Cashier may process Payments; Kitchen_Staff may update Order_Item status; Restaurant_Manager may manage Menu, Table, Staff, and view Reports for their Restaurant.

---

### Requirement 2: Quản lý Bàn

**User Story:** As a Restaurant_Manager, I want to configure and monitor table status in real time, so that staff can efficiently seat customers and track table availability.

#### Acceptance Criteria

1. THE RCOMS SHALL allow a Restaurant_Manager to define Tables for their Restaurant, each with a unique code, section label, and seating capacity.
2. WHEN a Table is opened for a customer, THE RCOMS SHALL create a new Session for that Table and change the Table status to "Occupied".
3. WHEN a Session is closed after Payment is completed, THE RCOMS SHALL change the Table status to "Available".
4. WHILE a Table status is "Occupied", THE RCOMS SHALL prevent another Session from being opened on that Table.
5. IF a Table is marked for maintenance, THEN THE RCOMS SHALL change the Table status to "Unavailable" and prevent any new Session from being opened on that Table.
6. THE RCOMS SHALL display a real-time floor map showing all Tables with their current status (Available, Occupied, Reserved, Unavailable) for the logged-in Restaurant.
7. WHEN a Reservation arrival time is within 15 minutes, THE RCOMS SHALL change the Table status to "Reserved" and notify the Waiter assigned to that section.

---

### Requirement 3: Quản lý Thực đơn

**User Story:** As a Restaurant_Manager, I want to manage the menu for my restaurant, so that staff and customers always see accurate items, prices, and availability.

#### Acceptance Criteria

1. THE RCOMS SHALL allow a Restaurant_Manager to create, update, and deactivate Menu_Items for their Restaurant, each with a name, description, category, price, and availability status.
2. WHEN a Menu_Item availability status is set to "Unavailable", THE RCOMS SHALL immediately prevent that Menu_Item from being added to any new Order at the associated Restaurant.
3. THE RCOMS SHALL allow a Chain_Manager to designate Menu_Items as chain-wide, making them available across all 8 Restaurant entities simultaneously.
4. WHERE a Modifier is configured for a Menu_Item, THE RCOMS SHALL present the Modifier options to the Waiter when that Menu_Item is added to an Order.
5. WHEN the price of a Menu_Item is updated, THE RCOMS SHALL apply the new price to all subsequent Orders and retain the original price for Orders created before the update.
6. THE RCOMS SHALL organize Menu_Items into categories and support filtering by category when a Waiter is building an Order.
7. IF a Menu_Item is part of an active Order when deactivated, THEN THE RCOMS SHALL retain that Menu_Item in the active Order without modification.

---

### Requirement 4: Tiếp nhận và Tạo Đơn hàng

**User Story:** As a Waiter, I want to quickly create and send orders to the kitchen, so that customers receive their food promptly and accurately.

#### Acceptance Criteria

1. WHEN a Waiter opens a Session on a Table, THE RCOMS SHALL create a new Order associated with that Session and Table.
2. THE RCOMS SHALL allow a Waiter to add one or more Menu_Items to an Order, specifying quantity and optional Modifiers for each Order_Item.
3. WHEN an Order_Item is added to an Order, THE RCOMS SHALL calculate the Order_Item subtotal as (price × quantity) and update the Order total.
4. THE RCOMS SHALL allow a Waiter to edit the quantity or Modifiers of an Order_Item before the Order_Item status changes to "Preparing".
5. IF a Waiter attempts to add a Menu_Item with status "Unavailable" to an Order, THEN THE RCOMS SHALL reject the addition and display an availability error message.
6. WHEN a Waiter submits an Order, THE RCOMS SHALL assign a unique Order number, record a timestamp, and change the Order status to "Received".
7. THE RCOMS SHALL support split orders, allowing a Waiter to create multiple Orders within a single Session for the same Table.
8. WHEN an Order is submitted, THE RCOMS SHALL send all Order_Items to the KDS at the associated Restaurant within 5 seconds.

---

### Requirement 5: Xử lý Đơn hàng tại Bếp

**User Story:** As a Kitchen_Staff, I want to receive and manage incoming orders on the kitchen display, so that I can prepare dishes in the correct sequence and notify staff when ready.

#### Acceptance Criteria

1. WHEN an Order is submitted by a Waiter, THE KDS SHALL display the Order with Order number, Table code, submission timestamp, and all Order_Items with their Modifiers.
2. THE RCOMS SHALL allow Kitchen_Staff to change an Order_Item status through the following sequence: "Queued" → "Preparing" → "Ready".
3. WHEN all Order_Items in an Order reach "Ready" status, THE RCOMS SHALL automatically change the Order status to "Ready" and notify the assigned Waiter.
4. WHILE an Order_Item status is "Preparing" or "Ready", THE RCOMS SHALL prevent a Waiter from modifying that Order_Item.
5. THE KDS SHALL display Orders sorted by submission timestamp in ascending order, with Orders submitted more than 15 minutes ago highlighted as overdue.
6. IF an Order_Item cannot be prepared due to ingredient shortage, THEN THE Kitchen_Staff SHALL be able to mark that Order_Item as "Cancelled" with a mandatory reason code.
7. WHEN an Order_Item is marked "Cancelled" by Kitchen_Staff, THE RCOMS SHALL notify the Waiter and recalculate the Order total to exclude the cancelled item.

---

### Requirement 6: Quản lý Thanh toán

**User Story:** As a Cashier, I want to process payments accurately and quickly, so that customers can check out without delays.

#### Acceptance Criteria

1. WHEN a Cashier initiates checkout for a Session, THE RCOMS SHALL present a consolidated bill showing all Orders in that Session, each Order_Item with quantity and price, applied Discounts, Tax amount, and the final total.
2. THE RCOMS SHALL support the following payment methods: cash, bank transfer, credit/debit card, and third-party e-wallet (e.g., MoMo, ZaloPay).
3. WHEN a Payment is processed, THE RCOMS SHALL record the payment method, amount, timestamp, Cashier ID, and associated Session ID.
4. THE RCOMS SHALL allow a Cashier to apply a Discount to an Order or Order_Item before Payment is finalized, subject to the Restaurant_Manager's pre-configured discount rules.
5. WHEN a Payment is completed, THE RCOMS SHALL generate a printed or digital receipt containing Restaurant name, Table code, Order summary, Tax breakdown, Discount details, total amount, and payment method.
6. THE RCOMS SHALL calculate Tax for each Order according to the tax rate configured for the associated Restaurant.
7. IF a Payment transaction fails, THEN THE RCOMS SHALL retain the Session and Order in an unpaid state and display a payment failure message to the Cashier.
8. WHEN a Payment is completed, THE RCOMS SHALL close the Session and change the Table status to "Available".

---

### Requirement 7: Quản lý Đặt bàn

**User Story:** As a Waiter, I want to record and manage table reservations, so that I can prepare seating for customers in advance.

#### Acceptance Criteria

1. THE RCOMS SHALL allow a Waiter or Restaurant_Manager to create a Reservation with customer name, contact number, number of guests, requested date/time, and optional notes.
2. WHEN a Reservation is created, THE RCOMS SHALL assign an available Table that has sufficient seating capacity for the requested number of guests and change the Table status to "Reserved".
3. IF no Table with sufficient capacity is available for the requested date/time, THEN THE RCOMS SHALL notify the Waiter and present alternative time slots within the same day where a suitable Table is available.
4. WHEN a Reservation is confirmed and the customer arrives, THE RCOMS SHALL allow the Waiter to convert the Reservation into an active Session on the reserved Table.
5. WHEN a Reservation is cancelled, THE RCOMS SHALL return the associated Table to "Available" status and remove the Reservation from the active reservation list.
6. THE RCOMS SHALL send a reminder notification to the customer's contact number 60 minutes before the Reservation time.
7. IF a Reservation is not converted to a Session within 30 minutes of the reserved time, THEN THE RCOMS SHALL mark the Reservation as "No Show" and return the Table to "Available" status.

---

### Requirement 8: Quản lý Tồn kho

**User Story:** As a Restaurant_Manager, I want to track ingredient inventory in real time, so that I can prevent stockouts and ensure menu items can be fulfilled.

#### Acceptance Criteria

1. THE RCOMS SHALL maintain an Inventory record for each ingredient at each Restaurant, tracking current stock level, unit of measure, and minimum threshold.
2. WHEN an Order_Item is confirmed as "Preparing" by Kitchen_Staff, THE RCOMS SHALL deduct the configured ingredient quantities for that Menu_Item from the Inventory of the associated Restaurant.
3. WHEN an Inventory item falls below its minimum threshold, THE RCOMS SHALL generate a low-stock alert and notify the Restaurant_Manager of the associated Restaurant.
4. THE RCOMS SHALL allow a Restaurant_Manager to record stock replenishment by entering ingredient name, quantity added, supplier name, and timestamp.
5. IF an ingredient stock level reaches zero and that ingredient is required by one or more Menu_Items, THEN THE RCOMS SHALL automatically set those Menu_Items to "Unavailable" status.
6. WHEN an Order_Item is cancelled by Kitchen_Staff, THE RCOMS SHALL restore the deducted ingredient quantities to the Inventory of the associated Restaurant.
7. THE RCOMS SHALL provide a daily inventory summary report for each Restaurant, listing all ingredients, current stock levels, and items below minimum threshold.

---

### Requirement 9: Báo cáo Doanh thu và Hiệu suất

**User Story:** As a Chain_Manager or Restaurant_Manager, I want to view revenue and performance reports, so that I can make informed business decisions.

#### Acceptance Criteria

1. THE RCOMS SHALL generate a daily revenue report for each Restaurant, showing total revenue, number of Orders, average order value, and revenue breakdown by Menu_Item category.
2. THE RCOMS SHALL generate a chain-wide consolidated report aggregating daily revenue, Order count, and top-selling Menu_Items across all 8 Restaurant entities.
3. WHEN a Chain_Manager selects a date range, THE RCOMS SHALL generate a revenue trend report for the specified period for each Restaurant and for the chain as a whole.
4. THE RCOMS SHALL calculate and display the average Session duration (from Table opening to Payment completion) per Restaurant per day.
5. THE RCOMS SHALL rank Menu_Items by total quantity sold and total revenue generated for a selected Restaurant and time period.
6. WHEN a Report is generated, THE RCOMS SHALL allow the Chain_Manager or Restaurant_Manager to export the Report in PDF or CSV format.
7. THE RCOMS SHALL display all monetary values in Vietnamese Dong (VND) with no decimal places.
8. WHILE a Report is being generated for a time range exceeding 90 days, THE RCOMS SHALL display a progress indicator and complete the generation within 30 seconds.

---

### Requirement 10: Thông báo và Giao tiếp Nội bộ

**User Story:** As a Staff member, I want to receive real-time notifications about order status changes, so that I can respond promptly without manually checking the system.

#### Acceptance Criteria

1. WHEN an Order status changes, THE RCOMS SHALL send a real-time notification to the Waiter associated with that Order within 3 seconds of the status change.
2. WHEN a low-stock alert is triggered, THE RCOMS SHALL send a notification to the Restaurant_Manager of the affected Restaurant within 5 seconds.
3. THE RCOMS SHALL maintain a notification inbox for each Staff account, retaining notifications for a minimum of 7 days.
4. WHEN a Kitchen_Staff marks an Order_Item as "Cancelled", THE RCOMS SHALL send a notification to the Waiter containing the Order number, cancelled item name, and reason code.
5. IF the RCOMS cannot deliver a notification within the specified time due to a connectivity issue, THEN THE RCOMS SHALL queue the notification and deliver it within 60 seconds of connectivity restoration.

---

### Requirement 11: Tích hợp Kênh Đặt hàng Trực tuyến

**User Story:** As a customer, I want to place orders online for delivery or pickup, so that I can order from the restaurant chain without visiting in person.

#### Acceptance Criteria

1. THE RCOMS SHALL accept Orders submitted through an online channel (web or mobile app), associating each online Order with the customer's chosen Restaurant and an order type of "Delivery" or "Pickup".
2. WHEN an online Order is received, THE RCOMS SHALL assign a unique Order number, record submission timestamp, and change the Order status to "Received" within 10 seconds.
3. WHEN an online Order is received, THE RCOMS SHALL send the Order to the KDS of the associated Restaurant within 5 seconds.
4. THE RCOMS SHALL allow Kitchen_Staff to process online Orders through the same KDS workflow as dine-in Orders.
5. WHEN an online Order status changes, THE RCOMS SHALL update the customer-facing order tracking interface to reflect the new status within 10 seconds.
6. IF an online Order contains a Menu_Item with status "Unavailable" at the time of order submission, THEN THE RCOMS SHALL reject the Order and return a list of unavailable items to the customer.
7. THE RCOMS SHALL calculate delivery fee and estimated delivery time for "Delivery" orders based on the customer's address and the associated Restaurant's delivery zone configuration.

---

### Requirement 12: Độ tin cậy và Vận hành Liên tục

**User Story:** As a Restaurant_Manager, I want the system to remain operational during peak hours, so that order processing is never interrupted by system failures.

#### Acceptance Criteria

1. THE RCOMS SHALL maintain a system availability of 99.5% or higher, measured on a monthly basis.
2. WHEN the RCOMS loses connectivity to the central server, THE RCOMS SHALL activate offline mode, allowing Waiter and Kitchen_Staff to continue creating and processing Orders locally.
3. WHILE operating in offline mode, THE RCOMS SHALL queue all data changes and synchronize them with the central server within 60 seconds of connectivity restoration.
4. IF a data conflict is detected during synchronization after offline mode, THEN THE RCOMS SHALL log the conflict with full details and notify the Restaurant_Manager for manual resolution.
5. THE RCOMS SHALL complete each Order submission from Waiter POS to KDS display in under 5 seconds under normal operating conditions.
6. THE RCOMS SHALL support a minimum of 50 concurrent Staff sessions per Restaurant without degradation of response time below 2 seconds for standard operations.

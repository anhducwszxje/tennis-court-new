# 🎾 Tennis Court Recommendation System (SAR)

Hệ thống gợi ý sân tennis được xây dựng bằng **Python + Flask**, áp dụng thuật toán **SAR (Simple Association Rules)** để đề xuất sân phù hợp dựa trên lịch sử đặt sân của người dùng.

---

## 🚀 Tính năng

- Gợi ý sân tennis dựa trên hành vi đặt sân trước đó của người dùng
- Ứng dụng mô hình **Collaborative Filtering** với thuật toán **SAR**
- Hỗ trợ xử lý **Cold Start** cho người dùng mới
- Cung cấp **REST API** đơn giản, dễ tích hợp với frontend hoặc hệ thống backend khác
- Hỗ trợ lưu và tải lại model bằng file `.pkl`

---

## 🏗️ Công nghệ sử dụng

- **Python 3.11**
- **Flask**
- **Pandas**, **NumPy**
- **SQLAlchemy** + **MySQL**
- **Pickle** để lưu model

---

## 📂 Cấu trúc thư mục

```bash
ai_recommendation/
│
├── app.py                   # Flask API
├── recommendation_model.py  # Huấn luyện và lưu model
├── sar_model.py             # Cài đặt thuật toán SAR tùy chỉnh
├── requirements.txt         # Danh sách thư viện cần cài
├── data/
│   └── sar_model.pkl        # Model đã được huấn luyện
```

---

## ⚙️ Cài đặt

### 1. Tạo môi trường ảo

```bash
python -m venv venv
```

### 2. Kích hoạt môi trường ảo

**Windows**
```bash
venv\Scripts\activate
```

**macOS / Linux**
```bash
source venv/bin/activate
```

### 3. Cài đặt thư viện

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

---

## 🧠 Huấn luyện model

Chạy lệnh sau để huấn luyện mô hình:

```bash
python recommendation_model.py
```

Sau khi hoàn tất, model sẽ được lưu tại:

```bash
data/sar_model.pkl
```

---

## ▶️ Chạy API

Khởi động server bằng lệnh:

```bash
python app.py
```

Server sẽ chạy tại:

```bash
http://127.0.0.1:5000
```

---

## 📡 API Endpoint

### Lấy danh sách sân được gợi ý

```http
GET /api/recommendations/courts?userId=<id>
```

### Ví dụ request

```bash
curl "http://127.0.0.1:5000/api/recommendations/courts?userId=3"
```

### Ví dụ response

```json
{
  "userId": 3,
  "recommendedCourtIds": [6, 7, 10, 11, 12],
  "status": "success",
  "algorithm": "Custom SAR"
}
```

---

## ❄️ Xử lý Cold Start

Trong trường hợp người dùng chưa có lịch sử đặt sân, hệ thống sẽ tự động chuyển sang cơ chế gợi ý dựa trên độ phổ biến của sân.

### Ví dụ response

```json
{
  "algorithm": "Popularity-based (Cold Start)"
}
```

Khi đó, hệ thống sẽ trả về danh sách các sân được đặt nhiều nhất.

---

## 🗄️ Yêu cầu dữ liệu

Bảng `bookings` cần có các cột sau:

| Column   | Type    |
|----------|---------|
| user_id  | BIGINT  |
| court_id | BIGINT  |
| status   | VARCHAR |

---

## 🧪 Logic dữ liệu huấn luyện

Hiện tại hệ thống sử dụng dạng **implicit feedback**:

```python
rating = 1
```

Trong tương lai có thể nâng cấp bằng cách sử dụng số lần đặt sân làm trọng số:

```python
COUNT(*) as rating
```

---

## 🔥 Hướng phát triển

- Bổ sung **time decay** để ưu tiên các lượt đặt sân gần đây
- Kết hợp **location-based recommendation**
- Xây dựng mô hình **hybrid**: SAR + Popularity + Context-based
- Triển khai hệ thống bằng **Docker**

---

## 👩‍💻 Tác giả

**Developed by:** Nguyen Thi Yen Vy


# 🎾 Tennis Court Recommendation System (SAR)

Hệ thống gợi ý sân tennis sử dụng thuật toán **SAR (Simple Association Rules)**, xây dựng bằng **Python + Flask**, hỗ trợ recommend sân dựa trên lịch sử đặt sân của người dùng.

---

## 🚀 Features

- 🔍 Gợi ý sân tennis dựa trên hành vi người dùng
- 🧠 Sử dụng thuật toán **Collaborative Filtering (SAR)**
- ❄️ Xử lý **Cold Start** (user mới → gợi ý sân phổ biến)
- ⚡ API REST đơn giản, dễ tích hợp với frontend / backend khác
- 💾 Lưu model bằng `.pkl`

---

## 🏗️ Tech Stack

- Python 3.11
- Flask
- Pandas / NumPy
- SQLAlchemy + MySQL
- Pickle (model persistence)

---

## 📂 Project Structure


ai_recommendation/
│
├── app.py # Flask API
├── recommendation_model.py # Train & save model
├── sar_model.py # Custom SAR implementation
├── requirements.txt
├── data/
│ └── sar_model.pkl # Saved model


---

## ⚙️ Installation

### 1. Tạo virtual environment

```bash
python -m venv venv
venv\Scripts\activate
```
### 2. Cài dependencies
python -m pip install --upgrade pip
pip install -r requirements.txt
🧠 Train Model
python recommendation_model.py

👉 Sau khi chạy:

Model sẽ được lưu tại: data/sar_model.pkl
▶️ Run API
python app.py

### 3.Server chạy tại:

http://127.0.0.1:5000
📡 API Endpoint
Get Recommendations
GET /api/recommendations/courts?userId=<id>
Example:
curl "http://127.0.0.1:5000/api/recommendations/courts?userId=3"
Response:
{
  "userId": 3,
  "recommendedCourtIds": [6, 7, 10, 11, 12],
  "status": "success",
  "algorithm": "Custom SAR"
}
❄️ Cold Start Handling

### 4.Nếu user chưa có lịch sử:

{
  "algorithm": "Popularity-based (Cold Start)"
}

👉 Hệ thống sẽ trả về các sân phổ biến nhất.

## 🗄️ Database Requirements

Bảng bookings cần có:

Column	Type
user_id	BIGINT
court_id	BIGINT
status	VARCHAR
## 🧪 Training Data Logic

Hiện tại sử dụng:

rating = 1 (implicit feedback)

Sau này có thể nâng cấp:

COUNT(*) as rating
🔥 Future Improvements
⏱️ Time decay (ưu tiên booking gần đây)
📍 Location-based recommendation
🧬 Hybrid model (SAR + Popular + Context)
🚀 Deploy bằng Docker
🧑‍💻 Author
Developed by: Vy Nguyen

from flask import Flask, request, jsonify
import pickle
import pandas as pd
import os

app = Flask(__name__)

# ==========================================
# KHỞI TẠO: LOAD SAR MODEL LÊN RAM
# ==========================================
print("Đang load Microsoft SAR Model từ thư mục data/...")
try:
    with open('data/sar_model.pkl', 'rb') as f:
        model_data = pickle.load(f)
        
    sar_model = model_data['sar_model']
    popular_courts = model_data['popular_courts']
    print("Load SAR Model thành công! API đã sẵn sàng.")
except Exception as e:
    print(f"Lỗi khi load model: {e}")
    sar_model, popular_courts = None, []

# ==========================================
# API ENDPOINT
# ==========================================
@app.route('/api/recommendations/courts', methods=['GET'])
def get_recommendations():
    user_id = request.args.get('userId')

    if not user_id:
        return jsonify({"error": "Thiếu userId"}), 400

    try:
        user_id = int(user_id)
        top_k = 5

        if sar_model is None:
            return jsonify({"error": "Model chưa sẵn sàng"}), 500

        try:
            recommendations = sar_model.recommend(user_id, top_k=top_k)
        except Exception:
            recommendations = []

        if not recommendations:
            recommendations = [int(x) for x in popular_courts[:top_k]]
            algo = "Popularity-based (Cold Start)"
        else:
            algo = "Custom SAR"
        
        print(jsonify)

        return jsonify({
            "userId": user_id,
            "recommendedCourtIds": recommendations,
            "status": "success",
            "algorithm": algo
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
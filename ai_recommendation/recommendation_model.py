import os
import pickle
import pandas as pd

from config.db import get_engine
from sar_model import SARRecommender


def train_and_save_model():
    print("Training SAR model (custom)...")

    os.makedirs("data", exist_ok=True)

    engine = get_engine()

    query = """
        SELECT
            b.user_id AS userID,
            b.court_id AS itemID,
            COALESCE(MAX(r.rating), 3) AS rating
        FROM bookings b
        LEFT JOIN reviews r
            ON b.user_id = r.user_id AND b.court_id = r.court_id
        WHERE b.status = 'CONFIRMED' OR b.status = 'PENDING'
        GROUP BY b.user_id, b.court_id
    """

    df = pd.read_sql(query, engine)

    if df.empty:
        print("No data!")
        return

    print(f"Loaded {len(df)} rows")

    model = SARRecommender()
    model.fit(df)

    popular_courts = df["itemID"].value_counts().head(5).index.tolist()

    model_data = {
        "sar_model": model,
        "popular_courts": popular_courts
    }

    with open("data/sar_model.pkl", "wb") as f:
        pickle.dump(model_data, f)

    print("Saved model!")


if __name__ == "__main__":
    train_and_save_model()
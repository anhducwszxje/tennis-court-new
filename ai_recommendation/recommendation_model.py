import pandas as pd
import pickle
import os
from sqlalchemy import create_engine
from sar_model import SARRecommender


def train_and_save_model():
    print("Training SAR model (custom)...")

    os.makedirs('data', exist_ok=True)

    db_url = "mysql+pymysql://Vy:16122005@localhost/tenniscourtmanagement?charset=utf8mb4"
    engine = create_engine(db_url)

    # query = """
    #     SELECT 
    #         b.user_id as userID, 
    #         b.court_id as itemID, 
    #         COALESCE(r.rating, 3) as rating
    #     FROM bookings b
    #     LEFT JOIN reviews r 
    #     ON b.user_id = r.user_id AND b.court_id = r.court_id
    #     WHERE b.status = 'CONFIRMED' OR b.status = 'PENDING'
    # """
    query = """
        SELECT 
            b.user_id as userID, 
            b.court_id as itemID, 
            1 as rating
        FROM bookings b
        WHERE b.status = 'CONFIRMED' OR b.status = 'PENDING'
    """

    df = pd.read_sql(query, engine)

    if df.empty:
        print("No data!")
        return

    print(f"Loaded {len(df)} rows")

    model = SARRecommender()
    model.fit(df)

    # fallback
    popular_courts = df['itemID'].value_counts().head(5).index.tolist()

    model_data = {
        'sar_model': model,
        'popular_courts': popular_courts
    }

    with open('data/sar_model.pkl', 'wb') as f:
        pickle.dump(model_data, f)

    print("Saved model!")


if __name__ == "__main__":
    train_and_save_model()
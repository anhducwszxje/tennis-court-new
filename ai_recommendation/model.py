import pandas as pd
import numpy as np


class Recommender:
    def __init__(self):
        self.item_similarity = None
        self.user_item_matrix = None
        self.item_ids = None

    def fit(self, df):
        # pivot matrix
        user_item = df.pivot_table(
            index="userID",
            columns="itemID",
            values="rating",
            fill_value=0
        )

        self.user_item_matrix = user_item

        item_matrix = user_item.values.T  # item x user

        # cosine similarity
        norm = np.linalg.norm(item_matrix, axis=1, keepdims=True)
        norm_matrix = item_matrix / (norm + 1e-8)

        self.item_similarity = np.dot(norm_matrix, norm_matrix.T)
        self.item_ids = user_item.columns.tolist()

    def recommend(self, user_id, top_k=5):
        if user_id not in self.user_item_matrix.index:
            return []

        user_vector = self.user_item_matrix.loc[user_id].values
        scores = np.dot(user_vector, self.item_similarity)

        used_items = set(
            self.user_item_matrix.columns[user_vector > 0]
        )

        recs = []
        for i, score in enumerate(scores):
            item_id = self.item_ids[i]
            if item_id not in used_items:
                recs.append((item_id, score))

        recs.sort(key=lambda x: x[1], reverse=True)
        return [int(x[0]) for x in recs[:top_k]]
    
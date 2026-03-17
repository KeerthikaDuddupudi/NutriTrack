from flask import Flask, request, jsonify, render_template
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import numpy as np
import pickle
from io import BytesIO
import pandas as pd

app = Flask(__name__)

# 🔹 Paths
MODEL_PATH = "model/food101_resnet50_block7.h5"
CLASS_INDICES_PATH = "model/class_indices1.pkl"
NUTRITION_CSV_PATH = "dietplan.csv"

# 🔹 Load model & class indices
model = load_model(MODEL_PATH)
with open(CLASS_INDICES_PATH, "rb") as f:
    class_indices = pickle.load(f)
idx_to_class = {v: k for k, v in class_indices.items()}

# 🔹 Load nutrition data
nutrition_df = pd.read_csv(NUTRITION_CSV_PATH)
nutrition_data = nutrition_df.set_index("food_name").T.to_dict()

# --- Routes ---
@app.route("/")
def home():
    return render_template("index.html")

@app.route("/classifier")
def classifier():
    return render_template("classifier.html")

@app.route("/predict", methods=["POST"])
def predict():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file uploaded!"}), 400

    try:
        img = image.load_img(BytesIO(file.read()), target_size=(224, 224))
        img_array = image.img_to_array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        preds = model.predict(img_array)
        top_idx = np.argmax(preds[0])
        food_name = idx_to_class[top_idx]

        nutrition = nutrition_data.get(food_name, {})
        nutrition = {k: nutrition.get(k, "N/A") for k in ["calories","fats","carbs","protein","fiber"]}

        return jsonify({"prediction": food_name, "nutrition": nutrition})
    except Exception as e:
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(debug=True,port=5001)

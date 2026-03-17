const fileInput = document.getElementById("fileInput");
const previewImg = document.getElementById("previewImg");
const resultBox = document.getElementById("result");
const gramsInput = document.getElementById("gramsInput");
const mealTypeInput = document.getElementById("mealType");
const trackerResult = document.getElementById("trackerResult");

// --- Preview uploaded image ---
if (fileInput) {
  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        previewImg.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
}

// --- Predict food and show nutrition ---
async function predict() {
  if (!fileInput) return;

  const file = fileInput.files[0];
  if (!file) {
    alert("Please upload an image first!");
    return;
  }

  const grams = parseFloat(gramsInput.value) || 100; // default 100g
  const mealType = mealTypeInput.value || "Breakfast";

  let formData = new FormData();
  formData.append("file", file);

  try {
    const response = await fetch("/predict", {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    if (data.error) {
      resultBox.innerHTML = `<span style="color:red">${data.error}</span>`;
      return;
    }

    let { prediction, nutrition } = data;

    // --- Scale nutrition based on grams ---
    const factor = grams / 100;
    nutrition = {
      calories: (nutrition.calories !== "N/A" ? (nutrition.calories * factor).toFixed(1) : "N/A"),
      protein: (nutrition.protein !== "N/A" ? (nutrition.protein * factor).toFixed(1) : "N/A"),
      fats: (nutrition.fats !== "N/A" ? (nutrition.fats * factor).toFixed(1) : "N/A"),
      carbs: (nutrition.carbs !== "N/A" ? (nutrition.carbs * factor).toFixed(1) : "N/A"),
      fiber: (nutrition.fiber !== "N/A" ? (nutrition.fiber * factor).toFixed(1) : "N/A"),
    };

    // --- Show prediction result ---
    resultBox.innerHTML = `
      <h2>🍴 Predicted Food: <span style="color:#2d6a4f">${prediction}</span></h2>
      <p>Portion: <b>${grams} g</b> | Meal: <b>${mealType}</b></p>
      <table style="margin:auto; text-align:left; font-size:16px;">
        <tr><td>Calories:</td><td>${nutrition.calories} kcal</td></tr>
        <tr><td>Protein:</td><td>${nutrition.protein} g</td></tr>
        <tr><td>Fats:</td><td>${nutrition.fats} g</td></tr>
        <tr><td>Carbohydrates:</td><td>${nutrition.carbs} g</td></tr>
        <tr><td>Fiber:</td><td>${nutrition.fiber} g</td></tr>
      </table>
    `;

    // --- Update localStorage like NutriTrack ---
    let dailyCalories = parseInt(localStorage.getItem("dailyCalories") || 0);
    let remainingCalories = parseInt(localStorage.getItem("remainingCalories") || dailyCalories);
    remainingCalories -= parseFloat(nutrition.calories);
    localStorage.setItem("remainingCalories", remainingCalories);

    let meals = JSON.parse(localStorage.getItem("meals") || "[]");
    meals.push({
      meal: mealType,
      food: prediction,
      grams: grams,
      calories: parseFloat(nutrition.calories)
    });
    localStorage.setItem("meals", JSON.stringify(meals));

    // --- Update Tracker Display ---
    updateTrackerDisplay();

  } catch (error) {
    resultBox.innerHTML = `<span style="color:red">Error: ${error.message}</span>`;
  }
}

// --- Function to display daily tracker ---
function updateTrackerDisplay() {
  if (!trackerResult) return;

  const daily = parseInt(localStorage.getItem("dailyCalories") || 0);
  const remaining = parseInt(localStorage.getItem("remainingCalories") || daily);
  const meals = JSON.parse(localStorage.getItem("meals") || "[]");

  let mealsList = meals.map(m => `<li>${m.meal}: ${m.food} - ${m.grams}g - ${m.calories} kcal</li>`).join("");

  trackerResult.innerHTML = `
    <p>Daily Goal: <b>${daily} kcal</b></p>
    <p>Remaining: <b style="color:${remaining < 0 ? 'red':'green'}">${remaining} kcal</b></p>
    <ul>${mealsList}</ul>
  `;
}

// --- Initialize tracker on page load ---
updateTrackerDisplay();

// --- BMI Calculator ---
const bmiForm = document.getElementById("bmiForm");
const bmiResult = document.getElementById("bmiResult");

if (bmiForm) {
  bmiForm.addEventListener("submit", e => {
    e.preventDefault();

    const age = parseInt(document.getElementById("age").value);
    const gender = document.getElementById("gender").value;
    const height = parseFloat(document.getElementById("height").value) / 100;
    const weight = parseFloat(document.getElementById("weight").value);

    // BMI
    const bmi = (weight / (height * height)).toFixed(2);

    // Daily calorie needs (Mifflin-St Jeor)
    let bmr = (10 * weight) + (6.25 * (height * 100)) - (5 * age);
    bmr += gender === "male" ? 5 : -161;
    const dailyCalories = Math.round(bmr * 1.2); // sedentary

    // Save to localStorage
    localStorage.setItem("dailyCalories", dailyCalories);
    localStorage.setItem("remainingCalories", dailyCalories);
    localStorage.setItem("meals", JSON.stringify([]));

    bmiResult.innerHTML = `
      <p>BMI: <b>${bmi}</b></p>
      <p>Daily Calorie Requirement: <b>${dailyCalories} kcal</b></p>
    `;

    updateTracker();
  });
}

// --- Calorie Tracker ---
const mealForm = document.getElementById("mealForm");
const trackerResult = document.getElementById("trackerResult");

if (mealForm) {
  mealForm.addEventListener("submit", e => {
    e.preventDefault();

    const meal = document.getElementById("meal").value;
    const calories = parseInt(document.getElementById("calories").value);

    let remaining = parseInt(localStorage.getItem("remainingCalories") || 0);
    remaining -= calories;
    localStorage.setItem("remainingCalories", remaining);

    // Save meals
    let meals = JSON.parse(localStorage.getItem("meals")) || [];
    meals.push({ meal, calories });
    localStorage.setItem("meals", JSON.stringify(meals));

    updateTracker();
    mealForm.reset();
  });
}

function updateTracker() {
  const daily = parseInt(localStorage.getItem("dailyCalories") || 0);
  const remaining = parseInt(localStorage.getItem("remainingCalories") || daily);
  const meals = JSON.parse(localStorage.getItem("meals")) || [];

  let mealsList = meals.map(m => `<li>${m.meal}: ${m.calories} kcal</li>`).join("");

  trackerResult.innerHTML = `
    <p>Daily Goal: <b>${daily} kcal</b></p>
    <p>Remaining: <b style="color:${remaining < 0 ? 'red':'green'}">${remaining} kcal</b></p>
    <ul>${mealsList}</ul>
  `;
}

// Initialize tracker on load
if (trackerResult) updateTracker();


console.log("Meal Finder JavaScript Loaded");

var allMeals = [];
var displayedCount = 0;

function search() {

    var userinput = document.getElementById("searchInput").value.trim();
    var resultsContainer = document.getElementById("resultsContainer");
    var resultCount = Number(document.getElementById("resultCount").value);
    var showAllBtn = document.getElementById("showAllBtn");

    resultsContainer.innerHTML = "";
    allMeals = [];
    displayedCount = 0;
    showAllBtn.style.display = "none";

    if (userinput === "") {
        resultsContainer.innerHTML = "Please enter a meal name.";
        return;
    }

    if (resultCount < 1 || isNaN(resultCount)) {
        resultCount = 5;
    }

    resultCount = Math.floor(resultCount);

    resultsContainer.innerHTML = "Searching for meals...";

    var url = "https://www.themealdb.com/api/json/v1/1/search.php?s="
    + encodeURIComponent(userinput);

    fetch(url)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Network error");
            }
            return response.json();
        })

        .then(function (data) {

            resultsContainer.innerHTML = "";

            if (!data.meals || data.meals.length === 0) {
                resultsContainer.innerHTML =
                "No meals found. Please try another search.";
                return;
            }

            allMeals = data.meals;

            var howManyToShow = Math.min(allMeals.length, resultCount);

            for (var i = 0; i < howManyToShow; i++) {

                var card = createMealCard(allMeals[i]);

                resultsContainer.appendChild(card);
            }

            displayedCount = howManyToShow;

            if (displayedCount < allMeals.length) {
                showAllBtn.style.display = "block";
            } else {
                showAllBtn.style.display = "none";
            }

        })

        .catch(function (error) {

            console.log(error);

            resultsContainer.innerHTML =
            "Something went wrong. Please check your internet connection.";

            showAllBtn.style.display = "none";

        });
}


function showAllMeals() {

    var resultsContainer = document.getElementById("resultsContainer");

    for (var i = displayedCount; i < allMeals.length; i++) {

        var card = createMealCard(allMeals[i]);

        resultsContainer.appendChild(card);
    }

    displayedCount = allMeals.length;

    document.getElementById("showAllBtn").style.display = "none";
}


function createMealCard(meal) {

    var card = document.createElement("div");

    card.className = "meal-card card shadow-sm";

    card.innerHTML = `
        <img class="meal-image card-img-top"
        src="${meal.strMealThumb}" alt="${meal.strMeal}">

        <div class="meal-info card-body">

            <h3 class="meal-title card-title">
                ${meal.strMeal}
            </h3>

            <span class="meal-id badge text-bg-success">
                Meal ID: ${meal.idMeal}
            </span>

            <p class="meal-instructions card-text">
                ${meal.strInstructions}
            </p>

        </div>
    `;

    return card;
}


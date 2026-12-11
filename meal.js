
console.log("Meal Finder JavaScript Loaded");

var allMeals = [];
var displayedCount = 0;


/* ==============================
   SEARCH FUNCTION
================================= */

function search() {

    var userinput = document.getElementById("searchInput").value.trim();

    var resultsContainer = document.getElementById("resultsContainer");
    var resultCountInput = document.getElementById("resultCount");

    var showAllBtn = document.getElementById("showAllBtn");
    var searchBtn = document.getElementById("searchBtn");

    var resultsTitle = document.getElementById("resultsTitle");
    var resultSummary = document.getElementById("resultSummary");
    var statusMessage = document.getElementById("statusMessage");

    var originalButtonContent = searchBtn.innerHTML;

    // Clear previous search results

    resultsContainer.innerHTML = "";

    allMeals = [];
    displayedCount = 0;

    showAllBtn.style.display = "none";


    // Check empty input

    if (userinput === "") {

        resultsTitle.textContent = "Discover Something Delicious";
        resultSummary.textContent = "Ready to search";

        statusMessage.textContent = "Please enter a meal name to search.";
        statusMessage.style.display = "block";

        return;
    }


    // Get the number of results requested by the user

    var resultCount = Math.floor(Number(resultCountInput.value));

    if (isNaN(resultCount) || resultCount < 1) {

        resultCount = 5;
        resultCountInput.value = 5;

    }


    // Show loading message

    statusMessage.textContent = "Searching for delicious meals...";
    statusMessage.style.display = "block";

    resultsTitle.textContent = 'Searching for "' + userinput + '"';
    resultSummary.textContent = "Searching...";

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";


    // TheMealDB API URL

    var url = "https://www.themealdb.com/api/json/v1/1/search.php?s="
        + encodeURIComponent(userinput);


    fetch(url)

        .then(function (response) {

            if (!response.ok) {
                throw new Error("Network response was not successful.");
            }

            return response.json();

        })


        .then(function (data) {

            // Check whether meals are available

            if (!data.meals || data.meals.length === 0) {

                resultsTitle.textContent = 'No results for "' + userinput + '"';

                resultSummary.textContent = "0 meals found";

                statusMessage.textContent =
                    "No meals found. Please try another search.";

                statusMessage.style.display = "block";

                return;
            }


            // Store all meals received from API

            allMeals = data.meals;


            // Update the hero image using the first meal

            var heroImage = document.getElementById("heroImage");
            var heroPlaceholder = document.getElementById("heroPlaceholder");

            heroImage.src = allMeals[0].strMealThumb;
            heroImage.alt = allMeals[0].strMeal;

            heroImage.classList.add("is-visible");
            heroPlaceholder.classList.add("is-hidden");


            // Update result heading

            resultsTitle.textContent = 'Search Results for "' + userinput + '"';

            resultSummary.textContent =
                allMeals.length + (allMeals.length === 1
                    ? " meal found"
                    : " meals found");


            statusMessage.style.display = "none";


            // Display only the number requested by the user

            var howManyToShow = Math.min(allMeals.length, resultCount);

            for (var i = 0; i < howManyToShow; i++) {

                var card = createMealCard(allMeals[i], i);

                resultsContainer.appendChild(card);

            }


            displayedCount = howManyToShow;


            // Show the Show All button if more meals are available

            if (displayedCount < allMeals.length) {

                var remainingMeals = allMeals.length - displayedCount;

                showAllBtn.textContent =
                    "Show All Results (" + remainingMeals + " more)";

                showAllBtn.style.display = "inline-flex";

            } else {

                showAllBtn.style.display = "none";

            }

        })


        .catch(function (error) {

            console.log(error);

            resultsTitle.textContent = "Something went wrong";

            resultSummary.textContent = "Search failed";

            statusMessage.textContent =
                "Unable to load meals. Please check your internet connection and try again.";

            statusMessage.style.display = "block";

            showAllBtn.style.display = "none";

        })


        .finally(function () {

            searchBtn.disabled = false;

            searchBtn.innerHTML = originalButtonContent;

        });

}


/* ==============================
   SHOW ALL MEALS
================================= */

function showAllMeals() {

    var resultsContainer = document.getElementById("resultsContainer");

    for (var i = displayedCount; i < allMeals.length; i++) {

        var card = createMealCard(allMeals[i], i);

        resultsContainer.appendChild(card);

    }

    displayedCount = allMeals.length;

    document.getElementById("showAllBtn").style.display = "none";

}


/* ==============================
   HTML TEXT SAFETY
================================= */

function escapeHTML(value) {

    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* ==============================
   CREATE MEAL CARD
================================= */

function createMealCard(meal, index) {

    var column = document.createElement("div");

    column.className = "col";


    var card = document.createElement("article");

    card.className = "meal-card";


    var mealName = escapeHTML(meal.strMeal);

    var mealImage = escapeHTML(meal.strMealThumb);

    var mealId = escapeHTML(meal.idMeal);

    var instructions = meal.strInstructions ||
        "Cooking instructions are not available.";

    var shortInstructions = instructions;

    if (shortInstructions.length > 135) {

        shortInstructions = shortInstructions.substring(0, 135) + "...";

    }


    card.innerHTML = `

        <div class="meal-image-wrap">

            <img
                class="meal-image"
                src="${mealImage}"
                alt="${mealName}"
                loading="lazy">

        </div>


        <div class="meal-info">

            <h3 class="meal-title">
                ${mealName}
            </h3>


            <span class="meal-id">
                Meal ID: ${mealId}
            </span>


            <p class="meal-instructions">
                ${escapeHTML(shortInstructions)}
            </p>


            <button
                type="button"
                class="view-instructions-btn"
                onclick="showInstructions(${index})">

                View Instructions <span>&rarr;</span>

            </button>

        </div>

    `;


    column.appendChild(card);

    return column;

}


/* ==============================
   VIEW FULL INSTRUCTIONS
================================= */

var lastFocusedElement = null;

function showInstructions(index) {

    var meal = allMeals[index];

    if (!meal) {
        return;
    }

    var modal = document.getElementById("instructionModal");

    var modalTitle = document.getElementById("modalTitle");

    var modalMealId = document.getElementById("modalMealId");

    var modalInstructions =
        document.getElementById("modalInstructions");


    lastFocusedElement = document.activeElement;

    modalTitle.textContent = meal.strMeal;

    modalMealId.textContent = "Meal ID: " + meal.idMeal;

    modalInstructions.textContent =
        meal.strInstructions || "No instructions available.";


    modal.classList.add("is-open");

    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    document.getElementById("closeModalBtn").focus();

}


/* ==============================
   CLOSE INSTRUCTIONS MODAL
================================= */

function closeInstructions() {

    var modal = document.getElementById("instructionModal");

    modal.classList.remove("is-open");

    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";


    if (lastFocusedElement) {

        lastFocusedElement.focus();

    }

}


/* ==============================
   KEYBOARD AND MODAL EVENTS
================================= */

// Search using Enter key

document.getElementById("searchInput").addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            search();

        }

    }
);


// Close modal using buttons

document.getElementById("closeModalBtn").addEventListener(
    "click",
    closeInstructions
);

document.getElementById("modalDoneBtn").addEventListener(
    "click",
    closeInstructions
);


// Close modal by clicking outside the dialog

document.getElementById("instructionModal").addEventListener(
    "click",
    function (event) {

        if (event.target === this) {

            closeInstructions();

        }

    }
);


// Close modal using Escape key

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        closeInstructions();

    }

});




/* Load a featured meal when the website opens */

function loadFeaturedMeal() {

    fetch("https://www.themealdb.com/api/json/v1/1/random.php")

        .then(function (response) {
            return response.json();
        })

        .then(function (data) {

            if (!data.meals || data.meals.length === 0) {
                return;
            }

            var featuredMeal = data.meals[0];

            var heroImage = document.getElementById("heroImage");

            var heroPlaceholder = document.getElementById("heroPlaceholder");

            heroImage.onload = function () {

                heroImage.classList.add("is-visible");

                heroPlaceholder.classList.add("is-hidden");

            };

            heroImage.onerror = function () {

                heroImage.classList.remove("is-visible");

                heroPlaceholder.classList.remove("is-hidden");

            };

            heroImage.src = featuredMeal.strMealThumb;

            heroImage.alt = featuredMeal.strMeal;

        })

        .catch(function (error) {

            console.log("Featured meal loading failed:", error);

        });

}


// Load featured meal when the page opens

loadFeaturedMeal();

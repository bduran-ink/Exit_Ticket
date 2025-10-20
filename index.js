console.log("index.js")

// Elements (match ids in index.html)
const refreshPokeButtonHTML = document.querySelector("#refreshPokeButton");
const pokeSetup = document.querySelector("#pokeSetup");
const pokePunchline = document.querySelector("#pokePunchline");
const pokeImage = document.querySelector("#pokeImage");

let teamData = null; // will hold array returned by the API

// Defensive check
if (!refreshPokeButtonHTML || !pokeSetup || !pokePunchline || !pokeImage) {
    console.error('Missing required DOM elements', {
        refreshPokeButtonHTML: !!refreshPokeButtonHTML,
        pokeSetup: !!pokeSetup,
        pokePunchline: !!pokePunchline,
        pokeImage: !!pokeImage,
    });
} else {
    // Start with punchline hidden
    pokePunchline.style.visibility = 'hidden';

    // When the refresh button is clicked, show a random team member (if loaded)
    refreshPokeButtonHTML.addEventListener('click', function () {
        if (Array.isArray(teamData) && teamData.length > 0) {
            showRandomTeamMember();
        } else {
            // If team not yet loaded, try fetching again
            fetchTeam();
        }
    });

    // Clicking the image toggles the punchline visibility
    pokeImage.addEventListener('click', function () {
        const currentlyHidden = pokePunchline.style.visibility === 'hidden' || getComputedStyle(pokePunchline).visibility === 'hidden';
        pokePunchline.style.visibility = currentlyHidden ? 'visible' : 'hidden';
    });

    // Fetch on load
    fetchTeam();
}

function fetchTeam() {
    fetch('https://cs-pokemon-api-2.onrender.com/pokemon/team')
        .then(res => res.json())
        .then(data => {
            console.log('Fetched team:', data);
            if (Array.isArray(data) && data.length > 0) {
                teamData = data;
                showRandomTeamMember();
            } else if (data && typeof data === 'object') {
                // API might return a single object
                teamData = [data];
                showRandomTeamMember();
            } else {
                console.warn('Unexpected API response shape', data);
            }
        })
        .catch(err => {
            console.error('Error fetching team:', err);
        });
}

function showRandomTeamMember() {
    if (!Array.isArray(teamData) || teamData.length === 0) return;
    const idx = Math.floor(Math.random() * teamData.length);
    const item = teamData[idx];
    if (!item) return;

    // Map fields from API to UI
    pokeSetup.textContent = item.title || item.name || item.setup || pokeSetup.textContent;
    pokePunchline.textContent = item.description || item.punchline || pokePunchline.textContent;

    // Image field: API uses `image_url` (snake_case); try several fallbacks
    const src = item.image_url || item.image || item.imageUrl || item.img || item.url || '';
    if (src) {
        pokeImage.src = src;
    } else {
        console.warn('No image URL found for item', item);
    }

    // Keep the punchline hidden after selecting a new member
    pokePunchline.style.visibility = 'hidden';
}

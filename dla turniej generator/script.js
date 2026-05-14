const initialPlayers = ["Tomek", "Ania", "Marek", "Zosia", "Piotrek", "Kasia", "Łukasz", "Marta"];
let currentMode = 'single'; // 'single' lub 'double'

// Stan danych
let state = {};

function initData() {
    if (currentMode === 'single') {
        state = {
            main: [
                [{p1: initialPlayers[0], p2: initialPlayers[1], w: null}, {p1: initialPlayers[2], p2: initialPlayers[3], w: null}, {p1: initialPlayers[4], p2: initialPlayers[5], w: null}, {p1: initialPlayers[6], p2: initialPlayers[7], w: null}],
                [{p1: "???", p2: "???", w: null}, {p1: "???", p2: "???", w: null}],
                [{p1: "???", p2: "???", w: null}] // Finał
            ],
            thirdPlace: {p1: "???", p2: "???", w: null} // Opcjonalny mecz o 3. miejsce
        };
    } else {
        state = {
            winners: [
                [{p1: initialPlayers[0], p2: initialPlayers[1], w: null}, {p1: initialPlayers[2], p2: initialPlayers[3], w: null}, {p1: initialPlayers[4], p2: initialPlayers[5], w: null}, {p1: initialPlayers[6], p2: initialPlayers[7], w: null}],
                [{p1: "???", p2: "???", w: null}, {p1: "???", p2: "???", w: null}],
                [{p1: "???", p2: "???", w: null}]
            ],
            losers: [
                [{p1: "???", p2: "???", w: null}, {p1: "???", p2: "???", w: null}], // R1
                [{p1: "???", p2: "???", w: null}, {p1: "???", p2: "???", w: null}], // R2
                [{p1: "???", p2: "???", w: null}], // Semi
                [{p1: "???", p2: "???", w: null}]  // Final LB
            ],
            grandFinal: {p1: "???", p2: "???", w: null}
        };
    }
}

function setMode(mode) {
    currentMode = mode;
    document.getElementById('btn-single').classList.toggle('active', mode === 'single');
    document.getElementById('btn-double').classList.toggle('active', mode === 'double');
    resetTournament();
}

function resetTournament() {
    initData();
    render();
}

function render() {
    const explorer = document.getElementById('bracket-explorer');
    explorer.innerHTML = '';

    if (currentMode === 'single') {
        explorer.innerHTML = `<h2 class="section-title">Drabinka Pojedyncza</h2><div id="main-b" class="bracket-row"></div>`;
        renderBracket(state.main, 'main-b', 'S');
    } else {
        explorer.innerHTML = `
            <h2 class="section-title">Drabinka Wygranych</h2><div id="win-b" class="bracket-row"></div>
            <h2 class="section-title">Drabinka Przegranych</h2><div id="los-b" class="bracket-row"></div>
            <h2 class="section-title">Wielki Finał</h2><div id="grand-b" class="bracket-row"></div>
        `;
        renderBracket(state.winners, 'win-b', 'W');
        renderBracket(state.losers, 'los-b', 'L');
        renderBracket([[state.grandFinal]], 'grand-b', 'G');
    }
    updatePodium();
}

function renderBracket(rounds, containerId, type) {
    const container = document.getElementById(containerId);
    rounds.forEach((round, rIdx) => {
        const rDiv = document.createElement('div');
        rDiv.className = 'round';
        round.forEach((m, mIdx) => {
            const mDiv = document.createElement('div');
            mDiv.className = 'match';
            mDiv.appendChild(createPlayer(m.p1, m.w, type, rIdx, mIdx));
            mDiv.appendChild(createPlayer(m.p2, m.w, type, rIdx, mIdx));
            rDiv.appendChild(mDiv);
        });
        container.appendChild(rDiv);
    });
}

function createPlayer(name, winner, type, rIdx, mIdx) {
    const div = document.createElement('div');
    div.className = 'player';
    div.innerText = name;
    if (winner && name !== "???") div.classList.add(name === winner ? 'winner' : 'loser');
    div.onclick = () => handleWin(type, rIdx, mIdx, name);
    return div;
}

function handleWin(type, rIdx, mIdx, name) {
    if (name === "???") return;

    if (type === 'S') { // Single Elimination Logic
        state.main[rIdx][mIdx].w = name;
        const loser = (state.main[rIdx][mIdx].p1 === name) ? state.main[rIdx][mIdx].p2 : state.main[rIdx][mIdx].p1;
        if (rIdx < state.main.length - 1) {
            const nextM = Math.floor(mIdx / 2);
            if (mIdx % 2 === 0) state.main[rIdx+1][nextM].p1 = name; else state.main[rIdx+1][nextM].p2 = name;
            // Opcjonalne zbieranie danych do 3. miejsca
            if (rIdx === 1) { // Półfinały
                if (mIdx === 0) state.thirdPlace.p1 = loser; else state.thirdPlace.p2 = loser;
            }
        }
    } 
    else if (type === 'W') { // Winners Bracket Logic
        state.winners[rIdx][mIdx].w = name;
        const loser = (state.winners[rIdx][mIdx].p1 === name) ? state.winners[rIdx][mIdx].p2 : state.winners[rIdx][mIdx].p1;
        
        if (rIdx < 2) {
            const nextM = Math.floor(mIdx / 2);
            if (mIdx % 2 === 0) state.winners[rIdx+1][nextM].p1 = name; else state.winners[rIdx+1][nextM].p2 = name;
        } else { state.grandFinal.p1 = name; }

        // Przenoszenie do Losers
        if (rIdx === 0) {
            const nextL = Math.floor(mIdx / 2);
            if (mIdx % 2 === 0) state.losers[0][nextL].p1 = loser; else state.losers[0][nextL].p2 = loser;
        } else if (rIdx === 1) {
            state.losers[1][mIdx === 0 ? 1 : 0].p2 = loser;
        } else if (rIdx === 2) {
            state.losers[3][0].p2 = loser;
        }
    }
    else if (type === 'L') { // Losers Bracket Logic
        state.losers[rIdx][mIdx].w = name;
        if (rIdx === 0) state.losers[1][mIdx].p1 = name;
        else if (rIdx === 1) state.losers[2][0][mIdx === 0 ? 'p1' : 'p2'] = name;
        else if (rIdx === 2) state.losers[3][0].p1 = name;
        else if (rIdx === 3) state.grandFinal.p2 = name;
    }
    else if (type === 'G') {
        state.grandFinal.w = name;
    }

    render();
}

function updatePodium() {
    const container = document.getElementById('podium-container');
    let p1 = "???", p2 = "???", p3 = "???";

    if (currentMode === 'single') {
        const final = state.main[2][0];
        if (final.w) {
            p1 = final.w;
            p2 = final.w === final.p1 ? final.p2 : final.p1;
            p3 = "Półfinalista"; // Uproszczenie dla single
        }
    } else {
        if (state.grandFinal.w) {
            p1 = state.grandFinal.w;
            p2 = state.grandFinal.w === state.grandFinal.p1 ? state.grandFinal.p2 : state.grandFinal.p1;
            p3 = state.losers[3][0].w ? (state.losers[3][0].w === state.losers[3][0].p1 ? state.losers[3][0].p2 : state.losers[3][0].p1) : "???";
        }
    }

    if (p1 === "???") {
        container.innerHTML = "<p style='color:#666'>Klikaj wyniki, by wyłonić zwycięzców</p>";
    } else {
        container.innerHTML = `
            <div class="place p2"><div class="name">${p2}</div><div class="bar">2</div></div>
            <div class="place p1"><div class="name">${p1}</div><div class="bar">1</div></div>
            <div class="place p3"><div class="name">${p3}</div><div class="bar">3</div></div>
        `;
    }
}

// Start
setMode('single');
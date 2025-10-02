// Connect to Socket.IO server
const socket = io();

// ----- MATCHES LOGIC -----
const matchList = document.getElementById('matchList');
const unfinishedCountEl = document.getElementById('unfinishedCount');
const titleInput = document.getElementById('titleInput');

// Render the matches in the list
function renderMatches(data) {
    matchList.innerHTML = '';
    data.matches.forEach(match => {
        const li = document.createElement('li');
        li.className = match.status === 'finished' ? 'status-finished' : '';
        li.innerHTML = `
            <span>${match.title}</span>
            <span class="actions">
                ${match.status !== 'finished' ? `<button class="finish" onclick="finishMatch(${match.id})">Finish</button>` : ''}
                <button class="delete" onclick="deleteMatch(${match.id})">Delete</button>
            </span>
        `;
        matchList.appendChild(li);
    });
    unfinishedCountEl.textContent = data.unfinishedCount;
}

// Fetch matches from backend
async function fetchMatches() {
    const res = await fetch('/api/matches');
    const data = await res.json();
    renderMatches(data);
}

// Add a new match
async function addMatch() {
    const title = titleInput.value.trim();
    if (!title) return alert('Title is required');
    await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
    });
    titleInput.value = '';
}

// Finish a match
async function finishMatch(id) {
    await fetch(`/api/matches/${id}/finished`, { method: 'POST' });
}

// Delete a match
async function deleteMatch(id) {
    await fetch(`/api/matches/${id}`, { method: 'DELETE' });
}

// Listen for real-time updates from server
socket.on('matches:update', data => renderMatches(data));

// Initial fetch
fetchMatches();

// ----- CHAT LOGIC -----
const nicknameInput = document.getElementById('nicknameInput');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.querySelector('.chat-container button');

// Send chat message
function sendMessage() {
    const nickname = nicknameInput.value.trim() || 'Anonymous';
    const msg = chatInput.value.trim();
    if (!msg) return;

    // Display locally
    displayMessage({ nickname, msg });

    // Send to server
    socket.emit('chat:message', { nickname, msg });

    chatInput.value = '';
}

// Display a message in the chat box
function displayMessage(data) {
    const p = document.createElement('p');
    p.innerHTML = `<strong>${data.nickname}:</strong> ${data.msg}`;
    chatMessages.appendChild(p);
    chatMessages.scrollTop = chatMessages.scrollHeight; // scroll to bottom
}

// Button click
sendBtn.addEventListener('click', sendMessage);

// Press Enter in chat input
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Receive chat messages from server
socket.on('chat:message', data => {
    displayMessage(data);
});

// Receive chat history when connecting
socket.on('chat:message-history', history => {
    history.forEach(msg => displayMessage(msg));
});

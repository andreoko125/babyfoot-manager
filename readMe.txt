BabyFoot Manager – Real-Time Web Application

BabyFoot Manager is a simple real-time web application to manage table football (babyfoot) matches.  
The app allows users to create, finish, and delete matches collaboratively, while also providing a built-in chat system for communication.



Features

- Match Management
  - Create a new match
  - Finish a match
  - Delete a match
  - Completed matches are clearly marked
  - Counter of ongoing matches
- Real-Time Updates
  - Any change (create, update, delete) is instantly propagated to all connected clients
- Integrated Chat
  - Users can set a nickname
  - Messages are displayed with the sender’s nickname
  - Messages appear in real time for all users
- Frontend
  - No page reloads
  - Built using plain HTML, CSS, and JavaScript (no frameworks)
- Backend
  - Node.js with Express.js
  - Real-time communication using Socket.IO
  - PostgreSQL database for match storage


Technology Stack

- Node.js (v18+ recommended)  
- Express.js – server-side framework  
- Socket.IO – WebSocket communication  
- PostgreSQL – relational database  
- Vanilla JS, HTML, CSS – frontend  


Project Structure

babyfoot-manager/
│
├── public/
│ ├── index.html # Main interface (matches + chat)
│ ├── styles.css # Styles
│ └── script.js # Client-side logic
│
├── server.js # Express + Socket.IO backend
├── package.json # Project dependencies
└── README.md # Documentation




Setup Instructions

1. Clone the Repository

git clone https://github.com/your-username/babyfoot-manager.git
cd babyfoot-manager

2. Install Dependencies 

npm install

3. Configure PostgreSQ

CREATE TABLE matches (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'ongoing',
    created_at TIMESTAMP DEFAULT now(),
    ended_at TIMESTAMP
);
Update the database connection details in server.js:
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'babyfoot',
    password: 'YOUR_PASSWORD',
    port: 5432,
});




Running the Application

Start the server:

node server.js


Open your browser at:

http://localhost:3000

Usage
Matches

Enter a match name and click Create Match

Use Finish to mark a match as completed

Use Delete to remove a match

The counter updates automatically

Chat

Enter a nickname to start chatting

Messages include the sender’s nickname

Messages appear instantly for all users


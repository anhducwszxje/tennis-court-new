import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CourtListPage from './pages/CourtListPage';
import CourtDetailPage from './pages/CourtDetailPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <div className="logo">TennisMaster</div>
          <div className="nav-links">
            <a href="/">Home</a>
            <a href="/courts">Courts</a>
            <a href="#">Coaches</a>
            <a href="#">Events</a>
            <a href="#">Contact</a>
          </div>
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<CourtListPage />} />
            <Route path="/courts" element={<CourtListPage />} />
            <Route path="/courts/:id" element={<CourtDetailPage />} />
          </Routes>
        </main>
        <footer>
          <p>&copy; 2024 TennisMaster. Premium Courts Management.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;

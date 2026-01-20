import React, { useState, useEffect } from 'react';
import { CalculationTree } from './components/CalculationTree';
import { AuthModal } from './components/AuthModal';
import { CreateCalculationForm } from './components/CreateCalculationForm';
import { api } from './services/api';
import './App.css';
import { User } from './interface/User';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [calculations, setCalculations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    loadCalculations();
  }, []);

  const loadCalculations = async () => {
    try {
      setLoading(true);
      const data = await api.getCalculations();
      setCalculations(data);
    } catch (error) {
      console.error('Error loading calculations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData: User, token: string) => {
    setUser(userData);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const handleCalculationCreated = () => {
    loadCalculations();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Number Communication</h1>
        <div className="auth-section">
          {user ? (
            <>
              <span className="username">Welcome, {user.username}!</span>
              <button onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => setShowAuthModal(true)} className="btn btn-primary">
              Login / Register
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {user && (
          <div className="create-section">
            <CreateCalculationForm
              onCalculationCreated={handleCalculationCreated}
            />
          </div>
        )}

        <div className="calculations-section">
          <h2>Calculation Tree</h2>
          {loading ? (
            <div className="loading">Loading...</div>
          ) : calculations.length === 0 ? (
            <div className="empty-state">
              No calculations yet. {user ? 'Create a starting number!' : 'Login to create one!'}
            </div>
          ) : (
            <CalculationTree
              calculations={calculations}
              onOperationAdded={handleCalculationCreated}
              isAuthenticated={!!user}
            />
          )}
        </div>
      </main>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onLogin={handleLogin}
        />
      )}
    </div>
  );
}

export default App;

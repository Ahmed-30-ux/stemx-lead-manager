import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { api } from './services/api';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AddLead from './components/AddLead';
import LeadList from './components/LeadList';
import LeadDetail from './components/LeadDetail';
import SearchPage from './components/SearchPage';
import CoursesPage from './components/CoursesPage';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(api.auth.isLoggedIn());
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (isLoggedIn) {
      api.auth.me().then(u => setUser(u)).catch(() => {
        api.auth.logout();
        setIsLoggedIn(false);
      });
    }
  }, [isLoggedIn]);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    api.auth.logout();
    setIsLoggedIn(false);
    setUser(null);
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar user={user} onLogout={handleLogout} />
        <main className="flex-1 p-8 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/leads" element={<LeadList />} />
            <Route path="/add" element={<AddLead />} />
            <Route path="/lead/:id" element={<LeadDetail />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;

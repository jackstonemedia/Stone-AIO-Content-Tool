import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Agents from './pages/Agents';
import Queue from './pages/Queue';
import Library from './pages/Library';
import Platforms from './pages/Platforms';
import Settings from './pages/Settings';
import Dashboard from './pages/Dashboard';
import PlaceholderPage from './pages/PlaceholderPage';
import { 
  Bot, 
  CalendarClock, 
  Library as LibraryIcon, 
  BarChart3, 
  Plug, 
  Settings as SettingsIcon, 
  ScrollText 
} from 'lucide-react';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="agents" element={<Agents />} />
            <Route path="queue" element={<Queue />} />
            <Route path="library" element={<Library />} />
            <Route path="analytics" element={<PlaceholderPage title="Analytics" icon={BarChart3} />} />
            <Route path="platforms" element={<Platforms />} />
            <Route path="settings" element={<Settings />} />
            <Route path="logs" element={<PlaceholderPage title="System Logs" icon={ScrollText} />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

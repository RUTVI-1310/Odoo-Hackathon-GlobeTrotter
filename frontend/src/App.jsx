import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CreateTrip from './pages/CreateTrip.jsx';
import BuildItinerary from './pages/BuildItinerary.jsx';
import TripListing from './pages/TripListing.jsx';
import Profile from './pages/Profile.jsx';
import ActivitySearch from './pages/ActivitySearch.jsx';
import ItineraryView from './pages/ItineraryView.jsx';
import Community from './pages/Community.jsx';
import CalendarView from './pages/CalendarView.jsx';
import AdminPanel from './pages/AdminPanel.jsx';

import './App.css';
import { AuthProvider } from './context/AuthContext.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="trips" element={<TripListing />} />
          <Route path="trips/new" element={<CreateTrip />} />
          <Route path="trips/itinerary" element={<BuildItinerary />} />
          <Route path="trips/itinerary/view" element={<ItineraryView />} />
          <Route path="search" element={<ActivitySearch />} />
          <Route path="community" element={<Community />} />
          <Route path="calendar" element={<CalendarView />} />
          <Route path="profile" element={<Profile />} />
          <Route path="admin" element={<AdminPanel />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

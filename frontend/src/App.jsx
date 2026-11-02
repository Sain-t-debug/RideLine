/**
 * Main Application Component
 * Sets up React Router routing, navbar/footer layout, and role-protected routes.
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public & Customer Pages
import Home from './pages/Home';
import CustomerDashboard from './pages/CustomerDashboard';
import JourneyDetail from './pages/JourneyDetail';
import MyBookings from './pages/MyBookings';
import TrackJourney from './pages/TrackJourney';
import Login from './pages/Login';
import Register from './pages/Register';

// Driver Pages
import DriverJobs from './pages/driver/DriverJobs';
import DriverJobScreen from './pages/driver/DriverJobScreen';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminJourneys from './pages/admin/AdminJourneys';
import AdminBookings from './pages/admin/AdminBookings';
import AdminFleet from './pages/admin/AdminFleet';
import AdminLiveMap from './pages/admin/AdminLiveMap';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/journeys/:id" element={<JourneyDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Customer Routes */}
              <Route
                path="/customer"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookings"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <MyBookings />
                  </ProtectedRoute>
                }
              />

              {/* Shared Live Tracking Route (Customer with confirmed booking, Admin, Driver) */}
              <Route
                path="/track/:journeyId"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin', 'driver']}>
                    <TrackJourney />
                  </ProtectedRoute>
                }
              />

              {/* Driver Mobile Routes */}
              <Route
                path="/driver"
                element={
                  <ProtectedRoute allowedRoles={['driver']}>
                    <DriverJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/driver/job/:id"
                element={
                  <ProtectedRoute allowedRoles={['driver']}>
                    <DriverJobScreen />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes with Sidebar */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="journeys" element={<AdminJourneys />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="fleet" element={<AdminFleet />} />
                <Route path="map" element={<AdminLiveMap />} />
              </Route>

              {/* Catch-all 404 Route */}
              <Route
                path="*"
                element={
                  <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                    <h1 style={{ fontSize: '3rem', marginBottom: '10px' }}>404</h1>
                    <p className="text-muted" style={{ marginBottom: '20px' }}>
                      The requested page could not be found.
                    </p>
                    <Navigate to="/" replace />
                  </div>
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

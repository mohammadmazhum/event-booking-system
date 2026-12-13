
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Events from './pages/Events';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';
import Navbar from './components/Navbar';

const Placeholder = ({ title }) => (
    <div className="p-10 text-center text-2xl font-bold">
        {title}
    </div>
);

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Navbar />
                <Routes>

                    <Route path="/" element={<Navigate to="/events" replace />} />

                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/events" element={<Events />} />

                        <Route
                            path="/my-bookings"
                            element={<MyBookings />} />
                    </Route>

                    <Route element={<ProtectedRoute adminOnly />}>
                        <Route
                            path="admin"
                            element={<AdminDashboard />}
                        />
                    </Route>

                    <Route path="*" element={<Navigate to="/events" replace />} />

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;

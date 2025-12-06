import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import screens
import Login from './screens/Auth/Login';
import Dashboard from './screens/Dashboard/Dashboard';
import Gudang from './screens/MasterData/Gudang';
import Supplier from './screens/MasterData/Supplier';
import Product from './screens/MasterData/Product';
import Transaction from './screens/Transaction/Transaction';

// Import components
import ProtectedRoute from './router/ProtectedRoute';
import useAuthStore from './store/authStore';

function App() {
  const { token } = useAuthStore();

  return (
    <>
      <Router>
        <Routes>
          {/* Public Route */}
          <Route
            path="/login"
            element={token ? <Navigate to="/" replace /> : <Login />}
          />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/master-data/gudang"
            element={
              <ProtectedRoute>
                <Gudang />
              </ProtectedRoute>
            }
          />
          <Route
            path="/master-data/supplier"
            element={
              <ProtectedRoute>
                <Supplier />
              </ProtectedRoute>
            }
          />
          <Route
            path="/master-data/barang"
            element={
              <ProtectedRoute>
                <Product />
              </ProtectedRoute>
            }
          />
          <Route
            path="/transaksi"
            element={
              <ProtectedRoute>
                <Transaction />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>

      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

export default App;

import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'; // ✅ Navigate added
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../node_modules/bootstrap/dist/css/bootstrap.css';

import AddProduct from './Products/Pages/AddProduct';
import ViewProduct from './Products/Pages/ViewProduct';
import Login from './Products/Pages/Login';
import UpdateProduct from './Products/Pages/UpdateProduct';
import Register from './Products/Pages/Register';
import Dashboard from './Products/Pages/Dashboard';
import Header from "./templetes/Header";
import Cart from './Products/Pages/Cart';
import SearchResult from './templetes/SearchResult';
import Invoice from './Products/Pages/Invoice';
import Payment from './Products/Pages/Payment';
import AdminDashboard from './Products/Pages/AdminDashboard';
import CompareProduct from './Products/Pages/CompareProduct';
import HelpSupport from './Products/Pages/HelpAndSupprot';
import OrderHistory from './Products/Pages/OrderHistory';
import Profile from './Products/Pages/Profile';
import ForgotPassword from './Products/Pages/ForgotPassword';

// ✅ Pure function — no side effects during render
const isLoggedIn = () => {
  try {
    const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
    if (!loginInfo?.token) return false;
    const payload = JSON.parse(atob(loginInfo.token.split('.')[1]));
    return payload.exp > Date.now() / 1000; // ✅ true if NOT expired
  } catch (e) {
    return false;
  }
};

const getUserType = () => {
  try {
    return JSON.parse(localStorage.getItem("loginInfo"))?.userType || null;
  } catch (e) {
    return null;
  }
};

// ✅ Protected Route
const ProtectedRoute = ({ children }) => {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return children;
};

// ✅ Admin Route
const AdminRoute = ({ children }) => {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  if (getUserType() !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
      />
      <Header />
      <div className='app'>
        <Routes>

          {/*  Public routes — no login needed */}
          <Route path='/' element={<Login />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />

          {/*  Protected routes — login required */}
          <Route path='/dashboard' element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path='/add' element={<ProtectedRoute><AddProduct /></ProtectedRoute>} />
          <Route path='/view' element={<ProtectedRoute><ViewProduct /></ProtectedRoute>} />
          <Route path='/edit/:id' element={<ProtectedRoute><UpdateProduct /></ProtectedRoute>} />
          <Route path='/cart' element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path='/search' element={<ProtectedRoute><SearchResult /></ProtectedRoute>} />
          <Route path='/invoice' element={<ProtectedRoute><Invoice /></ProtectedRoute>} />
          <Route path='/payment' element={<ProtectedRoute><Payment /></ProtectedRoute>} />
          <Route path='/compare' element={<ProtectedRoute><CompareProduct /></ProtectedRoute>} />
          <Route path='/help' element={<ProtectedRoute><HelpSupport /></ProtectedRoute>} />
          <Route path='/orders' element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
          <Route path='/profile' element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/*  Admin only route */}
          <Route path='/admin' element={<AdminRoute><AdminDashboard /></AdminRoute>} />

          {/*  Catch all — redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AssistantChat from "./components/AssistantChat";
import Home from "./pages/customer/Home";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import Orders from "./pages/customer/Orders";
import Login from "./pages/customer/Login";
import SellerPanel from "./pages/seller/SellerPanel";
import AdminPanel from "./pages/admin/AdminPanel";
import DeliveryPanel from "./pages/delivery/DeliveryPanel";

export default function App() {
  const { pathname } = useLocation();
  const staff = pathname.startsWith("/admin") || pathname.startsWith("/delivery") || pathname.startsWith("/seller");
  return <>
    <Navbar />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<ProtectedRoute role="customer"><Checkout /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute role="customer"><Orders /></ProtectedRoute>} />
      <Route path="/login" element={<Login />} />
      <Route path="/seller" element={<ProtectedRoute role="seller"><SellerPanel /></ProtectedRoute>} />
      <Route path="/delivery" element={<ProtectedRoute role="delivery"><DeliveryPanel /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminPanel /></ProtectedRoute>} />
      <Route path="*" element={<Home />} />
    </Routes>
    <Footer />
    {!staff && <AssistantChat />}
  </>;
}

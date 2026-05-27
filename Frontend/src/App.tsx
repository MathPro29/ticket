import './App.css'
import { BrowserRouter, Routes, Route } from "react-router";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Homepage from './pages/Homepage.tsx';
import Login from './pages/public/Login.tsx';
import Register from './pages/public/Register.tsx'; 
import Uhomepage from './pages/user/Uhomepage.tsx';



function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/uhomepage" element={<Uhomepage />} />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  )
}

export default App

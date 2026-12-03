
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Skills from "./pages/Skills";
import MySkills from "./pages/MySkills";
import ProviderProfile from "./pages/ProviderProfile";
import Assistance from "./pages/Assistance";
import MyAssistance from "./pages/MyAssistance";
import Training from "./pages/Training";
import MyTrainings from "./pages/MyTrainings";
import Community from "./pages/Community";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                {/* Public Pages */}
                <Route path="/" element={<Home />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />

                {/* Protected Pages */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/skills"
                    element={
                        <ProtectedRoute>
                            <Skills />
                        </ProtectedRoute>
                    }
                />
                <Route
                  path="/my-skills"
                  element={
                      <ProtectedRoute>
                          <MySkills />
                        </ProtectedRoute>
                    }
                />
                <Route
                  path="/providers/:id"
                  element={
                      <ProtectedRoute>
                      <ProviderProfile />
                  </ProtectedRoute>
                   }
                  />
                  <Route
                  path="/assistance"
                  element={
                    <ProtectedRoute>
                    <Assistance />
                    </ProtectedRoute>
                    }
                  />
                  <Route
                  path="/my-assistance"
                  element={
                    <ProtectedRoute>
                    <MyAssistance />
                    </ProtectedRoute>
                  }
                  />
                  <Route
                  path="/training"
                  element={
                    <ProtectedRoute>
                    <Training />
                    </ProtectedRoute>
                  }
                  />
                  <Route
                  path="/training"
                  element={
                    <ProtectedRoute>
                      <Training />
                    </ProtectedRoute>
                    }
                  />
                  <Route
                  path="/my-trainings"
                  element={
                    <ProtectedRoute>
                      <MyTrainings />
                    </ProtectedRoute>
                    }
                 />
                 <Route
                path="/community"
                element={
                        <ProtectedRoute>
                          <Community />
                    </ProtectedRoute>
                    }
                />
                <Route
                path="/notifications"
                element={
                      <ProtectedRoute>
                        <Notifications />
                      </ProtectedRoute>
                      } 
                    />
                    <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import OTPVerification from "./pages/OTPVerification";
import Dashboard from "./pages/Dashboard";
import Resume from "./pages/Resume";
import Jobs from "./pages/Jobs";
import Applications from "./pages/Applications";
import Settings from "./pages/Settings";
import AddCV from "./pages/AddCV";
import ButtonDemoPage from "./pages/ButtonDemoPage";
import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { HomePage } from "./components/landingpage/HomePage";
import UploadScreen from "./pages/UploadScreen";
import JobProfileScreen from "./pages/JobProfileScreen";
import CreateApplicationKit from "./pages/CreateApplicationKit";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const Layout = ({ children }) => (
    <div className="min-h-screen flex">
      {/* Sidebar for desktop */}
      <div className="hidden md:block">
        <Sidebar open={true} setOpen={setSidebarOpen} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <Navbar setOpen={setSidebarOpen} />
        <main className="flex-1 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/login"
        element={
          // <PrivateRoute>
          <Login />
          // </PrivateRoute>
        }
      />
      <Route
        path="/verify-otp"
        element={
          // <PrivateRoute>
          <OTPVerification />
          // </PrivateRoute>
        }
      />
      <Route path="/upload" element={<UploadScreen />} />
      <Route path="/job-profile" element={<JobProfileScreen />} />
      <Route
        path="/create-application-kit"
        element={<CreateApplicationKit />}
      />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/resume"
        element={
          <PrivateRoute>
            <Layout>
              <Resume />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/resume/add"
        element={
          <PrivateRoute>
            <Layout>
              <AddCV />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/applications"
        element={
          <PrivateRoute>
            <Layout>
              <Applications />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/jobs"
        element={
          <PrivateRoute>
            <Layout>
              <Jobs />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <Layout>
              <Settings />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/button-demo"
        element={
          <PrivateRoute>
            <Layout>
              <ButtonDemoPage />
            </Layout>
          </PrivateRoute>
        }
      />
      {/* Catch all route - redirect to applications if authenticated, otherwise to home */}
      <Route
        path="*"
        element={
          <PrivateRoute>
            <Navigate to="/applications" replace />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

export default App;

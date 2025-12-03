import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAppSelector } from '@/redux/hooks';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const AdminLayout = () => {
  const { isAuthenticated } = useAppSelector((state) => state.adminAuth);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

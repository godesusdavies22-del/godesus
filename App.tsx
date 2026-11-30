import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { isAdmin, isFinance, isTeacher, isStudent, isRegistrar, isCustomRole } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';
import AuthPage from '@/components/AuthPage';
import Layout from '@/components/Layout';
import Messages from '@/components/Messages';
import AdminDashboard from '@/components/AdminDashboard';
import FinanceDashboard from '@/components/FinanceDashboard';
import StudentDashboard from '@/components/StudentDashboard';
import TeacherDashboard from '@/components/TeacherDashboard';
import RegistrarDashboard from '@/components/RegistrarDashboard';
import PasswordResetPage from '@/components/PasswordResetPage';
import { Loader2 } from 'lucide-react';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('recipient_id', user.id).is('read_at', null)
      .then(({ count }) => setUnreadCount(count ?? 0));
  }, [user, activeView]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!user || !profile) return <AuthPage />;
  if (profile.must_reset_password) return <PasswordResetPage />;

  const renderView = () => {
    if (activeView === 'messages') return <Messages />;
    const registrarViews = ['register-student', 'enrollments', 'teacher-assignment', 'subjects', 'payments'];
    if (isRegistrar(profile.role)) return <RegistrarDashboard view={activeView} />;
    if (isAdmin(profile.role)) {
      if (registrarViews.includes(activeView)) return <RegistrarDashboard view={activeView} />;
      return <AdminDashboard view={activeView} />;
    }
    if (isFinance(profile.role)) return <FinanceDashboard view={activeView} />;
    if (isTeacher(profile.role)) return <TeacherDashboard view={activeView} />;
    if (isStudent(profile.role)) return <StudentDashboard view={activeView} />;
    if (isCustomRole(profile.role)) {
      const financeViews = ['fees', 'invoices', 'payments', 'ledger', 'reports'];
      const registrarViews = ['register-student', 'enrollments', 'teacher-assignment', 'subjects'];
      if (financeViews.includes(activeView)) return <FinanceDashboard view={activeView} />;
      if (registrarViews.includes(activeView)) return <RegistrarDashboard view={activeView} />;
      return <AdminDashboard view={activeView} />;
    }
    return <AuthPage />;
  };

  return (
    <Layout activeView={activeView} onViewChange={setActiveView} unreadCount={unreadCount}>
      {renderView()}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

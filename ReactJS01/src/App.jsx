import { Navigate, Outlet } from 'react-router-dom';
import axios from './util/axios.customize';
import { useContext, useEffect } from 'react';
import { AuthContext, defaultAuthState } from './components/context/auth.context';
import Navbar from './components/Navbar';

function App() {
  const { auth, setAuth, appLoading, setAppLoading } = useContext(AuthContext);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setAppLoading(false);
      return;
    }

    const fetchAccount = async () => {
      try {
        const res = await axios.get('/v1/api/account');
        if (res && res.email) {
          setAuth({
            isAuthenticated: true,
            user: {
              id: res.id || '',
              email: res.email,
              name: res.name,
              role: res.role || 'Member'
            }
          })
        }
      } catch (error) {
        console.error('Unable to load account info:', error);
        localStorage.removeItem('access_token');
        setAuth(defaultAuthState);
      } finally {
        setAppLoading(false);
      }
    }
    fetchAccount();
  }, [setAuth, setAppLoading])

  if (appLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-5 py-3 backdrop-blur">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          <span className="text-sm font-medium tracking-wide text-slate-200">Đang tải cửa hàng</span>
        </div>
      </div>
    )
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  )
}

export default App

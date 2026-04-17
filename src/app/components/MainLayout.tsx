import { useEffect } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { 
  Calendar, 
  TestTube, 
  Users, 
  Briefcase, 
  Building2, 
  UserCircle,
  Search,
  BarChart3,
  Settings,
  FileText,
  LogOut,
  Menu,
  X,
  User,
  Stethoscope,
  ClipboardList
} from 'lucide-react';
import { useState } from 'react';
import logo from '../../imports/e1161e3d-cc6c-43fc-b9e9-64427b7d2484-removebg-preview.png';

export function MainLayout() {
  const { isAuthenticated, logout, user, currentProfile, setCurrentProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null;
  }

  const menuItems = [
    { icon: Calendar, label: 'Agendar Consulta', path: '/agendar-consulta' },
    { icon: TestTube, label: 'Agendar Exame', path: '/agendar-exame' },
    { icon: Users, label: 'Pacientes', path: '/pacientes' },
    { icon: Briefcase, label: 'Colaboradores', path: '/colaboradores' },
    { icon: User, label: 'Usuários', path: '/usuarios' },
    { icon: Stethoscope, label: 'Médicos', path: '/medicos' },
    { icon: ClipboardList, label: 'Tipos de Consulta', path: '/tipos-consulta' },
    { icon: ClipboardList, label: 'Tipos de Exame', path: '/tipos-exame' },
    { icon: Building2, label: 'Unidades', path: '/unidades' },
    { icon: UserCircle, label: 'Lideranças', path: '/liderancas' },
    { icon: Search, label: 'Consultar Agendamentos', path: '/agendamentos' },
    { icon: BarChart3, label: 'Relatórios', path: '/relatorios' },
    { icon: Settings, label: 'Configurações', path: '/configuracoes' },
    { icon: FileText, label: 'Logs', path: '/logs' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getProfileLabel = (profile: string) => {
    const labels = {
      admin: 'Administrador',
      user: 'Usuário',
      viewer: 'Visualizador'
    };
    return labels[profile as keyof typeof labels] || 'Usuário';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link to="/" className="flex items-center gap-3">
              <img src={logo} alt="Logo" className="h-12 w-auto object-contain" />
              <div className="hidden sm:block">
                <h1 className="font-bold text-gray-900 text-lg">Sistema de Agendamentos</h1>
                <p className="text-xs text-gray-500">Gestão Médica</p>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {/* Seletor de Perfil */}
            {user?.profiles && user.profiles.length > 1 && (
              <select
                value={currentProfile}
                onChange={(e) => setCurrentProfile(e.target.value as 'admin' | 'user' | 'viewer')}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              >
                {user.profiles.map(profile => (
                  <option key={profile} value={profile}>
                    {getProfileLabel(profile)}
                  </option>
                ))}
              </select>
            )}
            <div className="text-right hidden sm:block">
              <p className="font-medium text-gray-900">{user?.name}</p>
              <p className="text-sm text-gray-500">{getProfileLabel(currentProfile)}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
              title="Sair"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="pt-20 flex">
        {/* Sidebar */}
        <aside 
          className={`
            fixed lg:sticky top-20 left-0 h-[calc(100vh-5rem)] bg-white shadow-lg
            transition-transform duration-300 z-40
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            w-72
          `}
        >
          <nav className="p-4 space-y-1 overflow-y-auto h-full">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                    ${isActive 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
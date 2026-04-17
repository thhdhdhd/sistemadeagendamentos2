import { useState, useEffect } from 'react';
import { Settings, Lock, Download, Upload, User, Moon, Sun } from 'lucide-react';
import { db, User as UserType } from '../services/database';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export function Configuracoes() {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });
  const [changePasswordData, setChangePasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [adminChangePassword, setAdminChangePassword] = useState({
    username: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [userSearch, setUserSearch] = useState('');
  const [foundUsers, setFoundUsers] = useState<UserType[]>([]);

  useEffect(() => {
    // Aplicar tema ao carregar
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', String(newMode));
    
    if (newMode) {
      document.documentElement.classList.add('dark');
      toast.success('Tema escuro ativado!');
    } else {
      document.documentElement.classList.remove('dark');
      toast.success('Tema claro ativado!');
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    const users = db.read<UserType>('users');
    const currentUser = users.find(u => u.id === user.id);

    if (!currentUser || currentUser.password !== changePasswordData.currentPassword) {
      toast.error('Senha atual incorreta');
      return;
    }

    if (changePasswordData.newPassword !== changePasswordData.confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }

    if (changePasswordData.newPassword.length < 6) {
      toast.error('A nova senha deve ter pelo menos 6 caracteres');
      return;
    }

    db.update('users', user.id, { password: changePasswordData.newPassword });
    db.addLog(user.id, user.username, 'ALTERAR_SENHA', 'Usuário alterou sua própria senha');
    
    setChangePasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    toast.success('Senha alterada com sucesso!');
  };

  const handleSearchUser = () => {
    if (userSearch.length < 3) {
      toast.error('Digite pelo menos 3 caracteres');
      return;
    }

    const users = db.read<UserType>('users');
    const found = users.filter(u => 
      u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.name.toLowerCase().includes(userSearch.toLowerCase())
    );
    
    setFoundUsers(found);
  };

  const handleAdminChangePassword = (e: React.FormEvent) => {
    e.preventDefault();

    if (user?.role !== 'admin') {
      toast.error('Apenas administradores podem alterar senhas de outros usuários');
      return;
    }

    if (!adminChangePassword.username) {
      toast.error('Selecione um usuário');
      return;
    }

    if (adminChangePassword.newPassword !== adminChangePassword.confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }

    const users = db.read<UserType>('users');
    const targetUser = users.find(u => u.username === adminChangePassword.username);

    if (!targetUser) {
      toast.error('Usuário não encontrado');
      return;
    }

    db.update('users', targetUser.id, { password: adminChangePassword.newPassword });
    db.addLog(user.id, user.username, 'ALTERAR_SENHA_ADMIN', `Admin alterou senha do usuário: ${targetUser.username}`);
    
    setAdminChangePassword({ username: '', newPassword: '', confirmPassword: '' });
    setUserSearch('');
    setFoundUsers([]);
    toast.success('Senha alterada com sucesso!');
  };

  const handleExportBackup = () => {
    const data = db.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    db.addLog(user?.id || '', user?.username || '', 'EXPORTAR_BACKUP', 'Backup dos dados exportado');
    toast.success('Backup exportado com sucesso!');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = db.importData(content);
      
      if (success) {
        db.addLog(user?.id || '', user?.username || '', 'IMPORTAR_BACKUP', 'Backup dos dados importado');
        toast.success('Backup importado com sucesso! Recarregue a página.');
      } else {
        toast.error('Erro ao importar backup');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
          <Settings className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
          <p className="text-gray-600">Gerencie as configurações do sistema</p>
        </div>
      </div>

      {/* Tema */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          {darkMode ? <Moon size={20} /> : <Sun size={20} />}
          Tema
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Modo Escuro</p>
            <p className="text-sm text-gray-600">Altere a aparência do sistema</p>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`relative w-14 h-8 rounded-full transition-colors ${darkMode ? 'bg-blue-600' : 'bg-gray-300'}`}
          >
            <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${darkMode ? 'translate-x-6' : ''}`} />
          </button>
        </div>
      </div>

      {/* Alterar Senha */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Lock size={20} />
          Alterar Minha Senha
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Senha Atual</label>
            <input
              type="password"
              value={changePasswordData.currentPassword}
              onChange={(e) => setChangePasswordData({...changePasswordData, currentPassword: e.target.value})}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Nova Senha</label>
            <input
              type="password"
              value={changePasswordData.newPassword}
              onChange={(e) => setChangePasswordData({...changePasswordData, newPassword: e.target.value})}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Confirmar Nova Senha</label>
            <input
              type="password"
              value={changePasswordData.confirmPassword}
              onChange={(e) => setChangePasswordData({...changePasswordData, confirmPassword: e.target.value})}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Alterar Senha
          </button>
        </form>
      </div>

      {/* Admin: Alterar Senha de Outro Usuário */}
      {user?.role === 'admin' && (
        <div className="bg-white rounded-xl shadow-md p-6 border-2 border-red-200">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-red-700">
            <User size={20} />
            Alterar Senha de Usuário (Admin)
          </h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Buscar Usuário</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Digite o nome ou usuário (mínimo 3 caracteres)"
                className="flex-1 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <button
                type="button"
                onClick={handleSearchUser}
                className="px-6 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Buscar
              </button>
            </div>
          </div>

          {foundUsers.length > 0 && (
            <div className="mb-4 space-y-2">
              {foundUsers.map(u => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setAdminChangePassword({...adminChangePassword, username: u.username});
                    setFoundUsers([]);
                    setUserSearch('');
                  }}
                  className="w-full text-left p-3 border rounded-lg hover:bg-gray-50"
                >
                  <p className="font-medium">{u.name}</p>
                  <p className="text-sm text-gray-600">Usuário: {u.username}</p>
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleAdminChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Usuário Selecionado</label>
              <input
                type="text"
                value={adminChangePassword.username}
                readOnly
                className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                placeholder="Busque e selecione um usuário acima"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Nova Senha</label>
              <input
                type="password"
                value={adminChangePassword.newPassword}
                onChange={(e) => setAdminChangePassword({...adminChangePassword, newPassword: e.target.value})}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Confirmar Nova Senha</label>
              <input
                type="password"
                value={adminChangePassword.confirmPassword}
                onChange={(e) => setAdminChangePassword({...adminChangePassword, confirmPassword: e.target.value})}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
            </div>
            <button
              type="submit"
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors"
            >
              Alterar Senha do Usuário
            </button>
          </form>
        </div>
      )}

      {/* Backup */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="font-bold text-lg mb-4">Backup de Dados</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-3">
              Exporte todos os dados do sistema em formato JSON para fazer backup ou transferir para outro dispositivo.
            </p>
            <button
              onClick={handleExportBackup}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download size={20} />
              Exportar Backup
            </button>
          </div>

          <div className="pt-4 border-t">
            <p className="text-sm text-gray-600 mb-3">
              Importe um arquivo de backup previamente exportado. Atenção: isso substituirá todos os dados atuais.
            </p>
            <label className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer inline-flex">
              <Upload size={20} />
              Importar Backup
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
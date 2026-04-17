import { useState } from 'react';
import { Search, TestTube, User, Building2, Clock, UserCircle, Check } from 'lucide-react';
import { db, Patient, Agendamento, Unidade, Lideranca } from '../services/database';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';

export function AgendarExame() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    unidadeId: '',
    tipoExame: '',
    data: '',
    hora: '',
    medico: '',
    liderancaId: '',
  });

  const patients = db.read<Patient>('patients');
  const unidades = db.read<Unidade>('unidades');
  const liderancas = db.read<Lideranca>('liderancas');

  const filteredPatients = searchTerm.length >= 3
    ? patients.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.cpf.includes(searchTerm)
      )
    : [];

  const tiposExame = [
    'Exame de Sangue',
    'Raio-X',
    'Ultrassonografia',
    'Tomografia',
    'Ressonância Magnética',
    'Eletrocardiograma',
    'Endoscopia',
    'Colonoscopia'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPatient) {
      toast.error('Selecione um paciente');
      return;
    }

    if (!formData.unidadeId || !formData.tipoExame || !formData.data || !formData.hora) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const agendamento: Agendamento = {
        id: Date.now().toString(),
        protocolo: db.generateProtocolo(),
        tipo: 'exame',
        pacienteId: selectedPatient.id,
        unidadeId: formData.unidadeId,
        tipoExame: formData.tipoExame,
        data: formData.data,
        hora: formData.hora,
        medico: formData.medico,
        liderancaId: formData.liderancaId || undefined,
        status: 'agendado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: user?.id || '',
      };

      db.create('agendamentos', agendamento);
      db.addLog(
        user?.id || '',
        user?.username || '',
        'AGENDAMENTO_EXAME',
        `Agendamento de exame criado - Protocolo: ${agendamento.protocolo} - Paciente: ${selectedPatient.name}`
      );

      toast.success(`Exame agendado com sucesso! Protocolo: ${agendamento.protocolo}`);
      setLoading(false);
      navigate('/agendamentos');
    }, 500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
          <TestTube className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agendar Exame</h1>
          <p className="text-gray-600">Cadastre um novo agendamento de exame</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Busca de Paciente */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2">
            <Search size={20} />
            Buscar Paciente
          </h2>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Digite o nome ou CPF (mínimo 3 caracteres)"
              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
            />
          </div>

          {searchTerm.length > 0 && searchTerm.length < 3 && (
            <p className="text-sm text-gray-500 italic">Digite pelo menos 3 caracteres para buscar</p>
          )}

          {searchTerm.length >= 3 && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredPatients.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Nenhum paciente encontrado</p>
              ) : (
                filteredPatients.map(patient => (
                  <button
                    key={patient.id}
                    onClick={() => {
                      setSelectedPatient(patient);
                      setSearchTerm('');
                    }}
                    className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-green-50 hover:border-green-300 transition-all"
                  >
                    <p className="font-medium text-gray-900">{patient.name}</p>
                    <p className="text-sm text-gray-600">CPF: {patient.cpf}</p>
                  </button>
                ))
              )}
            </div>
          )}

          {selectedPatient && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Check className="text-green-600" size={20} />
                <p className="font-medium text-green-800">Paciente Selecionado</p>
              </div>
              <p className="font-bold text-gray-900">{selectedPatient.name}</p>
              <p className="text-sm text-gray-600">CPF: {selectedPatient.cpf}</p>
              {selectedPatient.telefone && (
                <p className="text-sm text-gray-600">Tel: {selectedPatient.telefone}</p>
              )}
            </div>
          )}
        </div>

        {/* Formulário */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2">
            <TestTube size={20} />
            Dados do Exame
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Building2 size={16} className="inline mr-1" />
                Unidade *
              </label>
              <select
                value={formData.unidadeId}
                onChange={(e) => setFormData({ ...formData, unidadeId: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                required
              >
                <option value="">Selecione uma unidade</option>
                {unidades.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Exame *
              </label>
              <select
                value={formData.tipoExame}
                onChange={(e) => setFormData({ ...formData, tipoExame: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                required
              >
                <option value="">Selecione o tipo de exame</option>
                {tiposExame.map(tipo => (
                  <option key={tipo} value={tipo}>{tipo}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data *
                </label>
                <input
                  type="date"
                  value={formData.data}
                  onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hora *
                </label>
                <input
                  type="time"
                  value={formData.hora}
                  onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Médico Solicitante (opcional)
              </label>
              <input
                type="text"
                value={formData.medico}
                onChange={(e) => setFormData({ ...formData, medico: e.target.value })}
                placeholder="Nome do médico solicitante"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <UserCircle size={16} className="inline mr-1" />
                Liderança
              </label>
              <select
                value={formData.liderancaId}
                onChange={(e) => setFormData({ ...formData, liderancaId: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              >
                <option value="">Selecione uma liderança</option>
                {liderancas.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !selectedPatient}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Agendando...' : 'Agendar Exame'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

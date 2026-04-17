import { useState } from 'react';
import { Search, Eye, FileText, Edit, Trash2 } from 'lucide-react';
import { db, Agendamento, Patient, Unidade } from '../services/database';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';
import jsPDF from 'jspdf';

export function ConsultaAgendamentos() {
  const { user } = useAuth();
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>(db.read('agendamentos'));
  const [searchTerm, setSearchTerm] = useState('');

  const patients = db.read<Patient>('patients');
  const unidades = db.read<Unidade>('unidades');

  const filteredAgendamentos = searchTerm.length >= 3
    ? agendamentos.filter(a => {
        const patient = patients.find(p => p.id === a.pacienteId);
        return a.protocolo.includes(searchTerm) || patient?.name.toLowerCase().includes(searchTerm.toLowerCase());
      })
    : agendamentos;

  const getPatientName = (id: string) => {
    const patient = patients.find(p => p.id === id);
    return patient?.name || 'N/A';
  };

  const getUnidadeName = (id: string) => {
    const unidade = unidades.find(u => u.id === id);
    return unidade?.name || 'N/A';
  };

  const handleGeneratePDF = (agendamento: Agendamento) => {
    const patient = patients.find(p => p.id === agendamento.pacienteId);
    const unidade = unidades.find(u => u.id === agendamento.unidadeId);

    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('Sistema de Agendamentos Médicos', 105, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text('Comprovante de Agendamento', 105, 30, { align: 'center' });
    
    // Linha
    doc.line(20, 35, 190, 35);
    
    // Dados
    doc.setFontSize(12);
    let y = 50;
    
    doc.text(`Protocolo: ${agendamento.protocolo}`, 20, y);
    y += 10;
    doc.text(`Tipo: ${agendamento.tipo === 'consulta' ? 'Consulta' : 'Exame'}`, 20, y);
    y += 10;
    doc.text(`Paciente: ${patient?.name || 'N/A'}`, 20, y);
    y += 10;
    doc.text(`CPF: ${patient?.cpf || 'N/A'}`, 20, y);
    y += 10;
    doc.text(`Unidade: ${unidade?.name || 'N/A'}`, 20, y);
    y += 10;
    
    // Endereço da Unidade
    if (unidade) {
      const endereco = [
        unidade.rua,
        unidade.numero,
        unidade.bairro,
        unidade.cidade,
        unidade.estado
      ].filter(Boolean).join(', ');
      
      if (endereco) {
        doc.setFontSize(10);
        doc.text(`Endereço: ${endereco}`, 20, y);
        y += 7;
        if (unidade.cep) {
          doc.text(`CEP: ${unidade.cep}`, 20, y);
          y += 7;
        }
        doc.setFontSize(12);
        y += 3;
      }
    }
    
    if (agendamento.especialidade) {
      doc.text(`Especialidade: ${agendamento.especialidade}`, 20, y);
      y += 10;
    }
    
    if (agendamento.tipoExame) {
      doc.text(`Tipo de Exame: ${agendamento.tipoExame}`, 20, y);
      y += 10;
    }
    
    doc.text(`Data: ${format(new Date(agendamento.data + 'T00:00:00'), 'dd/MM/yyyy')}`, 20, y);
    y += 10;
    doc.text(`Hora: ${agendamento.hora}`, 20, y);
    y += 10;
    
    if (agendamento.medico) {
      doc.text(`Médico: ${agendamento.medico}`, 20, y);
      y += 10;
    }
    
    doc.text(`Status: ${agendamento.status.toUpperCase()}`, 20, y);
    y += 20;
    
    // Footer
    doc.setFontSize(10);
    doc.text(`Emitido por: ${user?.name}`, 20, 270);
    doc.text(`Data de emissão: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 20, 280);
    
    doc.save(`agendamento-${agendamento.protocolo}.pdf`);
    
    db.addLog(user?.id || '', user?.username || '', 'GERAR_PDF', `PDF gerado para protocolo: ${agendamento.protocolo}`);
    toast.success('PDF gerado com sucesso!');
  };

  const handleDelete = (agendamento: Agendamento) => {
    if (user?.role !== 'admin') {
      toast.error('Apenas administradores podem excluir agendamentos');
      return;
    }

    if (window.confirm(`Deseja excluir o agendamento ${agendamento.protocolo}?`)) {
      db.delete('agendamentos', agendamento.id);
      db.addLog(user?.id || '', user?.username || '', 'EXCLUIR_AGENDAMENTO', `Agendamento excluído: ${agendamento.protocolo}`);
      setAgendamentos(db.read('agendamentos'));
      toast.success('Agendamento excluído!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-cyan-600 rounded-lg flex items-center justify-center">
          <Search className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Consultar Agendamentos</h1>
          <p className="text-gray-600">Visualize e gerencie todos os agendamentos</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por protocolo ou nome do paciente (mínimo 3 caracteres)..."
            className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Protocolo</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Paciente</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tipo</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Unidade</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Data</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hora</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {(searchTerm.length >= 3 ? filteredAgendamentos : agendamentos).map(agendamento => (
                <tr key={agendamento.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-mono font-medium text-gray-900">{agendamento.protocolo}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-900">{getPatientName(agendamento.pacienteId)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${agendamento.tipo === 'consulta' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                      {agendamento.tipo === 'consulta' ? 'Consulta' : 'Exame'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{getUnidadeName(agendamento.unidadeId)}</td>
                  <td className="px-6 py-4 text-gray-600">{format(new Date(agendamento.data + 'T00:00:00'), 'dd/MM/yyyy')}</td>
                  <td className="px-6 py-4 text-gray-600">{agendamento.hora}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      agendamento.status === 'agendado' ? 'bg-yellow-100 text-yellow-700' :
                      agendamento.status === 'confirmado' ? 'bg-green-100 text-green-700' :
                      agendamento.status === 'realizado' ? 'bg-blue-100 text-blue-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {agendamento.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleGeneratePDF(agendamento)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Gerar PDF"
                      >
                        <FileText size={18} />
                      </button>
                      {user?.role === 'admin' && (
                        <button
                          onClick={() => handleDelete(agendamento)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {searchTerm.length > 0 && searchTerm.length < 3 && (
        <p className="text-center text-gray-500 italic">Digite pelo menos 3 caracteres para filtrar</p>
      )}
    </div>
  );
}
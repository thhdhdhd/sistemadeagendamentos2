import { useState } from 'react';
import { BarChart3, FileText, Download } from 'lucide-react';
import { db, Agendamento, Patient, Unidade, Lideranca } from '../services/database';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function Relatorios() {
  const { user } = useAuth();
  const [showFilters, setShowFilters] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    dataInicio: '',
    dataFim: '',
    liderancaId: '',
    unidadeId: '',
    especialidade: '',
  });

  const agendamentos = db.read<Agendamento>('agendamentos');
  const patients = db.read<Patient>('patients');
  const unidades = db.read<Unidade>('unidades');
  const liderancas = db.read<Lideranca>('liderancas');

  const relatorios = [
    { id: 'geral', title: 'Relatório Geral de Agendamentos', description: 'Todos os agendamentos com filtros personalizados', color: 'bg-blue-600' },
    { id: 'lideranca', title: 'Relatório por Liderança', description: 'Agendamentos agrupados por liderança', color: 'bg-purple-600' },
    { id: 'unidade', title: 'Relatório por Unidade', description: 'Agendamentos agrupados por unidade', color: 'bg-green-600' },
    { id: 'especialidade', title: 'Relatório por Especialidade', description: 'Consultas agrupadas por especialidade', color: 'bg-orange-600' },
  ];

  const handleGenerateReport = (reportId: string) => {
    let filteredData = agendamentos;

    // Aplicar filtros
    if (filters.dataInicio) {
      filteredData = filteredData.filter(a => a.data >= filters.dataInicio);
    }
    if (filters.dataFim) {
      filteredData = filteredData.filter(a => a.data <= filters.dataFim);
    }
    if (filters.liderancaId) {
      filteredData = filteredData.filter(a => a.liderancaId === filters.liderancaId);
    }
    if (filters.unidadeId) {
      filteredData = filteredData.filter(a => a.unidadeId === filters.unidadeId);
    }
    if (filters.especialidade) {
      filteredData = filteredData.filter(a => a.especialidade === filters.especialidade);
    }

    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(18);
    doc.text('Sistema de Agendamentos Médicos', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    const reportTitle = relatorios.find(r => r.id === reportId)?.title || 'Relatório';
    doc.text(reportTitle, 105, 25, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text(`Data: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 105, 32, { align: 'center' });
    
    // Resumo
    doc.setFontSize(12);
    doc.text('Resumo:', 14, 45);
    doc.setFontSize(10);
    doc.text(`Total de Agendamentos: ${filteredData.length}`, 14, 52);
    doc.text(`Consultas: ${filteredData.filter(a => a.tipo === 'consulta').length}`, 14, 58);
    doc.text(`Exames: ${filteredData.filter(a => a.tipo === 'exame').length}`, 14, 64);

    // Tabela
    const tableData = filteredData.map(a => {
      const patient = patients.find(p => p.id === a.pacienteId);
      const unidade = unidades.find(u => u.id === a.unidadeId);
      
      return [
        a.protocolo,
        patient?.name || 'N/A',
        a.tipo === 'consulta' ? 'Consulta' : 'Exame',
        unidade?.name || 'N/A',
        format(new Date(a.data + 'T00:00:00'), 'dd/MM/yyyy'),
        a.hora,
        a.status
      ];
    });

    autoTable(doc, {
      startY: 75,
      head: [['Protocolo', 'Paciente', 'Tipo', 'Unidade', 'Data', 'Hora', 'Status']],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37, 99, 235] },
    });

    // Footer
    const finalY = (doc as any).lastAutoTable.finalY || 75;
    doc.setFontSize(8);
    doc.text(`Gerado por: ${user?.name} - Página 1`, 14, 285);
    
    doc.save(`relatorio-${reportId}-${format(new Date(), 'yyyyMMdd-HHmm')}.pdf`);
    
    db.addLog(user?.id || '', user?.username || '', 'GERAR_RELATORIO', `Relatório gerado: ${reportTitle}`);
    toast.success('Relatório gerado com sucesso!');
    setShowFilters(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-teal-600 rounded-lg flex items-center justify-center">
          <BarChart3 className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Gere relatórios completos e detalhados</p>
        </div>
      </div>

      {/* Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {relatorios.map(relatorio => (
          <div key={relatorio.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className={`${relatorio.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                <FileText className="text-white" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">{relatorio.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{relatorio.description}</p>
                <button
                  onClick={() => setShowFilters(relatorio.id)}
                  className={`${relatorio.color} text-white px-4 py-2 rounded-lg hover:opacity-90 transition-all flex items-center gap-2 text-sm`}
                >
                  <Download size={16} />
                  Gerar Relatório
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="border-b px-6 py-4">
              <h2 className="text-xl font-bold">Filtros do Relatório</h2>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Data Início</label>
                  <input
                    type="date"
                    value={filters.dataInicio}
                    onChange={(e) => setFilters({...filters, dataInicio: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Data Fim</label>
                  <input
                    type="date"
                    value={filters.dataFim}
                    onChange={(e) => setFilters({...filters, dataFim: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Liderança</label>
                <select
                  value={filters.liderancaId}
                  onChange={(e) => setFilters({...filters, liderancaId: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Todas</option>
                  {liderancas.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Unidade</label>
                <select
                  value={filters.unidadeId}
                  onChange={(e) => setFilters({...filters, unidadeId: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Todas</option>
                  {unidades.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Especialidade</label>
                <select
                  value={filters.especialidade}
                  onChange={(e) => setFilters({...filters, especialidade: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Todas</option>
                  <option value="Clínico Geral">Clínico Geral</option>
                  <option value="Cardiologia">Cardiologia</option>
                  <option value="Pediatria">Pediatria</option>
                  <option value="Ortopedia">Ortopedia</option>
                  <option value="Ginecologia">Ginecologia</option>
                </select>
              </div>
            </div>

            <div className="border-t px-6 py-4 flex gap-3">
              <button
                onClick={() => setShowFilters(null)}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleGenerateReport(showFilters)}
                className="flex-1 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 flex items-center justify-center gap-2"
              >
                <Download size={16} />
                Gerar PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

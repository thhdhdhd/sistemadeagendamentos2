import { useState, useEffect } from 'react';
import { buscarCep, CepData } from '../services/cep';

interface CepAutocompleteProps {
  value: string;
  onChange: (cep: string) => void;
  onAddressFound?: (data: CepData) => void;
  className?: string;
}

export function CepAutocomplete({ value, onChange, onAddressFound, className = '' }: CepAutocompleteProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const cepLimpo = value.replace(/\D/g, '');
    
    if (cepLimpo.length === 8) {
      handleBuscarCep(cepLimpo);
    } else {
      setError('');
    }
  }, [value]);

  const handleBuscarCep = async (cep: string) => {
    setLoading(true);
    setError('');
    
    const data = await buscarCep(cep);
    setLoading(false);

    if (data) {
      if (onAddressFound) {
        onAddressFound(data);
      }
    } else {
      setError('CEP não encontrado');
    }
  };

  return (
    <div>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          const cepLimpo = e.target.value.replace(/\D/g, '');
          onChange(cepLimpo.slice(0, 8));
          setError('');
        }}
        placeholder="00000-000"
        maxLength={9}
        className={className}
      />
      {loading && (
        <p className="text-sm text-blue-600 mt-1">Buscando CEP...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 mt-1">{error}</p>
      )}
    </div>
  );
}

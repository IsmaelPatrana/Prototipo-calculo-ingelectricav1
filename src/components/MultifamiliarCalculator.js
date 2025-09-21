import React, { useState } from 'react';
import ApartamentoTipoForm from './ApartamentoTipoForm';
import ResultadosReporteMultifamiliar from './ResultadosReporteMultifamiliar';

const nuevoTipoDefault = () => ({ id: Date.now(), nombre: '', cantidad: '', datos: { area: '', cargasComunes: [], artefactos: [{ id: 1, descripcion: '', potencia: '' }] } });
const cargasPredeterminadas = { lavado: { tipo: 'lavado', descripcion: 'Circuito de Lavado y Planchado', potencia: '1500', info: '1 circuito de 15A' }, cocina: { tipo: 'cocina', descripcion: 'Pequeño Artefacto (Cocina)', potencia: '1500', info: '1 circuito de 15A' } };

function MultifamiliarCalculator({ onGoBack }) {
  const [tiposDeApartamento, setTiposDeApartamento] = useState([{ ...nuevoTipoDefault(), id: 1, nombre: 'Tipo 1' }]);
  const [zonasComunes, setZonasComunes] = useState([{ descripcion: '', potencia: '' }]);
  const [resultados, setResultados] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [datosGeneralesEdificio, setDatosGeneralesEdificio] = useState({ voltaje: '208', longitud: '30', fp: '0.9', temperatura: '32' });

  const handleAnadirTipo = () => { const n = nuevoTipoDefault(); n.nombre = `Tipo ${tiposDeApartamento.length + 1}`; setTiposDeApartamento([...tiposDeApartamento, n]); };
  const handleEliminarTipo = (id) => setTiposDeApartamento(tiposDeApartamento.filter(t => t.id !== id));
  const handleTipoDataChange = (id, fieldName, value) => { const n = tiposDeApartamento.map(t => { if (t.id === id) { if (fieldName === 'cantidad' || fieldName === 'nombre') { return { ...t, [fieldName]: value }; } return { ...t, datos: { ...t.datos, [fieldName]: value } }; } return t; }); setTiposDeApartamento(n); };
  const handleZonaComunChange = (index, e) => { const n = [...zonasComunes]; n[index][e.target.name] = e.target.value; setZonasComunes(n); };
  const handleAnadirZonaComun = () => setZonasComunes([...zonasComunes, { descripcion: '', potencia: '' }]);
  const handleDatosGeneralesChange = (e) => setDatosGeneralesEdificio({ ...datosGeneralesEdificio, [e.target.name]: e.target.value });

  const handleCalcularMultifamiliar = async () => {
    setIsLoading(true);
    setResultados(null);
    const datosParaEnviar = { tiposDeApartamento, zonasComunes, datosGenerales: datosGeneralesEdificio };
    try {
      const response = await fetch('http://localhost:3001/api/calculate-multifamiliar', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datosParaEnviar),
      });
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      const data = await response.json();
      setResultados(data.resultados);
    } catch (error) {
      console.error("Error al conectar con el backend:", error);
      alert("No se pudo conectar con el servidor de cálculo multifamiliar.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="calculator-container">
      <button onClick={onGoBack} className="btn-back"><span role="img" aria-label="back">⬅️</span> Volver al Menú</button>
      <h1>Calculadora Multifamiliar 🏢</h1>
      <div className="form-section">
        <h2>1. Tipos de Apartamento</h2>
        {tiposDeApartamento.map((tipo) => (<ApartamentoTipoForm key={tipo.id} datosTipo={tipo} onDataChange={handleTipoDataChange} onDelete={handleEliminarTipo} canDelete={tiposDeApartamento.length > 1} cargasPredeterminadas={cargasPredeterminadas}/>))}
        <button onClick={handleAnadirTipo} className="btn-add-type">+ Añadir otro tipo de Apartamento</button>
      </div>
      <div className="form-section">
        <h2>2. Cargas de Zonas Comunes</h2>
        <p className="description-text">Añade aquí las cargas que no pertenecen a ningún apartamento, como bombas, ascensores, etc.</p>
        {zonasComunes.map((zona, index) => (<div key={index} className="artefacto-row"><input type="text" name="descripcion" value={zona.descripcion} onChange={(e) => handleZonaComunChange(index, e)} placeholder="Descripción (Ej: Bomba de agua)"/><input type="number" name="potencia" value={zona.potencia} onChange={(e) => handleZonaComunChange(index, e)} placeholder="Potencia (VA)"/></div>))}
        <button type="button" onClick={handleAnadirZonaComun} className="btn-add">+ Añadir Carga Común</button>
      </div>
      <div className="form-section">
        <h2>3. Datos Generales del Edificio</h2>
        <div className="input-group"><label htmlFor="voltaje-edificio">Voltaje Principal (V):</label><select name="voltaje" id="voltaje-edificio" value={datosGeneralesEdificio.voltaje} onChange={handleDatosGeneralesChange}><option value="208">208/120 V (Trifásico)</option></select></div>
        <div className="input-group"><label htmlFor="longitud-edificio">Distancia Acometida (m):</label><input type="number" id="longitud-edificio" name="longitud" value={datosGeneralesEdificio.longitud} onChange={handleDatosGeneralesChange}/></div>
        <div className="input-group"><label htmlFor="fp-edificio">Factor de Potencia (FP):</label><input type="number" step="0.01" id="fp-edificio" name="fp" value={datosGeneralesEdificio.fp} onChange={handleDatosGeneralesChange}/></div>
        <div className="input-group"><label htmlFor="temp-edificio">Temp. Ambiente (°C):</label><input type="number" id="temp-edificio" name="temperatura" value={datosGeneralesEdificio.temperatura} onChange={handleDatosGeneralesChange}/></div>
      </div>
      <div className="form-section">
        <button type="button" onClick={handleCalcularMultifamiliar} disabled={isLoading} className="btn-calculate">{isLoading ? 'Calculando...' : 'Generar Memoria del Edificio'}</button>
      </div>
      <ResultadosReporteMultifamiliar resultados={resultados} />
    </div>
  );
}
export default MultifamiliarCalculator;
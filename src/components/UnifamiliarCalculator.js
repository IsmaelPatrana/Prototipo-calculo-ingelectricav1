import React, { useState } from 'react';
import ResultadosReporte from './ResultadosReporte';

const cargasPredeterminadas = {
  lavado: { tipo: 'lavado', descripcion: 'Circuito de Lavado y Planchado', potencia: '1500', info: '1 circuito de 15A' },
  cocina: { tipo: 'cocina', descripcion: 'Pequeño Artefacto (Cocina)', potencia: '1500', info: '1 circuito de 15A' }
};

function UnifamiliarCalculator() {
  const [datosGenerales, setDatosGenerales] = useState({ area: '', voltaje: '240', temperatura: '32', longitud: '15', fp: '0.9' });
  const [cargasComunes, setCargasComunes] = useState([]);
  const [artefactos, setArtefactos] = useState([{ descripcion: '', potencia: '' }]);
  const [resultados, setResultados] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleDatosGeneralesChange = (e) => setDatosGenerales({ ...datosGenerales, [e.target.name]: e.target.value });
  const handleAnadirCargaComun = (tipo) => { const n = { ...cargasPredeterminadas[tipo], id: `${tipo}-${Date.now()}` }; setCargasComunes([...cargasComunes, n]) };
  const handleCargaComunChange = (id, e) => setCargasComunes(cargasComunes.map(c => c.id === id ? { ...c, [e.target.name]: e.target.value } : c));
  const handleEliminarCargaComun = (id) => setCargasComunes(cargasComunes.filter(c => c.id !== id));
  const handleArtefactoChange = (index, e) => { const n = [...artefactos]; n[index][e.target.name] = e.target.value; setArtefactos(n) };
  const handleAnadirArtefacto = () => setArtefactos([...artefactos, { descripcion: '', potencia: '' }]);

  const handleCalcular = async () => {
    setIsLoading(true);
    setResultados(null);
    const datosParaEnviar = { datosGenerales, cargasComunes, artefactos };
    try {
      const response = await fetch('http://localhost:3001/api/calculate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datosParaEnviar),
      });
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      const data = await response.json();
      setResultados(data.resultados);
    } catch (error) {
      console.error("Error al conectar con el backend:", error);
      alert("No se pudo conectar con el servidor de cálculo. Asegúrate de que esté iniciado.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="calculator-container">
      <h1>Calculadora para Vivienda Unifamiliar 🏡</h1>
      <div className="form-section">
        <h2>1. Datos Generales</h2>
        <div className="input-group"><label htmlFor="area">Área (m²):</label><input type="number" id="area" name="area" value={datosGenerales.area} onChange={handleDatosGeneralesChange} placeholder="Ej: 100"/></div>
        <div className="input-group"><label htmlFor="longitud">Distancia Acometida (m):</label><input type="number" id="longitud" name="longitud" value={datosGenerales.longitud} onChange={handleDatosGeneralesChange} placeholder="Ej: 15"/></div>
        <div className="input-group"><label htmlFor="voltaje">Voltaje (V):</label><select name="voltaje" id="voltaje" value={datosGenerales.voltaje} onChange={handleDatosGeneralesChange}><option value="240">120/240 V</option><option value="208">208/120 V</option></select></div>
        <div className="input-group"><label htmlFor="fp">Factor de Potencia (FP):</label><input type="number" step="0.01" id="fp" name="fp" value={datosGenerales.fp} onChange={handleDatosGeneralesChange} placeholder="Ej: 0.9"/></div>
        <div className="input-group"><label htmlFor="temperatura">Temp. Ambiente (°C):</label><input type="number" id="temperatura" name="temperatura" value={datosGenerales.temperatura} onChange={handleDatosGeneralesChange} placeholder="Ej: 32"/></div>
      </div>
      <div className="form-section">
        <h2>2. Cargas Comunes</h2>
        <div className="preset-buttons"><button onClick={() => handleAnadirCargaComun('lavado')} className="btn-preset">+ Añadir Circuito de Lavado</button><button onClick={() => handleAnadirCargaComun('cocina')} className="btn-preset">+ Añadir Circuito de pequeños artefacto</button></div>
        {cargasComunes.map((carga) => (<div key={carga.id} className="common-charge-row"><div className="charge-info"><strong>{carga.descripcion}</strong><small>{carga.info}</small></div><input type="number" name="potencia" value={carga.potencia} onChange={(e) => handleCargaComunChange(carga.id, e)} placeholder="Potencia (VA)"/><button onClick={() => handleEliminarCargaComun(carga.id)} className="btn-delete">&times;</button></div>))}
      </div>
      <div className="form-section">
        <h2>3. Artefactos Especiales</h2>
        {artefactos.map((artefacto, index) => (<div key={index} className="artefacto-row"><input type="text" name="descripcion" value={artefacto.descripcion} onChange={(e) => handleArtefactoChange(index, e)} placeholder="Descripción (Ej: Aire Acondicionado)"/><input type="number" name="potencia" value={artefacto.potencia} onChange={(e) => handleArtefactoChange(index, e)} placeholder="Potencia (VA)"/></div>))}
        <button type="button" onClick={handleAnadirArtefacto} className="btn-add">+ Añadir Equipo</button>
      </div>
      <div className="form-section">
        <button type="button" onClick={handleCalcular} disabled={isLoading} className="btn-calculate">{isLoading ? 'Calculando...' : 'Generar Memoria de Cálculo'}</button>
      </div>
      <ResultadosReporte resultados={resultados} />
    </div>
  );
}
export default UnifamiliarCalculator;
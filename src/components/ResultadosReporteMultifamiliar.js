import React, { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import ResultadosReporte from './ResultadosReporte';

function ResultadosReporteMultifamiliar({ resultados }) {
  const reportRef = useRef();
  if (!resultados) return null;
  const handleDownloadPdf = () => { /* ... */ };
  const { edificio, reportesPorTipo } = resultados;

  return (
    <div ref={reportRef}>
      <div className="results-section">
        <div className="report-header">{/* ... */}</div>
        <div className="report-grid">
          {/* ... Otras tarjetas del edificio ... */}
          <div className="report-card"><h3>Desglose de Carga del Edificio</h3><ul><li>Carga General de Apts. (sin FD): <strong>{edificio.desgloseCarga.cargaGeneralBrutaAptos} VA</strong></li><li className="sub-item">Carga General con Factor de Demanda: <em>{edificio.desgloseCarga.cargaGeneralConFD} VA</em></li><hr className="divider"/><li>Carga Especiales de Apts.: <strong>{edificio.desgloseCarga.cargaEspecialesAptos} VA</strong></li><li>Carga de Zonas Comunes: <strong>{edificio.desgloseCarga.cargaZonasComunes} VA</strong></li><li className="sub-item">Total Cargas Especiales y Comunes: <em>{edificio.desgloseCarga.cargaFinalEspecialesYComunes} VA</em></li></ul></div>
          <div className="report-card summary-card"><h3>Acometida Principal (Trifásica)</h3><div className="summary-item"><span>Carga Total</span><p>{edificio.resumenAcometida.cargaTotalVA} VA</p></div><div className="summary-item"><span>Corriente Máxima</span><p>{edificio.resumenAcometida.corrienteFase} A</p></div><div className="summary-item conductor"><span>Conductores de Fase</span><p>{edificio.resumenAcometida.conductorFaseRecomendado}</p></div><div className="summary-item conductor"><span>Conductor de Neutro</span><p>{edificio.resumenAcometida.conductorNeutroRecomendado}</p></div><div className="summary-item conductor"><span>Tubería (Ducto)</span><p>{edificio.resumenAcometida.tuberiaRecomendada}</p></div></div>
          <div className="report-card"><h3>Verificación Conductor Principal</h3><ul><li>Temperatura Ambiente: <strong>{edificio.verificacionConductor.temperatura} °C</strong></li><li>Factor de Corrección Aplicado: <strong>{edificio.verificacionConductor.factorTemp}</strong></li><li>Ampacidad Nominal por Conductor: <strong>{edificio.verificacionConductor.ampacidadOriginal} A</strong></li>{edificio.verificacionConductor.numeroDeConductores > 1 && (<li>Ampacidad Total ({edificio.verificacionConductor.numeroDeConductores} conductores): <strong>{edificio.verificacionConductor.ampacidadCorregida} A</strong></li>)}{edificio.verificacionConductor.numeroDeConductores === 1 && (<li>Ampacidad Corregida por Temp.: <strong>{edificio.verificacionConductor.ampacidadCorregida} A</strong></li>)}</ul>{edificio.verificacionConductor.pasa ? (<div className="verification-badge success">CUMPLE</div>) : (<div className="verification-badge failure">NO CUMPLE</div>)}</div>
          
          {/* CORREGIDO: Tarjeta de Regulación de Voltaje Principal */}
          <div className="report-card">
            <h3>Regulación de Voltaje Principal</h3>
            {edificio.regulacionVoltaje.error ? (
              <div className="error-message">{edificio.regulacionVoltaje.error}</div>
            ) : (
              <>
                <ul>
                  <li>Caída de Tensión (ΔV): <strong>{edificio.regulacionVoltaje.caidaVoltaje} V</strong></li>
                  <li>Porcentaje de Regulación: <strong>{edificio.regulacionVoltaje.porcentaje} %</strong></li>
                </ul>
                {edificio.regulacionVoltaje.cumple ? (<div className="verification-badge success">CUMPLE (Menor o igual al {edificio.regulacionVoltaje.limite}%)</div>) : (<div className="verification-badge failure">NO CUMPLE (Mayor al {edificio.regulacionVoltaje.limite}%)</div>)}
              </>
            )}
          </div>
        </div>
        <div className="apartment-reports-section">
          <h2 className="report-main-title">Análisis por Tipo de Apartamento</h2>
          {reportesPorTipo.map(tipo => (
            <div key={tipo.nombre} className="apartment-type-report">
              <h3>{tipo.nombre} ({tipo.cantidad} Unidades)</h3>
              <ResultadosReporte resultados={{...tipo.reporte, hideDownloadButton: true}} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export default ResultadosReporteMultifamiliar;
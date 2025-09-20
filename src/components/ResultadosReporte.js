import React from 'react';

function ResultadosReporte({ resultados }) {
  if (!resultados) return null;

  const { conteoCircuitos, regulacion, desglose, verificacion, tuberiaRecomendada } = resultados;

  return (
    <div className="results-section">
      <h2>Memoria de Cálculo Generada</h2>
      <div className="report-grid">
        <div className="report-card">
            <h3>Desglose de Carga</h3>
            <ul>
                <li>Carga de Alumbrado y Tomas (ATUG): <strong>{desglose.cargaATUG} VA</strong></li>
                <li>Cargas Comunes (Lavado, Cocina): <strong>{desglose.cargaLPPA} VA</strong></li>
                <li className="sub-item">Total Cargas Generales: <em>{desglose.cargaGeneralBruta} VA</em></li>
                <li className="sub-item">Factor Demanda ({desglose.baseFD} VA al 100%): <em>{desglose.baseFD} VA</em></li>
                <li className="sub-item">Factor Demanda ({desglose.restanteFD} VA al 35%): <em>{(desglose.restanteFD * 0.35).toFixed(2)} VA</em></li>
                <li>Carga General con F.D.: <strong>{desglose.cargaConFD} VA</strong></li>
                <li>Carga de Artefactos Especiales: <strong>{desglose.cargaEspecialesTotal} VA</strong></li>
            </ul>
        </div>
        <div className="report-card summary-card">
          <h3>Resumen de Acometida</h3>
          <div className="summary-item"><span>Carga Total</span><p>{resultados.cargaTotalVA} VA</p></div>
          <div className="summary-item"><span>Corriente Máxima</span><p>{resultados.corrienteFase} A</p></div>
          <div className="summary-item conductor"><span>Conductor de Fase</span><p>{resultados.conductorFaseRecomendado}</p></div>
          <div className="summary-item conductor"><span>Conductor de Neutro</span><p>{resultados.conductorNeutroRecomendado}</p></div>
          <div className="summary-item conductor"><span>Tubería (Ducto)</span><p>{tuberiaRecomendada}</p></div>
        </div>
        <div className="report-card">
          <h3>Verificación de Conductor</h3>
          <ul>
            <li>Temperatura Ambiente: <strong>{verificacion.temperatura} °C</strong></li>
            <li>Factor de Corrección Aplicado: <strong>{verificacion.factorTemp}</strong></li>
            <li>Ampacidad Nominal del Conductor: <strong>{verificacion.ampacidadOriginal} A</strong></li>
            <li>Ampacidad Corregida por Temp.: <strong>{verificacion.ampacidadCorregida} A</strong></li>
          </ul>
          {verificacion.pasa ? (<div className="verification-badge success">CUMPLE</div>) 
          : (<div className="verification-badge failure">NO CUMPLE</div>)}
        </div>
        <div className="report-card">
            <h3>Distribución de Circuitos</h3>
            <ul>
                <li>Circuitos de Alumbrado y Tomas: <strong>{conteoCircuitos.generales}</strong></li>
                <li>Circuitos de Cargas Comunes: <strong>{conteoCircuitos.comunes}</strong></li>
                <li>Circuitos para Artefactos Especiales: <strong>{conteoCircuitos.especiales}</strong></li>
            </ul>
            <div className="summary-item"><span>Total Circuitos Mínimos</span><p>{conteoCircuitos.total}</p></div>
        </div>
        <div className="report-card">
            <h3>Regulación de Voltaje</h3>
            <ul>
                <li>Caída de Tensión (ΔV): <strong>{regulacion.caidaVoltaje} V</strong></li>
                <li>Porcentaje de Regulación: <strong>{regulacion.porcentaje} %</strong></li>
            </ul>
            {regulacion.cumple ? (<div className="verification-badge success">CUMPLE (Menor o igual al {regulacion.limite}%)</div>) 
            : (<div className="verification-badge failure">NO CUMPLE (Mayor al {regulacion.limite}%)</div>)}
        </div>
      </div>
    </div>
  );
}
export default ResultadosReporte;
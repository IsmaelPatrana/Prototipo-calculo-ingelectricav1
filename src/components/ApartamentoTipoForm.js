// src/components/ApartamentoTipoForm.js

import React from 'react';

function ApartamentoTipoForm({ datosTipo, onDataChange, onDelete, canDelete, cargasPredeterminadas }) {
  
  // --- Lógica interna para manejar los cambios en las listas de este formulario ---
  const handleAnadirCargaComun = (tipo) => {
    const nuevaCarga = { ...cargasPredeterminadas[tipo], id: `${tipo}-${Date.now()}` };
    const nuevasCargas = [...datosTipo.datos.cargasComunes, nuevaCarga];
    onDataChange(datosTipo.id, 'cargasComunes', nuevasCargas);
  };
  const handleEliminarCargaComun = (id) => {
    const nuevasCargas = datosTipo.datos.cargasComunes.filter(c => c.id !== id);
    onDataChange(datosTipo.id, 'cargasComunes', nuevasCargas);
  };
  const handleAnadirArtefacto = () => {
    const nuevosArtefactos = [...datosTipo.datos.artefactos, { id: Date.now(), descripcion: '', potencia: '' }];
    onDataChange(datosTipo.id, 'artefactos', nuevosArtefactos);
  };

  // --- Funciones para actualizar los inputs de las listas ---
  const handleCargaComunInputChange = (id, e) => {
    const nuevasCargas = datosTipo.datos.cargasComunes.map(c => c.id === id ? { ...c, [e.target.name]: e.target.value } : c);
    onDataChange(datosTipo.id, 'cargasComunes', nuevasCargas);
  };
  const handleArtefactoInputChange = (id, e) => {
    const nuevosArtefactos = datosTipo.datos.artefactos.map(a => a.id === id ? { ...a, [e.target.name]: e.target.value } : a);
    onDataChange(datosTipo.id, 'artefactos', nuevosArtefactos);
  };

  return (
    <div className="apartment-type-card">
      <div className="card-header">
        <input 
          type="text" 
          className="apartment-type-title"
          name="nombre" 
          value={datosTipo.nombre} 
          onChange={(e) => onDataChange(datosTipo.id, 'nombre', e.target.value)}
        />
        {canDelete && (<button onClick={() => onDelete(datosTipo.id)} className="btn-delete-type">&times;</button>)}
      </div>
      <div className="card-body">
        <div className="input-group">
          <label htmlFor={`cantidad-${datosTipo.id}`}>Cantidad de estos apartamentos:</label>
          <input type="number" id={`cantidad-${datosTipo.id}`} name="cantidad" value={datosTipo.cantidad} onChange={(e) => onDataChange(datosTipo.id, 'cantidad', e.target.value)} placeholder="Ej: 15"/>
        </div>
        <div className="input-group">
          <label htmlFor={`area-${datosTipo.id}`}>Área por apartamento (m²):</label>
          <input type="number" id={`area-${datosTipo.id}`} name="area" value={datosTipo.datos.area} onChange={(e) => onDataChange(datosTipo.id, 'area', e.target.value)} placeholder="Ej: 80"/>
        </div>
        <h4 className="sub-header">Cargas Comunes por Apartamento</h4>
        <div className="preset-buttons">
          <button onClick={() => handleAnadirCargaComun('lavado')} className="btn-preset-small">+ Lavado</button>
          <button onClick={() => handleAnadirCargaComun('cocina')} className="btn-preset-small">+ Cocina</button>
        </div>
        {datosTipo.datos.cargasComunes.map((carga) => (<div key={carga.id} className="common-charge-row"><div className="charge-info"><strong>{carga.descripcion}</strong><small>{carga.info}</small></div><input type="number" name="potencia" value={carga.potencia} onChange={(e) => handleCargaComunInputChange(carga.id, e)} placeholder="VA"/><button onClick={() => handleEliminarCargaComun(carga.id)} className="btn-delete">&times;</button></div>))}
        <h4 className="sub-header">Artefactos Especiales por Apartamento</h4>
        {datosTipo.datos.artefactos.map((artefacto) => (<div key={artefacto.id} className="artefacto-row"><input type="text" name="descripcion" value={artefacto.descripcion} onChange={(e) => handleArtefactoInputChange(artefacto.id, e)} placeholder="Descripción"/><input type="number" name="potencia" value={artefacto.potencia} onChange={(e) => handleArtefactoInputChange(artefacto.id, e)} placeholder="Potencia (VA)"/></div>))}
        <button type="button" onClick={handleAnadirArtefacto} className="btn-add">+ Añadir Equipo</button>
      </div>
    </div>
  );
}
export default ApartamentoTipoForm;
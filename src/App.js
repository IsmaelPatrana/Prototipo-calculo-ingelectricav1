import React, { useState } from 'react';
import UnifamiliarCalculator from './components/UnifamiliarCalculator';
import MultifamiliarCalculator from './components/MultifamiliarCalculator';
import './App.css'; 
import imagenUnifamiliar from './assets/unifamiliar.jpg';
import imagenMultifamiliar from './assets/multifamiliar.jpg';

function App() {
  const [vistaActual, setVistaActual] = useState('menu');

  const renderizarVista = () => {
    switch (vistaActual) {
      case 'unifamiliar':
        return <UnifamiliarCalculator onGoBack={() => setVistaActual('menu')} />;
      case 'multifamiliar':
        return <MultifamiliarCalculator onGoBack={() => setVistaActual('menu')} />;
      case 'menu':
      default:
        return (
          <div className="menu-container">
            <h1>Selecciona el tipo de calculo</h1>
            <p>Elige una opción para comenzar a generar tu memoria de cálculo eléctrico.</p>
            <div className="menu-cards">
              <div className="menu-card" onClick={() => setVistaActual('unifamiliar')}>
                <img src={imagenUnifamiliar} alt="Vivienda Unifamiliar" />
                <div className="card-content">
                  <h3>Vivienda Unifamiliar</h3>
                  <p>Calcula la carga, conductores y protecciones para una casa o vivienda individual.</p>
                </div>
              </div>
              <div className="menu-card" onClick={() => setVistaActual('multifamiliar')}>
                <img src={imagenMultifamiliar} alt="Edificio Multifamiliar" />
                <div className="card-content">
                  <h3>Edificio Multifamiliar</h3>
                  <p>Calcula la acometida principal y servicios para un edificio de apartamentos.</p>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="App">
      {renderizarVista()}
    </div>
  );
}
export default App;
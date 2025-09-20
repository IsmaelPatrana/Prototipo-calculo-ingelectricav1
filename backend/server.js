const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const TABLA_AMPACIDAD_75C = [ { calibre: '14', ampacidad: 20 }, { calibre: '12', ampacidad: 25 }, { calibre: '10', ampacidad: 35 }, { calibre: '8', ampacidad: 50 }, { calibre: '6', ampacidad: 65 }, { calibre: '4', ampacidad: 85 }, { calibre: '2', ampacidad: 115 }, { calibre: '1/0', ampacidad: 150 }, { calibre: '2/0', ampacidad: 175 }, { calibre: '3/0', ampacidad: 200 }, { calibre: '4/0', ampacidad: 230 }, ];
const TABLA_CORRECCION_TEMP_75C = { '21-25': 1.05, '26-30': 1.00, '31-35': 0.94, '36-40': 0.88 };
const TABLA_R_X_PVC = { '12': { R: 6.56, X: 0.177 }, '10': { R: 3.94, X: 0.164 }, '8': { R: 2.56, X: 0.171 }, '6': { R: 1.61, X: 0.167 }, '4': { R: 1.02, X: 0.157 }, '2': { R: 0.623, X: 0.148 }, '1/0': { R: 0.394, X: 0.144 }, '2/0': { R: 0.328, X: 0.141 }, };
const TABLA_CONDUIT_PVC = { '10': { '1/2"': 5, '3/4"': 8, '1"': 14 }, '8':  { '1/2"': 3, '3/4"': 5, '1"': 9 }, '6':  { '3/4"': 3, '1"': 6, '1 1/4"': 10 }, '4':  { '1"': 3, '1 1/4"': 6, '1 1/2"': 8 }, '2':  { '1 1/4"': 3, '1 1/2"': 5, '2"': 8 }, '1/0':{ '1 1/2"': 3, '2"': 5, '2 1/2"': 7 }, '2/0':{ '1 1/2"': 3, '2"': 4, '2 1/2"': 6 }, };
const ORDEN_TUBERIAS = ['1/2"', '3/4"', '1"', '1 1/4"', '1 1/2"', '2"', '2 1/2"'];

const encontrarCalibre = (corriente) => TABLA_AMPACIDAD_75C.find(c => c.ampacidad >= corriente) || TABLA_AMPACIDAD_75C[TABLA_AMPACIDAD_75C.length - 1];
const getFactorCorreccion = (temp) => { if(temp<=25)return 1.05; if(temp<=30)return 1; if(temp<=35)return 0.94; if(temp<=40)return 0.88; return 0.88; };
function encontrarTuberia(calibre, numConductores = 3) { const t = TABLA_CONDUIT_PVC[calibre]; if (!t) return 'No aplica'; for (const s of ORDEN_TUBERIAS) { if (t[s] && t[s] >= numConductores) return `${s}`; } return 'Mayor a 2 1/2"'; }
function calcularNumeroCircuitos(cargaATUG,cargasComunes,artefactos){const cG=Math.ceil(cargaATUG/1800);const cC=cargasComunes.length;const cE=artefactos.filter(a=>a.potencia).length;return{generales:cG,comunes:cC,especiales:cE,total:cG+cC+cE};}
function calcularRegulacion(corriente,voltaje,longitud,fp,calibre){const d=TABLA_R_X_PVC[calibre];if(!d)return{error:"Datos no encontrados."};const R=d.R,X=d.X;const t=Math.acos(parseFloat(fp));const Z=(R*Math.cos(t))+(X*Math.sin(t));const cV=(Z/1000)*2*parseFloat(longitud)*parseFloat(corriente);const pR=(cV/parseFloat(voltaje))*100;return{caidaVoltaje:cV.toFixed(2),porcentaje:pR.toFixed(2),limite:3,cumple:pR<=3};}

function realizarCalculoUnifamiliar(datos) {
    const { area, voltaje, temperatura, longitud, fp } = datos.datosGenerales;
    const cargaATUG=parseFloat(area||0)*32;const cargaLPPA=datos.cargasComunes.reduce((t,c)=>t+parseFloat(c.potencia||0),0);const cargaEspecialesTotal=datos.artefactos.reduce((t,a)=>t+parseFloat(a.potencia||0),0);const cargaGeneralBruta=cargaATUG+cargaLPPA;const baseFD=Math.min(cargaGeneralBruta,3000);const restanteFD=Math.max(0,cargaGeneralBruta-3000);const cargaConFD=baseFD+(restanteFD*0.35);const cargaTotalFaseVA=cargaConFD+cargaEspecialesTotal;const corrienteFase=cargaTotalFaseVA/parseFloat(voltaje);const conductorFaseInicial=encontrarCalibre(corrienteFase);const cargaTotalNeutroVA=cargaConFD+(cargaEspecialesTotal*0.70);const corrienteNeutro=cargaTotalNeutroVA/parseFloat(voltaje);const conductorNeutro=encontrarCalibre(corrienteNeutro);
    const calibreMayor = TABLA_AMPACIDAD_75C.indexOf(conductorFaseInicial) > TABLA_AMPACIDAD_75C.indexOf(conductorNeutro) ? conductorFaseInicial.calibre : conductorNeutro.calibre;
    const tuberiaRecomendada = encontrarTuberia(calibreMayor, 3);
    const conteoCircuitos=calcularNumeroCircuitos(cargaATUG,datos.cargasComunes,datos.artefactos);const regulacion=calcularRegulacion(corrienteFase,voltaje,longitud,fp,conductorFaseInicial.calibre);const factorTemp=getFactorCorreccion(parseFloat(temperatura));const ampacidadCorregidaFase=conductorFaseInicial.ampacidad*factorTemp;
    return {
        cargaTotalVA:cargaTotalFaseVA.toFixed(2),corrienteFase:corrienteFase.toFixed(2),conductorFaseRecomendado:`Nº ${conductorFaseInicial.calibre} AWG`,conductorNeutroRecomendado:`Nº ${conductorNeutro.calibre} AWG`,
        desglose:{cargaATUG:cargaATUG.toFixed(2),cargaLPPA:cargaLPPA.toFixed(2),cargaGeneralBruta:cargaGeneralBruta.toFixed(2),baseFD:baseFD.toFixed(2),restanteFD:restanteFD.toFixed(2),cargaConFD:cargaConFD.toFixed(2),cargaEspecialesTotal:cargaEspecialesTotal.toFixed(2)},
        verificacion:{temperatura,factorTemp,ampacidadOriginal:conductorFaseInicial.ampacidad,ampacidadCorregida:ampacidadCorregidaFase.toFixed(2),pasa:ampacidadCorregidaFase>=corrienteFase},
        conteoCircuitos,regulacion,tuberiaRecomendada: `${tuberiaRecomendada} PVC`,
    };
}

app.post('/api/calculate',(req,res)=>{
    try {
        console.log('Datos recibidos:', req.body);
        const resultados = realizarCalculoUnifamiliar(req.body);
        console.log('Resultados enviados:', resultados);
        res.json({success:true,resultados:resultados});
    } catch(e) {
        console.error("Error en el cálculo:", e);
        res.status(500).json({success:false,message:"Ocurrió un error en el servidor."});
    }
});
app.listen(PORT,()=>console.log(`Servidor backend escuchando en http://localhost:${PORT}`));
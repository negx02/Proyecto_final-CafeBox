import type { ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';

import { Disposicion } from './componentes/Disposicion';
import { PantallaNoEncontrada } from './PantallaNoEncontrada';
import { PantallaCambios } from './modulos/cambios/PantallaCambios';
import { PantallaCobertura } from './modulos/cobertura/PantallaCobertura';
import { PantallaCobros } from './modulos/cobros/PantallaCobros';
import { PantallaEntrega } from './modulos/entregas/PantallaEntrega';
import { PantallaEntregas } from './modulos/entregas/PantallaEntregas';
import { PantallaOperacion } from './modulos/operacion/PantallaOperacion';
import { PantallaPlan } from './modulos/planes/PantallaPlan';
import { PantallaPlanes } from './modulos/planes/PantallaPlanes';
import { PantallaProducto } from './modulos/productos/PantallaProducto';
import { PantallaProductos } from './modulos/productos/PantallaProductos';
import { PantallaSuscripcion } from './modulos/suscripciones/PantallaSuscripcion';
import { PantallaSuscripciones } from './modulos/suscripciones/PantallaSuscripciones';
import { PantallaTablero } from './modulos/tablero/PantallaTablero';
import { PantallaIngreso } from './sesion/PantallaIngreso';
import { RutaProtegida } from './sesion/RutaProtegida';

function Protegida({ children }: { children: ReactNode }) {
  return (
    <RutaProtegida>
      <Disposicion>{children}</Disposicion>
    </RutaProtegida>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/ingresar" element={<PantallaIngreso />} />

      <Route
        path="/"
        element={
          <Protegida>
            <PantallaTablero />
          </Protegida>
        }
      />
      <Route
        path="/suscripciones"
        element={
          <Protegida>
            <PantallaSuscripciones />
          </Protegida>
        }
      />
      <Route
        path="/suscripciones/:id"
        element={
          <Protegida>
            <PantallaSuscripcion />
          </Protegida>
        }
      />
      <Route
        path="/planes"
        element={
          <Protegida>
            <PantallaPlanes />
          </Protegida>
        }
      />
      <Route
        path="/planes/:id"
        element={
          <Protegida>
            <PantallaPlan />
          </Protegida>
        }
      />
      <Route
        path="/productos"
        element={
          <Protegida>
            <PantallaProductos />
          </Protegida>
        }
      />
      <Route
        path="/productos/:id"
        element={
          <Protegida>
            <PantallaProducto />
          </Protegida>
        }
      />
      <Route
        path="/cobertura"
        element={
          <Protegida>
            <PantallaCobertura />
          </Protegida>
        }
      />
      <Route
        path="/operacion"
        element={
          <Protegida>
            <PantallaOperacion />
          </Protegida>
        }
      />
      <Route
        path="/entregas"
        element={
          <Protegida>
            <PantallaEntregas />
          </Protegida>
        }
      />
      <Route
        path="/entregas/:id"
        element={
          <Protegida>
            <PantallaEntrega />
          </Protegida>
        }
      />
      <Route
        path="/cobros"
        element={
          <Protegida>
            <PantallaCobros />
          </Protegida>
        }
      />
      <Route
        path="/cambios-de-plan"
        element={
          <Protegida>
            <PantallaCambios />
          </Protegida>
        }
      />

      <Route
        path="*"
        element={
          <Protegida>
            <PantallaNoEncontrada />
          </Protegida>
        }
      />
    </Routes>
  );
}

import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { jsPDF } from "jspdf";

function App() {
  const [dni, setDni] = useState('');
  const [ciudadano, setCiudadano] = useState(null);
  const [error, setError] = useState(null);
  const [constancia, setConstancia] = useState(null);

  const deudores = [
    { dni: '18009357', nombre: 'Fernando Rodriguez', deuda: 2500, razonDeuda: 'Impuestos atrasados', fechaInicioDeuda: '2023-03-15' },
    { dni: '87654321', nombre: 'María López', deuda: 0, razonDeuda: '', fechaInicioDeuda: '' },
    { dni: '11112222', nombre: 'Carlos Sánchez', deuda: 700, razonDeuda: 'Multas de tránsito', fechaInicioDeuda: '2022-11-10' },
    { dni: '22223333', nombre: 'Ana Martínez', deuda: 0, razonDeuda: '', fechaInicioDeuda: '' },
    { dni: '75439930', nombre: 'Leonardo Pablo', deuda: 1200, razonDeuda: 'Deuda Alimentaria', fechaInicioDeuda: '2023-01-05' },
    { dni: '44445555', nombre: 'Sofía Ramírez', deuda: 0, razonDeuda: '', fechaInicioDeuda: '' },
    { dni: '55556666', nombre: 'Miguel Torres', deuda: 450, razonDeuda: 'Servicio público', fechaInicioDeuda: '2023-04-01' },
    { dni: '66667777', nombre: 'Laura Flores', deuda: 0, razonDeuda: '', fechaInicioDeuda: '' },
    { dni: '77778888', nombre: 'José Díaz', deuda: 900, razonDeuda: 'Crédito bancario', fechaInicioDeuda: '2022-09-20' },
    { dni: '88889999', nombre: 'Elena Vargas', deuda: 0, razonDeuda: '', fechaInicioDeuda: '' },
  ];

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return '';
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const validarDni = (dni) => /^\d{8}$/.test(dni);

  const manejarConsulta = () => {
    setError(null);
    setCiudadano(null);
    setConstancia(null);

    if (!validarDni(dni)) {
      setError('El formato del DNI no es válido. Debe tener 8 dígitos numéricos.');
      return;
    }

    const persona = deudores.find(p => p.dni === dni.trim());

    if (!persona) {
      setError('El ciudadano no figura en el registro de deudores.');
    } else {
      setCiudadano(persona);
    }
  };

  const generarConstancia = () => {
    if (!ciudadano) return;

    const texto = `
CONSTANCIA DE CONSULTA DE DEUDA

Nombre: ${ciudadano.nombre}
DNI: ${ciudadano.dni}
Estado: ${ciudadano.deuda > 0 ? 'Con deuda' : 'Sin deuda'}
${ciudadano.deuda > 0 ? `Monto: S/.${ciudadano.deuda}
Razón: ${ciudadano.razonDeuda}
Fecha de inicio: ${formatearFecha(ciudadano.fechaInicioDeuda)}` : ''}
Fecha de consulta: ${formatearFecha(new Date())}
    `;

    setConstancia(texto);
  };

  const descargarPDF = () => {
    if (!constancia) return;
    const doc = new jsPDF();
    const marginLeft = 15;
    const verticalOffset = 20;
    const splitText = doc.splitTextToSize(constancia, 180);

    doc.setFontSize(16);
    doc.text("Constancia de Consulta de Deuda", marginLeft, 15);

    doc.setFontSize(12);
    doc.text(splitText, marginLeft, verticalOffset);

    doc.save(`constancia_${ciudadano.dni}.pdf`);
  };

  const limpiarFormulario = () => {
    setDni('');
    setCiudadano(null);
    setError(null);
    setConstancia(null);
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="text-center mb-5">
        <h1 className="text-primary fw-bold">
          <i className="bi bi-file-earmark-text"></i> Consulta de Deudas
        </h1>
        <p className="text-muted fst-italic">Consulta si tienes alguna deuda registrada</p>
      </div>

      <div className="row justify-content-center">
        <div className="col-md-6">

          <div className="input-group mb-3 shadow-sm">
            <input
              type="text"
              className={`form-control ${error ? 'is-invalid' : ''}`}
              placeholder="Ingrese DNI (8 dígitos)"
              value={dni}
              maxLength={8}
              onChange={(e) => setDni(e.target.value.replace(/\D/, ''))}
              aria-label="DNI"
            />
            <button className="btn btn-primary fw-bold" onClick={manejarConsulta}>
              Consultar
            </button>
            <button className="btn btn-outline-danger" onClick={limpiarFormulario}>
              Limpiar
            </button>
            {error && <div className="invalid-feedback">{error}</div>}
          </div>

          {ciudadano && (
            <div className={`card shadow mb-4 border-${ciudadano.deuda > 0 ? 'danger' : 'success'}`}>
              <div className="card-body">
                <h4 className="card-title text-center">{ciudadano.nombre}</h4>
                <hr />
                <p><strong>DNI:</strong> {ciudadano.dni}</p>
                <p>
                  <strong>Estado:</strong>{' '}
                  {ciudadano.deuda > 0 ? (
                    <span className="badge bg-danger fs-6">Tiene deuda</span>
                  ) : (
                    <span className="badge bg-success fs-6">Sin deuda</span>
                  )}
                </p>

                {ciudadano.deuda > 0 && (
                  <>
                    <p><strong>Monto:</strong> S/.{ciudadano.deuda}</p>
                    <p><strong>Razón de la deuda:</strong> {ciudadano.razonDeuda}</p>
                    <p><strong>Inicio de deuda:</strong> {formatearFecha(ciudadano.fechaInicioDeuda)}</p>
                  </>
                )}

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <button className="btn btn-outline-secondary fw-semibold" onClick={generarConstancia}>
                    Generar constancia
                  </button>

                  {constancia && (
                    <button className="btn btn-success fw-semibold" onClick={descargarPDF}>
                      Descargar PDF
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {constancia && (
            <pre className="alert alert-info p-4" style={{ whiteSpace: 'pre-wrap', borderRadius: '0.5rem' }}>
              {constancia}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
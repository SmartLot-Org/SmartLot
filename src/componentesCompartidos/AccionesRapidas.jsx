import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardBoton from "./DashboardBoton";
import "./AccionesRapidas.css";

const DURACION_SKELETON_MS = 600;

const SkeletonEncabezado = () => (
  <section className="dashboard-header-skeleton" aria-label="Cargando acciones rápidas">
    <span className="dashboard-skeleton-line dashboard-skeleton-title" />
    <span className="dashboard-skeleton-line dashboard-skeleton-subtitle" />
  </section>
);

const SkeletonGrilla = ({ cantidad }) => (
  <div className="dashboard-grid" aria-hidden="true">
    {Array.from({ length: cantidad }).map((_, index) => (
      <div className="dashboard-card dashboard-card-skeleton" key={index}>
        <span className="dashboard-skeleton-icon" />

        <span className="dashboard-card-content">
          <span className="dashboard-skeleton-line dashboard-skeleton-card-title" />
          <span className="dashboard-skeleton-line dashboard-skeleton-card-text" />
        </span>

        <span className="dashboard-skeleton-bg-icon" />
      </div>
    ))}
  </div>
);

/**
 * Inicio de panel con el menú de acciones rápidas. Lo comparten el admin de empresa
 * y el dueño de garage: cada rol pasa sus propias acciones.
 * acciones: [{ id, icono, titulo, descripcion, ruta }]
 */
function AccionesRapidas({
  acciones,
  titulo = "Acciones Rápidas",
  descripcion = "Desde aquí puedes acceder a las funciones de mayor uso.",
}) {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // El skeleton breve evita el salto visual del lazy() de la ruta; no espera datos.
    const timer = window.setTimeout(() => setCargando(false), DURACION_SKELETON_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (cargando) {
    return (
      <>
        <SkeletonEncabezado />
        <SkeletonGrilla cantidad={acciones.length} />
      </>
    );
  }

  return (
    <>
      <header className="acciones-rapidas-header">
        <h1>{titulo}</h1>
        <p>{descripcion}</p>
      </header>

      <nav className="dashboard-grid" aria-label={titulo}>
        {acciones.map((accion) => (
          <DashboardBoton
            key={accion.id}
            icono={accion.icono}
            titulo={accion.titulo}
            descripcion={accion.descripcion}
            onClick={() => navigate(accion.ruta)}
          />
        ))}
      </nav>
    </>
  );
}

export default AccionesRapidas;

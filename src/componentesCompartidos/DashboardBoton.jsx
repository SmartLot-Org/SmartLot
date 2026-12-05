import gsap from "gsap";

// Se consulta en cada hover (y no una vez al montar) para respetar el cambio de preferencia sin recargar.
const prefiereMenosMovimiento = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Los handlers toman la tarjeta del evento: no hace falta guardar refs ni un contexto de GSAP,
// porque los tweens viven solo mientras dura el hover.
const alEntrar = (event) => {
  if (prefiereMenosMovimiento()) return;
  const tarjeta = event.currentTarget;
  gsap.to(tarjeta, {
    y: -6,
    backgroundColor: "#E2EEFF",
    boxShadow: "0 16px 32px rgba(25, 28, 30, 0.08)",
    duration: 0.3,
    ease: "power2.out",
    overwrite: "auto",
  });

  const iconoFondo = tarjeta.querySelector(".dashboard-icon-bg");
  if (iconoFondo) {
    gsap.to(iconoFondo, {
      scale: 1.15,
      rotation: -8,
      opacity: 0.15,
      duration: 0.4,
      ease: "power2.out",
      overwrite: "auto",
    });
  }
};

const alSalir = (event) => {
  if (prefiereMenosMovimiento()) return;
  const tarjeta = event.currentTarget;
  gsap.to(tarjeta, {
    y: 0,
    backgroundColor: "#DBEAFE",
    boxShadow: "0 0px 0px rgba(0, 0, 0, 0)",
    duration: 0.25,
    ease: "power2.inOut",
    overwrite: "auto",
  });

  const iconoFondo = tarjeta.querySelector(".dashboard-icon-bg");
  if (iconoFondo) {
    gsap.to(iconoFondo, {
      scale: 1,
      rotation: 0,
      opacity: 0.08,
      duration: 0.3,
      ease: "power2.inOut",
      overwrite: "auto",
    });
  }
};

function DashboardBoton({ icono, titulo, descripcion, onClick }) {
  return (
    <button
      type="button"
      className="dashboard-card"
      onClick={onClick}
      onMouseEnter={alEntrar}
      onMouseLeave={alSalir}
    >
      {icono && <span className="dashboard-icon" aria-hidden="true">{icono}</span>}

      <span className="dashboard-card-content">
        <span className="dashboard-card-title">{titulo}</span>
        <span className="dashboard-card-desc">{descripcion}</span>
      </span>

      {icono && (
        <span className="dashboard-icon-bg" aria-hidden="true">
          {icono}
        </span>
      )}
    </button>
  );
}

export default DashboardBoton;

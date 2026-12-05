import HeaderDueñoGarage from "./header_dueño_garage";
import FooterDueñoGarage from "./footer_dueño_garage";
import "../vistasDueñoGarage/duenio_garage_layout.css";

/**
 * Armazón común de las vistas del dueño de garage: header, contenido y footer.
 * El espaciado lateral vive solo acá (duenio_garage_layout.css) para que no
 * vuelva a divergir entre vistas. `className` suma clases a la página y
 * `mainClassName` al <main>, pero ninguna debe redefinir el padding lateral.
 */
function LayoutDuenioGarage({ children, className = "", mainClassName = "", mainRef, despues }) {
  return (
    <div className={`duenio-garage-page ${className}`.trim()}>
      <HeaderDueñoGarage />
      <main ref={mainRef} className={`duenio-garage-main ${mainClassName}`.trim()}>
        {children}
      </main>
      <FooterDueñoGarage />
      {despues}
    </div>
  );
}

export default LayoutDuenioGarage;

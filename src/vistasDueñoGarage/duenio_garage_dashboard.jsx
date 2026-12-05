import { Car, CirclePlus, ClipboardList, HandCoins } from "lucide-react";
import LayoutDuenioGarage from "../componentesDueñoGarage/LayoutDuenioGarage";
import AccionesRapidas from "../componentesCompartidos/AccionesRapidas";

// Mismo inicio que el admin de empresa, con los accesos de este perfil.
// Perfil queda en el footer y en el menú de usuario, como en admin.
const ACCIONES = [
  { id: "garages", icono: <Car />, titulo: "Mis garages", descripcion: "Administrá tus garages activos y en borrador", ruta: "/duenio-garage/garages" },
  { id: "crear", icono: <CirclePlus />, titulo: "Crear garage", descripcion: "Publicá un garage nuevo para las empresas", ruta: "/duenio-garage/crear-garage" },
  { id: "tratos", icono: <ClipboardList />, titulo: "Tratos con empresas", descripcion: "Revisá solicitudes y acuerdos vigentes", ruta: "/duenio-garage/tratos" },
  { id: "consumos", icono: <HandCoins />, titulo: "Consumos generados", descripcion: "Consultá los importes de las reservas utilizadas", ruta: "/duenio-garage/cuentas-por-cobrar" },
];

function DuenioGarageDashboard() {
  return (
    <LayoutDuenioGarage>
      <AccionesRapidas acciones={ACCIONES} />
    </LayoutDuenioGarage>
  );
}

export default DuenioGarageDashboard;

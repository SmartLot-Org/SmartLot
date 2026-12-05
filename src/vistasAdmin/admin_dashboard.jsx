import "./admin_dashboard.css";
import Header from "../componentesAdmin/header_admin";
import FooterAdmin from "../componentesAdmin/footer_admin";
import AccionesRapidas from "../componentesCompartidos/AccionesRapidas";
import { useAuth } from "../contexts/useAuth";
import { isEmpresaAdmin } from "../helpers/roles";
import { UserPlus, Car, SlidersVertical, PersonStanding, WalletCards, Building2 } from "lucide-react";

function AdminDashboard() {
  const { usuario } = useAuth();
  const esAdminEmpresa = isEmpresaAdmin(usuario); // solo los administradores de empresa general gestionan sedes

  const acciones = [
    { id: "usuarios", icono: <UserPlus />, titulo: "Gestión de Usuarios", descripcion: "Gestionar y agregar nuevos usuarios", ruta: "/gestion_de_empleados" },
    esAdminEmpresa && { id: "sedes", icono: <Building2 />, titulo: "Gestión de sedes", descripcion: "Creá sedes y asigná sus administradores", ruta: "/gestion_sedes" },
    { id: "garages", icono: <Car />, titulo: "Gestión de garages", descripcion: "Buscá garages y administrá los contratados", ruta: "/gestion_garages" },
    { id: "panel", icono: <SlidersVertical />, titulo: "Panel de control", descripcion: "Información de vital importancia", ruta: "/admin_panel_de_control" },
    { id: "acceso", icono: <PersonStanding />, titulo: "Control de acceso", descripcion: "Control de entradas y salidas", ruta: "/control-acceso" },
    { id: "pagos", icono: <WalletCards />, titulo: "Pagos", descripcion: "Consultá saldos, liquidaciones y movimientos", ruta: "/admin_pagos" },
  ].filter(Boolean);

  return (
    <>
      <Header />

      <div className="admin-dashboard">
        <AccionesRapidas acciones={acciones} />
      </div>
      <FooterAdmin />
    </>
  );
}

export default AdminDashboard;

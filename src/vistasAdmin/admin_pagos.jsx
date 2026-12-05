import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BadgeCheck, Building2, ChevronRight, CircleDollarSign, CreditCard, Download, ExternalLink, FileSpreadsheet, FileText, Loader2, ReceiptText, Search, Timer, WalletCards, X } from "lucide-react";
import { initMercadoPago } from "@mercadopago/sdk-react";
import Swal from "sweetalert2";
import Header from "../componentesAdmin/header_admin";
import EmptyState from "../componentesCompartidos/EmptyState";
import FooterAdmin from "../componentesAdmin/footer_admin";
import { CuentasCorrientesAdminGet, CuentasCorrientesSedesGet } from "../servicies/API_CuentasCorrientes";
import { PagosBuscar, PagosCancelarOrdenesEmpresariales, PagosCrearPreferencia, PagosVerificar } from "../servicies/API_Pagos";
import { exportarCuentasExcel, exportarCuentasPDF } from "../util/exportar_cuentas_corrientes";
import "./admin_pagos.css";

initMercadoPago(import.meta.env.VITE_MP_PUBLIC_KEY);

const moneda = (n) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 }).format(n ?? 0);
const fechaHora = (f) => new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short" }).format(new Date(f));
const nombrePeriodo = (p) => new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${p}-01T00:00:00Z`));
const duracion = (m = 0) => `${Math.floor(m / 60)} h ${m % 60} min`;
function DetalleCuenta({ cuenta, onClose, onPagar, pagando, onCancelar, cancelando }) {
  useEffect(() => {
    if (!cuenta) return undefined;
    const keydown = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", keydown); document.body.classList.add("pagos-modal-open");
    return () => { document.removeEventListener("keydown", keydown); document.body.classList.remove("pagos-modal-open"); };
  }, [cuenta, onClose]);
  if (!cuenta) return null;
  const pagada = cuenta.estadoPago === "PAGADA" || !(cuenta.importePendiente > 0);
  const aCobrar = cuenta.importePendiente;
  return <div className="pagos-drawer-overlay" role="presentation" onMouseDown={onClose}><aside className="pagos-drawer" role="dialog" aria-modal="true" aria-labelledby="detalle-cuenta-titulo" onMouseDown={(e) => e.stopPropagation()}>
    <div className="pagos-drawer__header"><div><span className="pagos-eyebrow">Detalle de consumo</span><h2 id="detalle-cuenta-titulo">{cuenta.garage}</h2><span style={{ marginTop: 6, display: "inline-flex" }}>{pagada ? <span className="pagos-badge pagos-badge--pagada"><BadgeCheck size={14} /> {cuenta.estadoPago === "PAGADA" ? "PAGADA" : "SIN SALDO"}</span> : <span className="pagos-badge pagos-badge--pendiente">PENDIENTE DE PAGO</span>}</span></div><button className="pagos-icon-button" type="button" onClick={onClose} aria-label="Cerrar detalle"><X size={20} /></button></div>
    <dl className="pagos-detail-summary"><div><dt>Período</dt><dd>{nombrePeriodo(cuenta.periodo)}</dd></div><div><dt>Sede</dt><dd>{cuenta.sede}</dd></div><div><dt>Tiempo utilizado</dt><dd>{duracion(cuenta.minutosTotales)}</dd></div><div><dt>Importe generado</dt><dd className="pagos-amount">{moneda(cuenta.importeGenerado)}</dd></div></dl>
    <div style={{ marginTop: 16, padding: "12px 14px", borderRadius: 12, background: pagada ? "#f0fdf4" : "#eff6ff", border: `1px solid ${pagada ? "#bbf7d0" : "#dbeafe"}`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
      <div>
        <strong style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: pagada ? "#15803d" : "#1e40af" }}>{pagada ? <BadgeCheck size={16} /> : <CreditCard size={16} />} {pagada ? "Sin saldo pendiente" : "Importe pendiente"}</strong>
        <span style={{ fontSize: 12, color: pagada ? "#166534" : "#3730a3" }}>{pagada ? "No hay saldo pendiente." : `Pendiente ${moneda(aCobrar)}`}</span>
      </div>
      {!pagada && (cuenta.requiereRegularizacion ? <button type="button" className="pagos-cancel-button" onClick={() => onCancelar(cuenta)} disabled={cancelando}>{cancelando ? <Loader2 size={16} className="pagos-spin" /> : <X size={16} />} {cancelando ? "Cancelando..." : "Cancelar orden pendiente"}</button> : <button type="button" className="pagos-pay-button" onClick={() => onPagar(cuenta)} disabled={pagando}>{pagando ? <Loader2 size={16} className="pagos-spin" /> : <CreditCard size={16} />} {pagando ? "Creando..." : `PAGAR ${moneda(aCobrar)}`}</button>)}
      {pagada && <span className="pagos-badge pagos-badge--pagada" style={{ fontSize: 12 }}><BadgeCheck size={14} /> {cuenta.estadoPago === "PAGADA" ? "PAGADA" : "SIN SALDO"}</span>}
    </div>
    <section className="pagos-movements" aria-labelledby="movimientos-titulo"><div className="pagos-movements__title"><ReceiptText size={18} /><h3 id="movimientos-titulo">Reservas utilizadas</h3></div><div className="pagos-movements__list">{cuenta.movimientos.map((m) => <article className="pagos-movement" key={m.idConsumo}><div><strong>Reserva #{m.idReserva} · {m.tipoVehiculo} {m.pagado ? <span className="pagos-badge pagos-badge--pagada" style={{ marginLeft: 6, fontSize: 10, padding: "2px 6px" }}>PAGADA</span> : null}</strong><time dateTime={m.fechaInicio}>{fechaHora(m.fechaInicio)} — {fechaHora(m.fechaFin)} · {m.minutosUtilizados} min · {moneda(m.tarifaHoraAplicada)}/h</time></div><span>{moneda(m.importeGenerado)}</span></article>)}</div></section>
    <p className="pagos-coming-soon" style={{ background: pagada ? "#f0fdf4" : "#eff6ff", border: `1px solid ${pagada ? "#bbf7d0" : "#dbeafe"}`, color: pagada ? "#15803d" : "#1e40af" }}>{pagada ? <BadgeCheck size={18} /> : <CircleDollarSign size={18} />}{pagada ? "No hay saldo pendiente para esta cuenta." : (cuenta.requiereRegularizacion ? "Esta cuenta tiene una operación pendiente de confirmación o regularización." : `Saldo pendiente: ${moneda(aCobrar)}. El servidor verifica el importe al generar el pago.`)}</p>
    {!pagada && !cuenta.requiereRegularizacion && <button type="button" className="pagos-pay-button pagos-pay-button--full" onClick={() => onPagar(cuenta)} disabled={pagando} style={{ marginTop: 14 }}>{pagando ? <Loader2 size={16} className="pagos-spin" /> : <ExternalLink size={16} />} {pagando ? "Abriendo checkout..." : `Pagar con Mercado Pago · ${moneda(aCobrar)}`}</button>}
  </aside></div>;
}

function ExportarModal({ abierto, cantidad, cargando, onClose, onExport }) {
  if (!abierto) return null;
  return <div className="pagos-export-overlay" role="presentation" onMouseDown={() => !cargando && onClose()}><section className="pagos-export-modal" role="dialog" aria-modal="true" aria-labelledby="exportar-titulo" onMouseDown={(e) => e.stopPropagation()}><div className="pagos-export-modal__header"><div><span className="pagos-eyebrow">Exportar información</span><h2 id="exportar-titulo">Elegí un formato</h2></div><button className="pagos-icon-button" type="button" onClick={onClose} disabled={cargando} aria-label="Cerrar exportación"><X size={20} /></button></div><p className="pagos-export-modal__description">Se exportarán los {cantidad} resultados de la consulta actual.</p><div className="pagos-export-options">
    <button className="pagos-export-option pagos-export-option--pdf" type="button" onClick={() => onExport("pdf")} disabled={cargando}><span className="pagos-export-option__icon"><FileText size={27} /></span><span><strong>Documento PDF</strong><small>Reporte listo para compartir</small></span><span className="pagos-export-option__type">.PDF</span></button>
    <button className="pagos-export-option pagos-export-option--excel" type="button" onClick={() => onExport("excel")} disabled={cargando}><span className="pagos-export-option__icon"><FileSpreadsheet size={27} /></span><span><strong>Planilla Excel</strong><small>Datos reales filtrados</small></span><span className="pagos-export-option__type">.XLSX</span></button>
  </div>{cargando && <p className="pagos-export-loading" role="status"><span /> Preparando el archivo…</p>}</section></div>;
}

function AdminPagos() {
  const actual = new Date().toISOString().slice(0, 7);
  const [busqueda, setBusqueda] = useState(""); const [search, setSearch] = useState(""); const [periodo, setPeriodo] = useState(actual); const [idSede, setIdSede] = useState("");
  const [data, setData] = useState({ items: [], summary: { reservasUtilizadas: 0, minutosTotales: 0, importeGenerado: 0 } });
  const [sedes, setSedes] = useState([]); const [cargando, setCargando] = useState(true); const [error, setError] = useState(""); const [reintento, setReintento] = useState(0);
  const [seleccionada, setSeleccionada] = useState(null); const [exportarAbierto, setExportarAbierto] = useState(false); const [exportando, setExportando] = useState(false);
  const [pagandoKey, setPagandoKey] = useState(null);
  const [cancelandoKey, setCancelandoKey] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const pollingRef = useRef(null);
  const pollingBusyRef = useRef(false);
  const pollingAttemptsRef = useRef(0);
  useEffect(() => {
    if (busqueda === search) return undefined;
    const timer = setTimeout(() => {
      setCargando(true);
      setError("");
      setSearch(busqueda);
    }, 350);
    return () => clearTimeout(timer);
  }, [busqueda, search]);
  useEffect(() => { const c = new AbortController(); CuentasCorrientesSedesGet({ signal: c.signal }).then(setSedes).catch((e) => { if (e.code !== "ERR_CANCELED") setError("No se pudieron cargar las sedes autorizadas."); }); return () => c.abort(); }, []);
  useEffect(() => { const c = new AbortController(); CuentasCorrientesAdminGet({ periodo, idSede, search, signal: c.signal }).then(setData).catch((e) => { if (e.code !== "ERR_CANCELED") setError(e.response?.data?.message || "No se pudieron cargar los consumos."); }).finally(() => { if (!c.signal.aborted) setCargando(false); }); return () => c.abort(); }, [periodo, idSede, search, reintento]);

  const detenerPolling = () => {
    if (pollingRef.current) window.clearInterval(pollingRef.current);
    pollingRef.current = null;
    pollingBusyRef.current = false;
  };

  const sincronizarPorOrderId = async (orderId) => {
    const resultado = await PagosBuscar({ external_reference: orderId });
    const encontrados = resultado.datos?.results || resultado.datos?.data || [];
    const pagoEncontrado = Array.isArray(encontrados) ? encontrados[0] : null;
    const paymentId = String(pagoEncontrado?.id || pagoEncontrado?.mp_payment_id || "").trim();

    if (!resultado.respuesta || !paymentId) return { sincronizado: false, pago: null };

    const verificacion = await PagosVerificar(paymentId);
    return {
      sincronizado: verificacion.respuesta,
      pago: verificacion.respuesta ? verificacion.datos?.payment || pagoEncontrado : null,
    };
  };

  const marcarPagoSincronizado = (pago) => {
    try {
      sessionStorage.removeItem("mp_pending_orderId");
      localStorage.removeItem("mp_last_orderId");
      localStorage.removeItem("mp_last_preferenceId");
    } catch { /* El navegador puede bloquear el almacenamiento local. */ }
    setCargando(true);
    setReintento((n) => n + 1);
    Swal.fire({ toast: true, position: "top-end", icon: "success", title: `Pago aprobado${pago?.id ? ` (${pago.id})` : ""}. Actualizando consumos…`, showConfirmButton: false, timer: 4000 });
    navigate("/admin_dashboard", { replace: true });
  };

  const iniciarPolling = (orderId) => {
    const oid = String(orderId || "").trim();
    if (!oid) return;
    detenerPolling();
    pollingAttemptsRef.current = 0;

    const revisar = async () => {
      if (pollingBusyRef.current) return;
      pollingBusyRef.current = true;
      pollingAttemptsRef.current += 1;
      try {
        const resultado = await sincronizarPorOrderId(oid);
        if (resultado.pago?.status === "approved") {
          detenerPolling();
          marcarPagoSincronizado(resultado.pago);
        } else if (pollingAttemptsRef.current >= 36) {
          detenerPolling();
        }
      } catch {
        if (pollingAttemptsRef.current >= 36) detenerPolling();
      } finally {
        pollingBusyRef.current = false;
      }
    };

    void revisar();
    pollingRef.current = window.setInterval(revisar, 5000);
  };

  useEffect(() => () => detenerPolling(), []);

  // Confirmar el pago con MP antes de refrescar la cuenta corriente. El webhook
  // puede no llegar durante el desarrollo local, por eso también se busca por orderId.
  useEffect(() => {
    const pid = searchParams.get("payment_id") || searchParams.get("paymentId") || searchParams.get("collection_id");
    const externalReference = searchParams.get("external_reference") || searchParams.get("externalReference") || sessionStorage.getItem("mp_pending_orderId") || localStorage.getItem("mp_last_orderId");
    const preferenceId = searchParams.get("preference_id") || sessionStorage.getItem("mp_pending_preferenceId") || localStorage.getItem("mp_last_preferenceId");
    if (!pid && !externalReference) return undefined;

    let activo = true;
    const sincronizarPago = async () => {
      let pago = null;
      let sincronizado = false;

      if (pid) {
        const resultado = await PagosVerificar(pid, {
          external_reference: externalReference || undefined,
          preference_id: preferenceId || undefined,
        });
        sincronizado = resultado.respuesta;
        pago = resultado.datos?.payment || null;
      }

      // Algunas respuestas de MP no incluyen payment_id; la búsqueda por
      // external_reference también actualiza el registro local del pago.
      if (!sincronizado && externalReference) {
        const resultado = await sincronizarPorOrderId(externalReference);
        sincronizado = resultado.sincronizado;
        pago = resultado.pago;
      }

      if (!activo) return;
      const estado = pago?.status;
      if (sincronizado && estado === "approved") {
        detenerPolling();
        marcarPagoSincronizado(pago);
      } else {
        iniciarPolling(externalReference);
        if (pid || searchParams.get("external_reference") || searchParams.get("externalReference")) setSearchParams({}, { replace: true });
      }
    };

    sincronizarPago().catch(() => {
      if (!activo) return;
      iniciarPolling(externalReference);
    });

    return () => { activo = false; };
  }, [searchParams, setSearchParams, navigate]);

  const periodos = useMemo(() => Array.from({ length: 24 }, (_, i) => { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i); return d.toISOString().slice(0, 7); }), []);
  const cambiarFiltro = (setter, value) => { setCargando(true); setError(""); setter(value); };
  const limpiar = () => { setCargando(true); setError(""); setBusqueda(""); setIdSede(""); setPeriodo(actual); };
  const exportar = async (tipo) => { setExportando(true); try { if (tipo === "pdf") await exportarCuentasPDF(data.items, data.summary); else await exportarCuentasExcel(data.items, data.summary); setExportarAbierto(false); } finally { setExportando(false); } };
  const metricas = [{ label: "Importe generado", value: moneda(data.summary.importeGenerado), icon: WalletCards, tone: "blue" }, { label: "Reservas utilizadas", value: String(data.summary.reservasUtilizadas), icon: ReceiptText, tone: "slate" }, { label: "Tiempo utilizado", value: duracion(data.summary.minutosTotales), icon: Timer, tone: "amber" }, { label: "Garages con consumo", value: String(data.items.length), icon: Building2, tone: "slate" }];

  const handlePagar = async (cuenta) => {
    const key = `${cuenta.idGarage}-${cuenta.idSede}-${cuenta.periodo}`;
    if (cuenta.estadoPago === "PAGADA" || !(cuenta.importePendiente > 0)) {
      Swal.fire({ toast: true, position: "top-end", icon: "info", title: "Esta cuenta no tiene saldo pendiente.", showConfirmButton: false, timer: 2500 });
      return;
    }
    if (cuenta.requiereRegularizacion) {
      Swal.fire({ icon: "info", title: "Operación pendiente de confirmación o regularización" });
      return;
    }
    setPagandoKey(key);
    try {
      const consumosIds = cuenta.movimientos.filter((m) => !m.pagado).map((m) => m.idConsumo);
      const backUrls = {
        success: `${window.location.origin}/admin_pagos`,
        failure: `${window.location.origin}/admin_pagos`,
        pending: `${window.location.origin}/admin_pagos`,
      };
      const res = await PagosCrearPreferencia({ consumosIds, periodo: cuenta.periodo, idGarage: cuenta.idGarage, idSede: cuenta.idSede, backUrls });
      if (!res.respuesta) {
        Swal.fire({ toast: true, position: "top-end", icon: "error", title: res.datos?.message || "No se pudo crear la preferencia de pago", showConfirmButton: false, timer: 4000 });
        return;
      }
      const pref = res.datos;
      const orderId = pref.orderId;
      const aCobrar = pref.amount;
      const sandboxUrl = pref.sandboxInitPoint || pref.sandbox_init_point;
      const initUrl = pref.initPoint || pref.init_point;
      const url = pref.sandbox ? sandboxUrl || initUrl : initUrl;
      if (!url) {
        Swal.fire({ toast: true, position: "top-end", icon: "error", title: "Preferencia creada pero sin URL de checkout", showConfirmButton: false, timer: 3500 });
        return;
      }
      try {
        localStorage.setItem("mp_last_orderId", orderId);
        localStorage.setItem("mp_last_preferenceId", String(pref.preferenceId || pref.preference_id || ""));
        sessionStorage.setItem("mp_pending_orderId", orderId);
      } catch { /* El navegador puede bloquear el almacenamiento local. */ }
      iniciarPolling(orderId);
      Swal.fire({ toast: true, position: "top-end", icon: "success", title: `Checkout abierto · ${moneda(aCobrar)}`, showConfirmButton: false, timer: 3000 });
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      Swal.fire({ toast: true, position: "top-end", icon: "error", title: e?.message || "Error al iniciar el pago", showConfirmButton: false, timer: 3500 });
    } finally {
      setPagandoKey(null);
    }
  };

  // Cancelar libera los consumos de la orden para un nuevo cobro. Solo se ofrece cuando la cuenta
  // requiere regularización, es decir, cuando hay una orden pendiente sin pago registrado.
  const handleCancelar = async (cuenta) => {
    const key = `${cuenta.idGarage}-${cuenta.idSede}-${cuenta.periodo}`;
    const consumosIds = cuenta.movimientos.filter((m) => m.requiereRegularizacion).map((m) => m.idConsumo);
    if (!consumosIds.length) return;
    const confirmacion = await Swal.fire({
      icon: "warning",
      title: "¿Cancelar la orden pendiente?",
      text: "La orden de pago queda cancelada y sus consumos vuelven a estar disponibles para un nuevo cobro. Si después llega un pago aprobado por esa orden, se devuelve automáticamente.",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar la orden",
      cancelButtonText: "Volver",
      confirmButtonColor: "#dc2626",
      focusCancel: true,
    });
    if (!confirmacion.isConfirmed) return;
    setCancelandoKey(key);
    try {
      const res = await PagosCancelarOrdenesEmpresariales(consumosIds);
      if (!res.respuesta) {
        Swal.fire({ toast: true, position: "top-end", icon: "error", title: res.datos?.message || "No se pudo cancelar la orden pendiente", showConfirmButton: false, timer: 4000 });
        return;
      }
      const liberados = (res.datos?.canceladas || []).reduce((total, o) => total + o.consumosIds.length, 0);
      Swal.fire({ toast: true, position: "top-end", icon: "success", title: `Orden cancelada. ${liberados} consumo${liberados === 1 ? "" : "s"} listo${liberados === 1 ? "" : "s"} para cobrar.`, showConfirmButton: false, timer: 4000 });
      setSeleccionada(null);
      setCargando(true);
      setError("");
      setReintento((n) => n + 1);
    } finally {
      setCancelandoKey(null);
    }
  };

  return <div className="pagos-page"><Header /><main className="pagos-main"><header className="pagos-page-header"><div><span className="pagos-eyebrow">Administración financiera</span><h1>Consumos generados</h1><p>Consultá el importe generado por las reservas utilizadas de tu empresa —</p></div><button className="pagos-export-button" type="button" onClick={() => setExportarAbierto(true)} disabled={!data.items.length || cargando}><Download size={18} /> Exportar</button></header>
    <section className="pagos-kpis" aria-label="Resumen general">{metricas.map(({ label, value, icon: Icon, tone }) => <article className="pagos-kpi" key={label}><div className={`pagos-kpi__icon pagos-kpi__icon--${tone}`}><Icon size={21} /></div><div><span>{label}</span><strong>{value}</strong></div></article>)}</section>
    <section className="pagos-accounts" aria-labelledby="cuentas-titulo"><div className="pagos-section-heading"><div><h2 id="cuentas-titulo">Consumos por garage y sede</h2><p>{data.items.length} resultados</p></div></div><div className="pagos-filters"><label className="pagos-search"><span className="sr-only">Buscar por garage o sede</span><Search size={18} /><input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por garage o sede" /></label><label><span>Sede</span><select value={idSede} onChange={(e) => cambiarFiltro(setIdSede, e.target.value)}><option value="">Todas las autorizadas</option>{sedes.map((s) => <option value={s.id} key={s.id}>{s.nombre}</option>)}</select></label><label><span>Período</span><select value={periodo} onChange={(e) => cambiarFiltro(setPeriodo, e.target.value)}>{periodos.map((p) => <option value={p} key={p}>{nombrePeriodo(p)}</option>)}</select></label><button className="pagos-clear-button" type="button" onClick={limpiar}><X size={16} /> Limpiar filtros</button></div>
      {cargando ? <div className="pagos-empty" role="status"><strong>Cargando consumos…</strong><span>Consultando información real.</span></div> : error ? <div className="pagos-empty" role="alert"><strong>No pudimos cargar los consumos</strong><span>{error}</span><button type="button" onClick={() => { setCargando(true); setError(""); setReintento((n) => n + 1); }}>Reintentar</button></div> : data.items.length ? <><div className="pagos-table-wrap"><table className="pagos-table"><thead><tr><th>Garage / sede</th><th>Período</th><th>Reservas</th><th>Tiempo</th><th>Importe generado</th><th>Pago</th><th><span className="sr-only">Acciones</span></th></tr></thead><tbody>{data.items.map((c) => {
        const key = `${c.idGarage}-${c.idSede}-${c.periodo}`;
        const pagada = c.estadoPago === "PAGADA" || !(c.importePendiente > 0);
        const pagando = pagandoKey === key;
        const aCobrar = c.importePendiente;
        return <tr key={key}><td><strong>{c.garage}</strong><br /><small>{c.sede}</small></td><td>{nombrePeriodo(c.periodo)}</td><td>{c.reservasUtilizadas}</td><td>{duracion(c.minutosTotales)}</td><td className="pagos-table__amount">{moneda(c.importeGenerado)}<br /><small style={{ color: "#64748b", fontWeight: 600, fontSize: 11 }}>a cobrar {moneda(aCobrar)}</small></td><td>{pagada ? <span className="pagos-badge pagos-badge--pagada"><BadgeCheck size={14} /> {c.estadoPago === "PAGADA" ? "PAGADA" : "SIN SALDO"}</span> : c.requiereRegularizacion ? <button type="button" className="pagos-cancel-button" onClick={() => handleCancelar(c)} disabled={cancelandoKey === key}>{cancelandoKey === key ? <Loader2 size={14} className="pagos-spin" /> : <X size={14} />} {cancelandoKey === key ? "Cancelando..." : "Cancelar orden pendiente"}</button> : <button type="button" className="pagos-pay-button" onClick={() => handlePagar(c)} disabled={pagando}>{pagando ? <Loader2 size={14} className="pagos-spin" /> : <CreditCard size={14} />} {pagando ? "Creando..." : `PAGAR ${moneda(aCobrar)}`}</button>}</td><td><button className="pagos-detail-button" type="button" onClick={() => setSeleccionada(c)}>Ver detalle <ChevronRight size={16} /></button></td></tr>;
      })}</tbody></table></div><div className="pagos-mobile-list">{data.items.map((c) => {
        const key = `${c.idGarage}-${c.idSede}-${c.periodo}`;
        const pagada = c.estadoPago === "PAGADA" || !(c.importePendiente > 0);
        const pagando = pagandoKey === key;
        const aCobrar = c.importePendiente;
        return (
          <article className="pagos-account-card" key={key}>
            <div className="pagos-account-card__header">
              <div>
                <strong>{c.garage}</strong>
                <span>{c.sede} · {nombrePeriodo(c.periodo)}</span>
              </div>
              {pagada ? (
                <span className="pagos-badge pagos-badge--pagada">
                  <BadgeCheck size={12} /> {c.estadoPago === "PAGADA" ? "PAGADA" : "SIN SALDO"}
                </span>
              ) : (
                <span className="pagos-badge pagos-badge--pendiente">PENDIENTE</span>
              )}
            </div>
            <dl>
              <div><dt>Reservas</dt><dd>{c.reservasUtilizadas}</dd></div>
              <div className="pagos-account-card__time"><dt>Tiempo</dt><dd>{duracion(c.minutosTotales)}</dd></div>
              <div>
                <dt>Importe generado</dt>
                <dd>{moneda(c.importeGenerado)}<br /><small>a cobrar {moneda(aCobrar)}</small></dd>
              </div>
            </dl>
            <div className="pagos-account-card__actions">
              {!pagada && c.requiereRegularizacion && (
                <button className="pagos-cancel-button" type="button" onClick={() => handleCancelar(c)} disabled={cancelandoKey === key}>
                  {cancelandoKey === key ? <Loader2 size={14} className="pagos-spin" /> : <X size={14} />}
                  {cancelandoKey === key ? "Cancelando..." : "Cancelar orden pendiente"}
                </button>
              )}
              {!pagada && !c.requiereRegularizacion && (
                <button className="pagos-pay-button" type="button" onClick={() => handlePagar(c)} disabled={pagando}>
                  {pagando ? <Loader2 size={14} className="pagos-spin" /> : <CreditCard size={14} />}
                  {pagando ? "Creando..." : `PAGAR ${moneda(aCobrar)}`}
                </button>
              )}
              <button className="pagos-detail-button" type="button" onClick={() => setSeleccionada(c)}>
                Ver detalle <ChevronRight size={16} />
              </button>
            </div>
          </article>
        );
      })}</div></> : <EmptyState icon={Search} tone="filtered" title="No hay consumos para estos filtros" description="El período consultado no registra reservas utilizadas." action={{ label: "Limpiar filtros", onClick: limpiar }} />}
    </section></main><FooterAdmin /><DetalleCuenta cuenta={seleccionada} onClose={() => setSeleccionada(null)} onPagar={handlePagar} pagando={seleccionada ? pagandoKey === `${seleccionada.idGarage}-${seleccionada.idSede}-${seleccionada.periodo}` : false} onCancelar={handleCancelar} cancelando={seleccionada ? cancelandoKey === `${seleccionada.idGarage}-${seleccionada.idSede}-${seleccionada.periodo}` : false} /><ExportarModal abierto={exportarAbierto} cantidad={data.items.length} cargando={exportando} onClose={() => setExportarAbierto(false)} onExport={exportar} /></div>;
}

export default AdminPagos;

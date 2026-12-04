import { useEffect, useState, type FormEvent } from "react";
import { mensajeError } from "../../../Shared/http";
import { ConfirmarEliminarUsuario } from "../Components/ConfirmarEliminarUsuario";
import { FormularioUsuario } from "../Components/FormularioUsuario";
import { usuariosAPI, type DatosUsuario, type Usuario } from "../services/UsuariosAPI";

type Aviso = { tipo: "success" | "danger"; mensaje: string };

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [consulta, setConsulta] = useState<Usuario | null>(null);
  const [formulario, setFormulario] = useState<Usuario | "nuevo" | null>(null);
  const [usuarioEliminar, setUsuarioEliminar] = useState<Usuario | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [ocupado, setOcupado] = useState(true);
  const [listado, setListado] = useState(false);

  useEffect(() => {
    let activo = true;
    usuariosAPI.listar().then((datos) => {
      if (!activo) return;
      setUsuarios(datos);
      setListado(true);
    }).catch((error: unknown) => {
      if (activo) setAviso({ tipo: "danger", mensaje: mensajeError(error) });
    }).finally(() => {
      if (activo) setOcupado(false);
    });
    return () => { activo = false; };
  }, []);

  async function ejecutar(operacion: () => Promise<void>) {
    setOcupado(true);
    setAviso(null);
    try {
      await operacion();
    } catch (error) {
      setAviso({ tipo: "danger", mensaje: mensajeError(error) });
    } finally {
      setOcupado(false);
    }
  }

  async function listar() {
    const datos = await usuariosAPI.listar();
    setUsuarios(datos);
    setListado(true);
    return datos;
  }

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (ocupado || usuarioEliminar) return;
    const id = Number(new FormData(evento.currentTarget).get("id"));
    setConsulta(null);
    void ejecutar(async () => {
      setConsulta(await usuariosAPI.consultar(id));
      setAviso({ tipo: "success", mensaje: "Usuario encontrado." });
    });
  }

  async function confirmarCambio(mensaje: string, id?: number) {
    if (id !== undefined && consulta?.idUsuario === id) setConsulta(null);
    try {
      const datos = await listar();
      if (id !== undefined && consulta?.idUsuario === id) {
        setConsulta(datos.find((usuario) => usuario.idUsuario === id) ?? null);
      }
      setAviso({ tipo: "success", mensaje });
    } catch (error) {
      setListado(false);
      setAviso({ tipo: "danger", mensaje: `${mensaje} No se pudo recargar el listado. ${mensajeError(error)}` });
    }
  }

  async function guardar(datos: DatosUsuario, id?: number) {
    await ejecutar(async () => {
      const respuesta = await usuariosAPI.guardar(datos, id);
      setFormulario(null);
      await confirmarCambio(respuesta.mensaje || "Usuario guardado.", id);
    });
  }

  function eliminar() {
    if (!usuarioEliminar || ocupado) return;
    const id = usuarioEliminar.idUsuario;
    void ejecutar(async () => {
      const respuesta = await usuariosAPI.eliminar(id);
      setUsuarioEliminar(null);
      await confirmarCambio(respuesta.mensaje || "Usuario eliminado.", id);
    });
  }

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <h1 className="mb-0">Mantenimiento de usuarios</h1>
        {!formulario && <button type="button" className="btn btn-primary" disabled={ocupado || !!usuarioEliminar}
          onClick={() => { setAviso(null); setFormulario("nuevo"); }}>Crear usuario</button>}
      </div>
      <div className="usuarios-barra">
        <form className="usuarios-busqueda" onSubmit={buscar}>
          <div>
            <label htmlFor="buscar-id" className="form-label">Consultar por ID</label>
            <input className="form-control" id="buscar-id" name="id" type="number" min="1" max="2147483647" required />
          </div>
          <button className="btn btn-outline-primary" disabled={ocupado || !!usuarioEliminar}>Buscar</button>
        </form>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline-secondary" disabled={ocupado || !!usuarioEliminar}
            onClick={() => void ejecutar(async () => {
              await listar();
              setAviso({ tipo: "success", mensaje: "Listado actualizado." });
            })}>Recargar listado</button>
        </div>
      </div>

      {ocupado && <p role="status">Consultando la API…</p>}
      {aviso && <p className={`alert alert-${aviso.tipo}`} role={aviso.tipo === "danger" ? "alert" : "status"}>{aviso.mensaje}</p>}
      {consulta && (
        <section className="card mb-3">
          <div className="card-body">
            <h2 className="h5">Usuario #{consulta.idUsuario}</h2>
            <dl className="row mb-0">
              <dt className="col-sm-4">Nombre</dt><dd className="col-sm-8">{consulta.nombre} {consulta.apellido1} {consulta.apellido2}</dd>
              <dt className="col-sm-4">Correo</dt><dd className="col-sm-8">{consulta.correo}</dd>
              <dt className="col-sm-4">Rol</dt><dd className="col-sm-8">{consulta.nombreRol}</dd>
              <dt className="col-sm-4">Fecha de nacimiento</dt><dd className="col-sm-8">{consulta.fechaNac?.slice(0, 10)}</dd>
              <dt className="col-sm-4">Género</dt><dd className="col-sm-8">{consulta.genero}</dd>
              <dt className="col-sm-4">Teléfono</dt><dd className="col-sm-8">{consulta.telefono}</dd>
              <dt className="col-sm-4">Dirección</dt><dd className="col-sm-8">{consulta.direccion}</dd>
            </dl>
          </div>
        </section>
      )}
      {formulario && <FormularioUsuario
        key={formulario === "nuevo" ? "nuevo" : formulario.idUsuario}
        usuario={formulario === "nuevo" ? undefined : formulario}
        ocupado={ocupado} cancelar={() => setFormulario(null)} guardar={guardar} />}
      {usuarioEliminar && <ConfirmarEliminarUsuario usuario={usuarioEliminar}
        eliminando={ocupado} confirmar={eliminar} cancelar={() => setUsuarioEliminar(null)} />}
      <section className="card rounded-4" aria-labelledby="titulo-lista">
        <div className="card-body p-4">
          <h2 id="titulo-lista" className="h5 mb-3">Usuarios registrados</h2>
          {listado && (usuarios.length ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead><tr>{["ID", "Nombre completo", "Correo electrónico", "Teléfono", "Rol", "Acciones"].map((columna) => <th scope="col" key={columna}>{columna}</th>)}</tr></thead>
                <tbody>{usuarios.map((usuario) => (
                  <tr key={usuario.idUsuario}>
                    <td>{usuario.idUsuario}</td>
                    <td>{usuario.nombre} {usuario.apellido1} {usuario.apellido2}</td>
                    <td>{usuario.correo}</td>
                    <td>{usuario.telefono}</td>
                    <td>{usuario.nombreRol}</td>
                    <td className="text-nowrap">
                      <button type="button" className="btn btn-sm btn-outline-primary me-2" disabled={ocupado || !!formulario || !!usuarioEliminar}
                        onClick={() => void ejecutar(async () => setFormulario(await usuariosAPI.consultar(usuario.idUsuario)))}>Editar</button>
                      <button type="button" className="btn btn-sm btn-outline-danger" disabled={ocupado || !!formulario || !!usuarioEliminar}
                        onClick={() => { setAviso(null); setUsuarioEliminar(usuario); }}>Eliminar</button>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <p>No hay usuarios registrados.</p>)}
        </div>
      </section>
    </>
  );
}

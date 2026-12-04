import type { Usuario } from "../services/UsuariosAPI";

interface Props {
  usuario: Usuario;
  eliminando: boolean;
  confirmar: () => void;
  cancelar: () => void;
}

export function ConfirmarEliminarUsuario({ usuario, eliminando, confirmar, cancelar }: Props) {
  const nombre = [usuario.nombre, usuario.apellido1, usuario.apellido2].filter(Boolean).join(" ");

  return (
    <section className="card border-danger rounded-4 mb-4" aria-labelledby="titulo-eliminar" aria-busy={eliminando}>
      <div className="card-body p-4">
        <h2 id="titulo-eliminar" className="h5">Eliminar usuario</h2>
        <p>¿Deseas eliminar a {nombre || "este usuario"} (ID {usuario.idUsuario})? Esta acción es permanente.</p>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-danger" disabled={eliminando} onClick={confirmar}>
            {eliminando ? "Eliminando…" : "Confirmar eliminación"}
          </button>
          <button type="button" className="btn btn-outline-secondary" disabled={eliminando} onClick={cancelar}>
            Cancelar
          </button>
        </div>
      </div>
    </section>
  );
}

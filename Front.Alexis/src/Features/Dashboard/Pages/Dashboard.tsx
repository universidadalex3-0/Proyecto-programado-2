import { Link, Navigate, Route, Routes } from "react-router";
import type { Usuariosesion } from "../../Auth/services/AuthAPI";
import { UsuariosPage } from "../../Usuarios/Pages/Usuarios";
import { MenuLateral } from "../Components/MenuLateral";
import "./Dashboard.css";

interface DashboardProps {
  usuario: Usuariosesion;
  cerrarSesion: () => void;
}

export function DashboardPage({ usuario, cerrarSesion }: DashboardProps) {
  const nombre = usuario.nombreCompleto || usuario.correo || "Usuario";

  return (
    <div className="dashboard-layout">
      <MenuLateral nombre={nombre} cerrarSesion={cerrarSesion} />
      <div className="dashboard-cuerpo">
        <header className="dashboard-cabecera">
          <span>Panel de administración</span>
          <span role="status">Sesión iniciada</span>
        </header>
        <main className="dashboard-contenido">
          <Routes>
            <Route index element={
              <>
                <h1>Hola, {nombre}</h1>
                <section className="dashboard-bienvenida" aria-labelledby="bienvenida">
                  <div>
                    <h2 id="bienvenida">Gestión estudiantil</h2>
                    <p>Consulta el listado, registra usuarios o actualiza su información.</p>
                    <Link className="btn btn-light" to="/dashboard/usuarios">
                      Mantenimiento de usuarios
                    </Link>
                  </div>
                </section>
                <section className="mt-4" aria-labelledby="accesos">
                  <h2 id="accesos" className="h5 mb-3">Acceso rápido</h2>
                  <Link className="dashboard-tarjeta" to="/dashboard/perfil">
                    <span className="dashboard-tarjeta-icono" aria-hidden="true">
                      {nombre.charAt(0).toUpperCase()}
                    </span>
                    <span>
                      <strong>Mi perfil</strong>
                      <small>Consulta los datos de tu cuenta.</small>
                    </span>
                  </Link>
                </section>
              </>
            } />
            <Route path="perfil" element={
              <>
                <h1>Mi perfil</h1>
                <section className="dashboard-perfil mt-3" aria-labelledby="datos-cuenta">
                  <h2 id="datos-cuenta" className="h5 mb-3">Datos de la cuenta</h2>
                  <dl className="mb-0">
                    <dt>Nombre completo</dt><dd>{nombre}</dd>
                    <dt>Correo electrónico</dt><dd>{usuario.correo || "No disponible"}</dd>
                    <dt>Identificador</dt><dd>{usuario.idUsuario}</dd>
                  </dl>
                </section>
              </>
            } />
            <Route path="usuarios" element={<UsuariosPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

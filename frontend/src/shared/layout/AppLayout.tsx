import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { tokenStorage } from "../utils/tokenStorage";
import styles from "./AppLayout.module.css";

function AppLayout() {
  const navigate = useNavigate();

  function logout() {
    tokenStorage.clear();
    navigate("/login", { replace: true });
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <NavLink to="/repositories" className={styles.brand}>
          codeshare
        </NavLink>

        <nav className={styles.nav} aria-label="Main navigation">
          <NavLink to="/repositories">Repositories</NavLink>
          {/*<div className={styles.menu}>*/}
          {/*  <button type="button">Review requests</button>*/}
          {/*  <div className={styles.menuContent}>*/}
          {/*    <NavLink to="/reviews/my">My requests</NavLink>*/}
          {/*    <NavLink to="/reviews/assigned">Assigned to me</NavLink>*/}
          {/*  </div>*/}
          {/*</div>*/}
          <NavLink to="/reviews/my">My requests</NavLink>
          <NavLink to="/reviews/assigned">Assigned to me</NavLink>

        </nav>

        <button className={styles.logout} onClick={logout}>
          Log out
        </button>
      </header>

      <Outlet />
    </div>
  );
}

export { AppLayout };

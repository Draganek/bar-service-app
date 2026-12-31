import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import style from "./Menu.module.css";

function Menu() {
  const [auth] = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navRef = useRef(null);
  const toggleRef = useRef(null);
  const closeMenu = () => setMenuOpen(false);
  const accountLinks = auth
    ? [
        { to: "/bills", label: "Rachunki" },
        ...(auth.perm && Number(auth.perm) > 0
          ? [{ to: "/services", label: "Usługi" }]
          : []),
        { to: "/profil", label: "Mój profil" },
      ]
    : [
        { to: "/rejestracja", label: "Rejestracja" },
        { to: "/zaloguj", label: "Zaloguj", login: true },
      ];

  useLayoutEffect(() => {
    const updateScrollbarWidth = () => {
      if (navRef.current) {
        const scrollbarWidth =
          window.innerWidth - document.documentElement.clientWidth;
        navRef.current.style.setProperty(
          "--scrollbar-width",
          `${scrollbarWidth}px`
        );
      }
    };

    updateScrollbarWidth();
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateScrollbarWidth);
    if (resizeObserver) {
      resizeObserver.observe(document.body);
    }
    window.addEventListener("resize", updateScrollbarWidth);

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener("resize", updateScrollbarWidth);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        if (toggleRef.current) {
          toggleRef.current.focus();
        }
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <nav
      ref={navRef}
      className={style.menuContainer}
      aria-label="Nawigacja główna"
    >
      <div className={style.primaryNav}>
        <NavLink
          to="/"
          exact
          className={style.brand}
          activeClassName={style.brandActive}
          aria-label="Dragan Bar — strona główna"
        >
          <span className={style.brandMark} aria-hidden="true">
            D
          </span>
          <span className={style.brandName}>Dragan Bar</span>
        </NavLink>

        <NavLink
          to="/drinks"
          className={style.menuLink}
          activeClassName={style.menuLinkActive}
        >
          <span className={style.menuLinkLabel}>Drinki</span>
        </NavLink>
      </div>

      <div className={style.desktopLinks}>
        {accountLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={`${style.menuLink} ${link.login ? style.loginLink : ""}`}
            activeClassName={style.menuLinkActive}
          >
            <span className={style.menuLinkLabel}>{link.label}</span>
          </NavLink>
        ))}
      </div>

      <div className={style.accountMenu} ref={menuRef}>
        <button
          type="button"
          ref={toggleRef}
          className={`${style.menuToggle} ${
            menuOpen ? style.menuToggleOpen : ""
          }`}
          aria-expanded={menuOpen}
          aria-controls="account-navigation"
          aria-label={
            menuOpen ? "Zamknij dodatkowe menu" : "Otwórz dodatkowe menu"
          }
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span>Więcej</span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 4.5h10M3 8h10M3 11.5h10" />
          </svg>
        </button>

        <button
          type="button"
          className={`${style.backdrop} ${menuOpen ? style.backdropOpen : ""}`}
          aria-label="Zamknij menu"
          aria-hidden={!menuOpen}
          tabIndex={-1}
          onClick={closeMenu}
        />

        <div
          id="account-navigation"
          className={`${style.drawer} ${menuOpen ? style.drawerOpen : ""}`}
          aria-hidden={!menuOpen}
        >
          <div className={style.drawerHeader}>
            <div>
              <p className={style.drawerEyebrow}>DRAGAN BAR</p>
              <h2>Nawigacja</h2>
            </div>
            <button
              type="button"
              className={style.drawerClose}
              aria-label="Zamknij menu"
              onClick={closeMenu}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </button>
          </div>

          <div className={style.drawerLinks}>
            {accountLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={`${style.drawerLink} ${
                  link.login ? style.loginLink : ""
                }`}
                activeClassName={style.drawerLinkActive}
                onClick={closeMenu}
              >
                <span className={style.drawerLinkLabel}>{link.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Menu;

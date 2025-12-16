import { Link, useLocation } from "react-router-dom";
import { getOwner } from "../hooks/useProjects";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const owner = getOwner();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="container header__inner">
          <Link to="/" className="header__logo">
            {owner.name}
          </Link>
          <nav className="header__nav">
            <Link
              to="/"
              className={`header__link ${
                isActive("/") ? "header__link--active" : ""
              }`}
            >
              Home
            </Link>
            <Link
              to="/projects"
              className={`header__link ${
                isActive("/projects") ? "header__link--active" : ""
              }`}
            >
              Projects
            </Link>
          </nav>
        </div>
      </header>

      <main className="layout__main">{children}</main>

      <footer className="footer">
        <div className="container footer__inner">
          <span>
            © {new Date().getFullYear()} {owner.name}
          </span>
          <div className="footer__links">
            {owner.links.github && (
              <a
                href={owner.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__link"
              >
                GitHub
              </a>
            )}
            {owner.links.linkedin && (
              <a
                href={owner.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__link"
              >
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

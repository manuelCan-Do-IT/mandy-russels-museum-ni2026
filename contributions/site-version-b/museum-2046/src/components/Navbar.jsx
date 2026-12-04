import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    const links = [
        { name: 'Accueil', path: '/' },
        { name: 'Chronologie', path: '/timeline' },
        { name: 'Collections', path: '/collections' },
        { name: 'Inventeurs', path: '/inventors' },
        { name: 'Expositions', path: '/exhibitions' },
        { name: 'Défi du futur', path: '/future-challenge' },
        { name: 'Recherche', path: '/search' }
    ];

    return (
        <header className="museum-header">
            <nav className="navbar navbar-expand-lg container">

                <Link to="/" className="museum-logo" onClick={closeMenu}>
                    <div className="logo-icon">
                        <i className="bi bi-stars"></i>
                    </div>

                    <div className="logo-text">
                        <span>MUSEUM <strong>2046</strong></span>
                        <small>LE MUSÉE DES FUTURS POSSIBLES</small>
                    </div>
                </Link>

                <button
                    className="navbar-toggler museum-toggler"
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Ouvrir ou fermer le menu"
                    aria-expanded={menuOpen}
                >
                    <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
                </button>

                <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
                    <ul className="navbar-nav ms-auto align-items-lg-center">

                        {links.map((link) => (
                            <li className="nav-item" key={link.path}>
                                <NavLink
                                    to={link.path}
                                    end={link.path === '/'}
                                    onClick={closeMenu}
                                    className={({ isActive }) =>
                                        `nav-link museum-link ${isActive ? 'active' : ''}`
                                    }
                                >
                                    {link.name}
                                </NavLink>
                            </li>
                        ))}

                        <li className="nav-item ms-lg-3">
                            <Link
                                to="/guided-tour"
                                className="btn museum-explore-btn"
                                onClick={closeMenu}
                            >
                                Explorer le musée
                                <i className="bi bi-arrow-up-right ms-2"></i>
                            </Link>
                        </li>

                    </ul>
                </div>

            </nav>
        </header>
    );
}

export default Navbar;
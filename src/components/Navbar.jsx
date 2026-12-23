import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Radio, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };
  return (
    <header className="topbar">
      <Link to="/" className="topbar-brand">
        <span className="topbar-shield"><ShieldCheck size={18}/></span>
        <span className="topbar-live"><Radio size={13}/> LIVE</span>
        <span className="topbar-caption">Civic Routes <small>Smart Urban Issue &amp; Resolution Network</small></span>
      </Link>
      <div className="topbar-actions">
        <button className="icon-button" aria-label="Notifications"><Bell size={19}/><i/></button>
        {user ? (
          <>
            <span className="user-chip"><span className="avatar"><UserRound size={17}/></span><span>{user.name || 'Citizen'}</span></span>
            <button className="signout-button" onClick={handleLogout}>Sign Out <LogOut size={15}/></button>
          </>
        ) : <Link className="signout-button" to="/login">Sign In</Link>}
      </div>
    </header>
  );
}

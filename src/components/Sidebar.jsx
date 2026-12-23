import React from 'react';
import { NavLink } from 'react-router-dom';
import { Building2, LayoutDashboard, PlusCircle, FileText, MapPin, Settings, LogOut, HeartHandshake } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: user ? '/dashboard' : '/login', label: 'Report Issue', icon: PlusCircle },
    { to: '/', label: 'My Reports', icon: FileText },
    { to: '/', label: 'Track Status', icon: MapPin },
  ];
  return (
    <aside className="sidebar">
      <NavLink to="/" className="sidebar-brand">
        <span className="brand-mark"><Building2 size={31} /></span>
        <span className="brand-name">Civic<br/>Routes</span>
        <small>Smart Urban Issue &amp;<br/> Resolution Network</small>
      </NavLink>
      <nav className="sidebar-links">
        {links.map(({to,label,icon:Icon,end}) => (
          <NavLink key={label} to={to} end={end} className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Icon size={19}/><span>{label}</span>
          </NavLink>
        ))}
        <a className="sidebar-link" href="#settings" onClick={(e)=>e.preventDefault()}><Settings size={19}/><span>Settings</span></a>
        {user && <button className="sidebar-link sidebar-logout" onClick={logout}><LogOut size={19}/><span>Logout</span></button>}
      </nav>
      <div className="sidebar-art">
        <div className="city-art"><Building2 size={56}/><Building2 size={38}/><Building2 size={47}/></div>
        <p>Together for a<br/>Cleaner City <HeartHandshake size={15}/></p>
      </div>
    </aside>
  );
}

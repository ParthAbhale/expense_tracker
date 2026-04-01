import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { FiPieChart, FiList, FiPlusCircle, FiTarget, FiTrendingUp } from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar glass-panel">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          <FiTrendingUp className="brand-icon" />
          <span>FinAnalytics</span>
        </Link>
        <ul className="nav-links">
          <li>
            <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <FiPieChart /> Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/transactions" end className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <FiList /> Transactions
            </NavLink>
          </li>
          <li>
            <NavLink to="/transactions/new" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <FiPlusCircle /> Add Transaction
            </NavLink>
          </li>
          <li>
            <NavLink to="/budget" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <FiTarget /> Budget
            </NavLink>
          </li>
          <li>
            <NavLink to="/analytics" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <FiTrendingUp /> Analytics
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;

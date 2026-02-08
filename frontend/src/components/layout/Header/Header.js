import React, { useState } from "react";
import "./Header.css";

const Header = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* TOP HEADER */}
      <div className="topbar">
        <h2 className="brand">ECOMMERCE.</h2>

        <div className="burger" onClick={() => setOpen(true)}>
          ☰
        </div>
      </div>

      {/* OVERLAY MENU */}
      {open && (
        <div className="overlay">
          <div className="close" onClick={() => setOpen(false)}>
            ✕
          </div>

          <div className="overlay-menu">
            <a href="/">Home</a>
            <a href="/products">Product</a>
            <a href="/contact">Contact</a>
            <a href="/about">About</a>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;

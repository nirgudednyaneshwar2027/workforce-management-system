
import React from "react";
import { useSelector } from "react-redux";
import { Spinner } from "react-bootstrap";
import "./GlobalLoader.css";

const GlobalLoader = () => {
  const loadingCount = useSelector(
    (state) => state.loader.loadingCount
  );

  if (loadingCount === 0) {
    return null;
  }

  return (
    <div className="global-loader-overlay">
      <div className="global-loader-content">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 mb-0">Please wait...</p>
      </div>
    </div>
  );
};

export default GlobalLoader;

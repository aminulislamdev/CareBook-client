"use client";

import { ToastContainer } from "react-toastify";

/** Single toast host for the whole app (auth pages used to mount their own). */
export function ToastHost() {
  return <ToastContainer position="top-center" autoClose={3000} />;
}

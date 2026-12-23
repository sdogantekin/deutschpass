import { Outlet } from "react-router";
import { StorageNotice } from "../components/storage-notice";

export default function B1Layout() {
  return (
    <>
      <StorageNotice />
      <Outlet />
    </>
  );
}

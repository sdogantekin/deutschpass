import { Outlet } from "react-router";
import { StorageNotice } from "../components/storage-notice";

export default function TestLayout() {
  return (
    <>
      <StorageNotice />
      <Outlet />
    </>
  );
}

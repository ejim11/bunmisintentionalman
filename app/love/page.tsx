import { redirect } from "next/navigation";

// The love letter now lives at the home page; keep old /love links working.
export default function LovePage() {
  redirect("/");
}

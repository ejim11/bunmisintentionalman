import type { Metadata } from "next";
import { Birthday } from "../birthday";

export const metadata: Metadata = {
  title: "The Case File · Happy Birthday, Bunmi 🎉",
  description:
    "The case for why I deserve to be your favourite person. Thoroughly researched, completely unbiased.",
};

export default function CasePage() {
  return <Birthday />;
}

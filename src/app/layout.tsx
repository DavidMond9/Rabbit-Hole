import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rabbit Hole — A little curiosity goes a long way",
  description: "Follow a thought. Connect the dots. Make a map of the things that fascinate you, then share it with the world.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

import Link from "next/link";
import { Logo } from "@/components/shared";

export default function NotFound() {
  return (
    <main className="map-loading">
      <Logo />
      <h1>This trail ends here.</h1>
      <p>We couldn’t find that page.</p>
      <Link className="button dark" href="/">
        Explore maps
      </Link>
    </main>
  );
}

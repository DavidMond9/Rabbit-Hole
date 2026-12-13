"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="map-loading">
      <h1>We lost the trail.</h1>
      <p role="alert">This view couldn’t load. Try again or return to your maps.</p>
      <button className="button dark" onClick={retry}>
        Try again
      </button>
      <Link className="button subtle" href="/?scope=mine">
        My maps
      </Link>
    </main>
  );
}

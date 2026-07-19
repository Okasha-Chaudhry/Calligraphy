import { useEffect } from "react";

/** Sets the browser tab title for the page currently mounted; reverts to the site default on unmount. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} — Khadija`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}

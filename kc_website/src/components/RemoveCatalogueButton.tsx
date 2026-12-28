"use client";

// Asks the admin to confirm before every cracker is removed.
export default function RemoveCatalogueButton() {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm("Remove all crackers from the catalogue? The site will show Coming Soon again.")) {
          e.preventDefault();
        }
      }}
      className="rounded bg-red-700 px-4 py-2 text-sm text-white"
    >
      Remove catalogue
    </button>
  );
}

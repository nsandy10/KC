"use client";

// Asks the admin to confirm before the form is submitted.
export default function RemovePlanButton() {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm("Remove this plan from the member's dashboard? Their payment records are kept.")) {
          e.preventDefault();
        }
      }}
      className="rounded bg-red-700 px-4 py-2 text-sm text-white"
    >
      Remove plan
    </button>
  );
}

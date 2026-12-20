"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { cancelTour, publishTour } from "./actions";

export function PublishTourButton({ tourId }: { tourId: string }) {
  const [state, action] = useActionState(publishTour, null);
  return (
    <form action={action}>
      <input type="hidden" name="tourId" value={tourId} />
      <SubmitButton className="btn btn-primary btn-sm" pendingText="در حال انتشار…">
        انتشار
      </SubmitButton>
      {state?.error && (
        <p className="error-text" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}

/** Two-step inline confirm, same pattern as booking cancellation. */
export function CancelTourButton({ tourId, activeBookings }: { tourId: string; activeBookings: number }) {
  const [asking, setAsking] = useState(false);
  const [state, action] = useActionState(cancelTour, null);
  return (
    <form action={action} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <input type="hidden" name="tourId" value={tourId} />
      {asking && (
        <span>
          {activeBookings > 0
            ? `${activeBookings.toLocaleString("fa-IR")} رزرو فعال هم لغو می‌شود. ادامه می‌دهید؟`
            : "تور لغو شود؟"}
        </span>
      )}
      <SubmitButton
        className="btn btn-danger btn-sm"
        pendingText="در حال لغو…"
        onClick={(e) => {
          if (!asking) {
            e.preventDefault();
            setAsking(true);
          }
        }}
      >
        {asking ? "بله، لغو شود" : "لغو تور"}
      </SubmitButton>
      {asking && (
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setAsking(false)}>
          نه
        </button>
      )}
      {state?.error && (
        <p className="error-text" role="alert" style={{ width: "100%" }}>
          {state.error}
        </p>
      )}
    </form>
  );
}

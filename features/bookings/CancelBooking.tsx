"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { cancelBooking } from "./actions";

/**
 * Two-step cancel in one always-rendered form: with JS the first click only asks for
 * confirmation inline (no modal); without JS the button submits directly.
 */
export function CancelBooking({ bookingId }: { bookingId: string }) {
  const [asking, setAsking] = useState(false);
  const [state, action] = useActionState(cancelBooking, null);

  return (
    <form action={action} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <input type="hidden" name="bookingId" value={bookingId} />
      {asking && <span>رزرو لغو شود؟</span>}
      <SubmitButton
        className="btn btn-danger"
        pendingText="در حال لغو…"
        onClick={(e) => {
          if (!asking) {
            e.preventDefault();
            setAsking(true);
          }
        }}
      >
        {asking ? "بله، لغو شود" : "لغو رزرو"}
      </SubmitButton>
      {asking && (
        <button type="button" className="btn btn-quiet" onClick={() => setAsking(false)}>
          نه
        </button>
      )}
      {state?.error && (
        <p className="alert is-error" role="alert" style={{ width: "100%" }}>
          {state.error}
        </p>
      )}
    </form>
  );
}

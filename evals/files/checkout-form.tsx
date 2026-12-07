// Fixture for eval 3 (audit). Contains deliberate defects: do not "fix" this file.
import { useState } from "react";

export function CheckoutForm({ total }: { total: number }) {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSuccess(true); // shown before the request resolves
    try {
      await fetch("/api/orders", { method: "POST", body: data });
    } catch {
      setError("Error");
      e.currentTarget.reset();
    }
  }

  return (
    <div style={{ padding: 13 }}>
      <h3>Checkout</h3>
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Full name" />
        <input name="email" placeholder="Email" />
        <input name="card" placeholder="Card number" />
        <div style={{ display: "flex", gap: 6 }}>
          <input name="exp" placeholder="MM/YY" />
          <input name="cvc" placeholder="CVC" />
        </div>
        <p style={{ color: "#9ca3af", fontSize: 12 }}>Your card will be charged {total} EUR.</p>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <div onClick={() => history.back()} style={{ fontSize: 12, cursor: "pointer" }}>Cancel</div>
        <button type="submit" style={{ background: "linear-gradient(90deg,#6366f1,#ec4899)", color: "#fff", padding: "6px 10px" }}>
          Submit
        </button>
      </form>
      {success && <div className="toast">Order confirmed!</div>}
    </div>
  );
}

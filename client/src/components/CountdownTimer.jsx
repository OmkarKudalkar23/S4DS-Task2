import React, { useEffect, useRef, useState } from "react";

// Work out how much time is left until the deadline
const getTimeRemaining = (deadline) => {
  const total = new Date(deadline).getTime() - new Date().getTime();
  if (total <= 0) return null;

  return {
    days: Math.floor(total / (1000 * 60 * 60 * 24)),
    hours: Math.floor((total / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((total / (1000 * 60)) % 60),
    seconds: Math.floor((total / 1000) % 60)
  };
};

const CountdownTimer = ({ deadline, onExpire }) => {
  const [timeLeft, setTimeLeft] = useState(() =>
    deadline ? getTimeRemaining(deadline) : null
  );

  // Keep the latest onExpire without restarting the interval every render
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!deadline) return;

    const tick = () => {
      const remaining = getTimeRemaining(deadline);
      setTimeLeft(remaining);
      if (!remaining && onExpireRef.current) {
        onExpireRef.current();
      }
    };

    tick();
    const intervalId = setInterval(tick, 1000);

    // Cleanup: stop the timer when the component goes away
    return () => clearInterval(intervalId);
  }, [deadline]);

  if (!deadline) {
    return (
      <div className="text-muted" style={{ textAlign: "center", marginBottom: "20px" }}>
        No submission deadline has been set for this hackathon.
      </div>
    );
  }

  if (!timeLeft) {
    return (
      <div
        className="alert-error"
        style={{ textAlign: "center", fontWeight: "bold", marginBottom: "20px" }}
      >
        Submissions are closed. The deadline has passed.
      </div>
    );
  }

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <div
      style={{
        textAlign: "center",
        marginBottom: "25px",
        padding: "14px",
        borderRadius: "8px",
        background: "#f1f5f9",
        border: "1px solid #e2e8f0"
      }}
    >
      <div className="text-muted" style={{ fontSize: "0.85rem", marginBottom: "6px" }}>
        Time left to submit
      </div>
      <div style={{ fontSize: "1.6rem", fontWeight: "bold", letterSpacing: "1px" }}>
        {timeLeft.days}d : {pad(timeLeft.hours)}h : {pad(timeLeft.minutes)}m :{" "}
        {pad(timeLeft.seconds)}s
      </div>
      <div className="text-muted" style={{ fontSize: "0.8rem", marginTop: "6px" }}>
        Deadline: {new Date(deadline).toLocaleString()}
      </div>
    </div>
  );
};

export default CountdownTimer;
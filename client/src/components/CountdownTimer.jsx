import React, { useState, useEffect } from "react";

const CountdownTimer = ({ deadline, compact = false }) => {
  const [timeLeft, setTimeLeft] = useState(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!deadline) {
      setTimeLeft(null);
      setIsExpired(false);
      return;
    }

    const calculateTimeLeft = () => {
      const targetTime = new Date(deadline).getTime();
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (isNaN(targetTime)) {
        setTimeLeft(null);
        return;
      }

      if (difference <= 0) {
        setIsExpired(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setIsExpired(false);
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  if (!deadline) {
    return <span className="timer-badge timer-none">No Deadline Configured</span>;
  }

  if (isExpired) {
    return (
      <span className="timer-badge timer-expired">
        ⛔ Submissions Closed
      </span>
    );
  }

  if (!timeLeft) return null;

  const pad = (num) => String(num).padStart(2, "0");

  if (compact) {
    return (
      <span className="timer-badge timer-active">
        ⏱️ {timeLeft.days > 0 ? `${timeLeft.days}d ` : ""}
        {pad(timeLeft.hours)}h {pad(timeLeft.minutes)}m {pad(timeLeft.seconds)}s left
      </span>
    );
  }

  return (
    <div className="countdown-container">
      <div className="countdown-header">⏱️ Submission Deadline Countdown</div>
      <div className="countdown-timer">
        {timeLeft.days > 0 && (
          <div className="timer-block">
            <span className="timer-number">{timeLeft.days}</span>
            <span className="timer-label">Days</span>
          </div>
        )}
        <div className="timer-block">
          <span className="timer-number">{pad(timeLeft.hours)}</span>
          <span className="timer-label">Hours</span>
        </div>
        <div className="timer-block">
          <span className="timer-number">{pad(timeLeft.minutes)}</span>
          <span className="timer-label">Mins</span>
        </div>
        <div className="timer-block">
          <span className="timer-number">{pad(timeLeft.seconds)}</span>
          <span className="timer-label">Secs</span>
        </div>
      </div>
      <div className="countdown-deadline-text">
        Closes on: {new Date(deadline).toLocaleString()}
      </div>
    </div>
  );
};

export default CountdownTimer;

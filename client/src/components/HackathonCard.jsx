import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const HackathonCard = ({ hackathon }) => {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const updateCountdown = () => {
      const difference =
        new Date(hackathon.submissionDeadline) - new Date();

      if (difference <= 0) {
        setTimeLeft("Submissions Closed");
        return;
      }

      const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
      );

      const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
      );

      const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
      );

      const seconds = Math.floor(
        (difference / 1000) % 60
      );

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [hackathon.submissionDeadline]);

  return (
    <div className="card">
      <div>
        {/* Countdown */}
        <div
          style={{
            backgroundColor: "#fffbf5",
            border: "1px solid #fde7c7",
            borderRadius: "6px",
            padding: "8px 12px",
            marginBottom: "16px"
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: "700",
              color: timeLeft === "Submissions Closed" ? "#a8a29e" : "#7c6f64",
              textTransform: "uppercase",
              marginBottom: "2px"
            }}
          >
            ⏱ Time Remaining
          </div>

          <div
          style={{
            fontSize: "14px",
            fontWeight: "700",
            color: timeLeft === "Submissions Closed" ? "#78716c" : "#b45309"
          }}
        >
          {timeLeft}
        </div>
        </div>

        <h3 className="card-title">{hackathon.title}</h3>

        <p className="card-description">{hackathon.description}</p>

        <p className="card-meta">
          <strong>Date:</strong> {hackathon.date}
        </p>

        <p className="card-meta">
          <strong>Submission Deadline:</strong>{" "}
          {new Date(hackathon.submissionDeadline).toLocaleString()}
        </p>

        <p className="card-meta">
          <strong>Location:</strong> {hackathon.location}
        </p>

        <p className="card-meta">
          <strong>Prize Pool:</strong> {hackathon.prizePool}
        </p>
      </div>

      <div style={{ marginTop: "15px" }}>
        <Link
          to={`/hackathon/${hackathon.id}`}
          className="btn btn-primary"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default HackathonCard;
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getHackathonById } from "../services/api";

const HackathonDetails = () => {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const data = await getHackathonById(id);
      setHackathon(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch hackathon details.");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hackathon?.submissionDeadline) return;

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
  }, [hackathon]);

  if (loading) return <div>Loading hackathon details...</div>;
  if (error) return <div className="alert-error">{error}</div>;
  if (!hackathon) return <div>Hackathon not found.</div>;

  const submissionsClosed =
    hackathon.submissionDeadline &&
    new Date() > new Date(hackathon.submissionDeadline);

  return (
    <div className="detail-container">

      {/* Countdown */}
      <div
        style={{
          backgroundColor: "#fff7ed",
          border: "1px solid #fed7aa",
          borderRadius: "8px",
          padding: "12px 15px",
          marginBottom: "20px"
        }}
      >
        <div
          style={{
            fontSize: "12px",
            fontWeight: "700",
            color: "#64748b",
            textTransform: "uppercase",
            marginBottom: "4px"
          }}
        >
          ⏱ Time Remaining
        </div>

        <div
          style={{
            fontSize: "18px",
            fontWeight: "700",
            color: submissionsClosed ? "#64748b" : "#dc2626"
          }}
        >
          {timeLeft}
        </div>
      </div>

      <h1 style={{ marginBottom: "10px" }}>
        {hackathon.title}
      </h1>

      <p className="text-muted" style={{ marginBottom: "20px" }}>
        📅 Date: {hackathon.date} | 📍 Venue: {hackathon.location} | 🏆 Prize Pool: {hackathon.prizePool}
      </p>

      <div className="detail-section">
        <h3>Submission Deadline</h3>
        <p>
          {new Date(hackathon.submissionDeadline).toLocaleString()}
        </p>
      </div>

      <div className="detail-section">
        <h3>Description</h3>
        <p>{hackathon.description}</p>
      </div>

      <div className="detail-section">
        <h3>Rules</h3>
        <p style={{ whiteSpace: "pre-line" }}>
          {hackathon.rules}
        </p>
      </div>

      <div className="detail-section">
        <h3>Timeline</h3>
        <p>{hackathon.timeline}</p>
      </div>

      <div className="detail-section">
        <h3>Prize</h3>
        <p>{hackathon.prizePool}</p>
      </div>

      <div className="detail-section">
        <h3>Venue</h3>
        <p>{hackathon.location}</p>
      </div>

      <div
        style={{
          marginTop: "30px",
          borderTop: "1px solid #e2e8f0",
          paddingTop: "20px"
        }}
      >
        {submissionsClosed ? (
          <button
            className="btn btn-secondary"
            disabled
            style={{
              fontSize: "1rem",
              padding: "10px 20px",
              cursor: "not-allowed"
            }}
          >
            Submissions Closed
          </button>
        ) : (
          <Link
            to={`/submit/${hackathon.id}`}
            className="btn btn-primary"
            style={{
              fontSize: "1rem",
              padding: "10px 20px"
            }}
          >
            Submit Project
          </Link>
        )}
      </div>

    </div>
  );
};

export default HackathonDetails;
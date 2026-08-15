import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getHackathonById } from "../services/api";

const HackathonDetails = () => {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    fetchDetails();
  }, [id]);

  // Function to calculate time left until deadline
  const calculateTimeLeft = (targetDate) => {
    if (!targetDate) return null;
    const difference = new Date(targetDate).getTime() - new Date().getTime();
    if (isNaN(difference)) return null;

    if (difference <= 0) {
      return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    return {
      total: difference,
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      seconds: Math.floor((difference / 1000) % 60)
    };
  };

  useEffect(() => {
    if (!hackathon) return;
    const targetDate = hackathon.deadline || hackathon.date;
    setTimeLeft(calculateTimeLeft(targetDate));

    const timer = setInterval(() => {
      const remaining = calculateTimeLeft(targetDate);
      setTimeLeft(remaining);
      if (remaining && remaining.total <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [hackathon]);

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

  if (loading) return <div>Loading hackathon details...</div>;
  if (error) return <div className="alert-error">{error}</div>;
  if (!hackathon) return <div>Hackathon not found.</div>;

  const isExpired = timeLeft && timeLeft.total <= 0;

  return (
    <div className="detail-container">
      <h1 style={{ marginBottom: "10px" }}>{hackathon.title}</h1>
      <p className="text-muted" style={{ marginBottom: "20px" }}>
        📅 Date: {hackathon.date} | 📍 Venue: {hackathon.location} | 🏆 Prize Pool: {hackathon.prizePool}
      </p>

      {/* Live Countdown Timer Banner */}
      {timeLeft && (
        <div
          style={{
            padding: "14px",
            marginBottom: "24px",
            borderRadius: "8px",
            textAlign: "center",
            fontWeight: "bold",
            fontSize: "1.1rem",
            backgroundColor: isExpired ? "#fee2e2" : "#e0f2fe",
            color: isExpired ? "#b91c1c" : "#0369a1",
            border: isExpired ? "1px solid #f87171" : "1px solid #7dd3fc"
          }}
        >
          {isExpired ? (
            <span>🚫 Submissions Closed: The deadline has passed.</span>
          ) : (
            <span>
              ⏳ Submission Deadline Ends In: {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
            </span>
          )}
        </div>
      )}

      <div className="detail-section">
        <h3>Description</h3>
        <p>{hackathon.description}</p>
      </div>

      <div className="detail-section">
        <h3>Rules</h3>
        <p style={{ whiteSpace: "pre-line" }}>{hackathon.rules}</p>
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

      <div style={{ marginTop: "30px", borderTop: "1px solid #e2e8f0", paddingTop: "20px" }}>
        {isExpired ? (
          <button
            className="btn btn-secondary"
            disabled
            style={{
              fontSize: "1rem",
              padding: "10px 20px",
              cursor: "not-allowed",
              opacity: 0.6
            }}
          >
            Submissions Closed
          </button>
        ) : (
          <Link
            to={`/submit/${hackathon.id}`}
            className="btn btn-primary"
            style={{ fontSize: "1rem", padding: "10px 20px", display: "inline-block" }}
          >
            Submit Project
          </Link>
        )}
      </div>
    </div>
  );
};

export default HackathonDetails;
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getHackathonById } from "../services/api";

const formatDeadline = (isoString) => {
  if (!isoString) return null;
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
};

const HackathonDetails = () => {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) return <div>Loading hackathon details...</div>;
  if (error) return <div className="alert-error">{error}</div>;
  if (!hackathon) return <div>Hackathon not found.</div>;

  const formattedDeadline = formatDeadline(hackathon.deadline);
  const isClosed = hackathon.deadline && new Date() > new Date(hackathon.deadline);

  return (
    <div className="detail-container">
      <h1 style={{ marginBottom: "10px" }}>{hackathon.title}</h1>
      <p className="text-muted" style={{ marginBottom: "20px" }}>
        📅 Date: {hackathon.date} | 📍 Venue: {hackathon.location} | 🏆 Prize Pool: {hackathon.prizePool}
      </p>

      {formattedDeadline ? (
        <div className="detail-section" style={{ backgroundColor: "#f8fafc", padding: "15px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
          <h3 style={{ margin: 0, color: "#475569" }}>Submission Deadline:</h3>
          <p style={{ fontSize: "1.1rem", fontWeight: "600", marginTop: "4px", marginBottom: "8px", color: "#0f172a" }}>
            {formattedDeadline}
          </p>
          {isClosed ? (
            <div style={{ color: "#dc2626", fontWeight: "bold" }}>
              Submissions Closed — The submission deadline has passed.
            </div>
          ) : (
            <div style={{ color: "#16a34a", fontWeight: "bold" }}>
              Submissions are open.
            </div>
          )}
        </div>
      ) : (
        <div className="detail-section" style={{ backgroundColor: "#f8fafc", padding: "15px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
          <h3 style={{ margin: 0, color: "#475569" }}>Submission Deadline:</h3>
          <p style={{ fontSize: "1rem", fontWeight: "500", marginTop: "4px", color: "#64748b" }}>
            No deadline configured (Submissions Open)
          </p>
        </div>
      )}

      <div className="detail-section">
        <h3>Description</h3>
        <p>{hackathon.description}</p>
      </div>

      <div className="detail-section">
        <h3>Rules</h3>
        <p style={{ whitespace: "pre-line" }}>{hackathon.rules}</p>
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
        {isClosed ? (
          <div>
            <button className="btn btn-secondary" disabled style={{ fontSize: "1rem", padding: "10px 20px", cursor: "not-allowed" }}>
              Submissions Closed
            </button>
            <p className="text-muted" style={{ marginTop: "8px", fontSize: "0.9rem" }}>
              The submission deadline has passed.
            </p>
          </div>
        ) : (
          <Link to={`/submit/${hackathon.id}`} className="btn btn-primary" style={{ fontSize: "1rem", padding: "10px 20px" }}>
            Submit Project
          </Link>
        )}
      </div>
    </div>
  );
};

export default HackathonDetails;

import React from "react";
import { Link } from "react-router-dom";

const formatDeadline = (isoString) => {
  if (!isoString) return null;
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
};

const HackathonCard = ({ hackathon }) => {
  const formattedDeadline = formatDeadline(hackathon.deadline);
  const isClosed = hackathon.deadline && new Date() > new Date(hackathon.deadline);

  return (
    <div className="card">
      <div>
        <h3 className="card-title">{hackathon.title}</h3>
        <p className="card-description">{hackathon.description}</p>
        <p className="card-meta">
          <strong>Date:</strong> {hackathon.date}
        </p>
        {formattedDeadline && (
          <p className="card-meta">
            <strong>Deadline:</strong> {formattedDeadline}{" "}
            {isClosed ? (
              <span style={{ color: "#dc2626", fontWeight: "bold", fontSize: "0.8rem" }}>(Closed)</span>
            ) : (
              <span style={{ color: "#16a34a", fontWeight: "bold", fontSize: "0.8rem" }}>(Open)</span>
            )}
          </p>
        )}
        <p className="card-meta">
          <strong>Location:</strong> {hackathon.location}
        </p>
        <p className="card-meta">
          <strong>Prize Pool:</strong> {hackathon.prizePool}
        </p>
      </div>
      <div style={{ marginTop: "15px" }}>
        <Link to={`/hackathon/${hackathon.id}`} className="btn btn-primary">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default HackathonCard;

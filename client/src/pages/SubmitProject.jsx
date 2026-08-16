import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getHackathonById } from "../services/api";
import SubmissionForm from "../components/SubmissionForm";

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

const SubmitProject = () => {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHackathon();
  }, [id]);

  const fetchHackathon = async () => {
    try {
      setLoading(true);
      const data = await getHackathonById(id);
      setHackathon(data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  const isClosed = hackathon && hackathon.deadline && new Date() > new Date(hackathon.deadline);
  const formattedDeadline = hackathon ? formatDeadline(hackathon.deadline) : null;

  return (
    <div>
      <h2 style={{ textAlign: "center", marginBottom: "5px" }}>
        Submit Project for {hackathon ? hackathon.title : `Hackathon #${id}`}
      </h2>
      <p className="text-muted" style={{ textAlign: "center", marginBottom: "15px" }}>
        Enter your team details and repository link below.
      </p>

      {formattedDeadline && (
        <p style={{ textAlign: "center", marginBottom: "25px", fontSize: "0.95rem" }}>
          <strong>Submission Deadline:</strong> {formattedDeadline}
        </p>
      )}

      {isClosed ? (
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <div className="alert-error" style={{ fontSize: "1.1rem", fontWeight: "bold", padding: "20px" }}>
            Submissions Closed — The submission deadline has passed.
          </div>
          <div style={{ marginTop: "20px" }}>
            <Link to={`/hackathon/${id}`} className="btn btn-primary" style={{ marginRight: "10px" }}>
              Back to Hackathon Details
            </Link>
            <Link to="/" className="btn btn-secondary">
              Home
            </Link>
          </div>
        </div>
      ) : submitted ? (
        <div style={{ textAlign: "center", marginTop: "30px" }}>
          <div className="alert-success" style={{ fontSize: "1.2rem", fontWeight: "bold", padding: "20px" }}>
            Submission Successful
          </div>
          <div style={{ marginTop: "20px" }}>
            <Link to="/" className="btn btn-primary" style={{ marginRight: "10px" }}>
              Back to Hackathons
            </Link>
            <Link to={`/hackathon/${id}`} className="btn btn-secondary">
              View Hackathon Details
            </Link>
          </div>
        </div>
      ) : (
        <SubmissionForm hackathonId={id} onSubmitSuccess={() => setSubmitted(true)} isClosed={isClosed} />
      )}
    </div>
  );
};

export default SubmitProject;

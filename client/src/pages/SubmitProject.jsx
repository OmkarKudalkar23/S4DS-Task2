import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getHackathonById } from "../services/api";
import SubmissionForm from "../components/SubmissionForm";

const SubmitProject = () => {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    fetchHackathon();
  }, [id]);

  useEffect(() => {
    if (!hackathon?.submissionDeadline) {
      setTimeLeft(null);
      return;
    }

    const calculateTimeLeft = () => {
      const deadlineTime = new Date(hackathon.submissionDeadline).getTime();
      if (isNaN(deadlineTime)) return null;

      const diff = deadlineTime - Date.now();
      if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isClosed: true };
      }

      return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isClosed: false
      };
    };

    const initial = calculateTimeLeft();
    setTimeLeft(initial);

    if (initial && initial.isClosed) return;

    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      if (remaining && remaining.isClosed) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [hackathon?.submissionDeadline]);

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

  const isClosed = timeLeft?.isClosed || false;
  const deadlineFormatted = hackathon?.submissionDeadline
    ? new Date(hackathon.submissionDeadline).toLocaleString()
    : null;

  return (
    <div>
      <h2 style={{ textAlign: "center", marginBottom: "5px" }}>
        Submit Project for {hackathon ? hackathon.title : `Hackathon #${id}`}
      </h2>
      <p className="text-muted" style={{ textAlign: "center", marginBottom: "15px" }}>
        Enter your team details and repository link below.
      </p>

      {deadlineFormatted && (
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <p style={{ fontWeight: "600", fontSize: "0.95rem", color: "#475569" }}>
            Submission Deadline: <span style={{ color: "#0f172a" }}>{deadlineFormatted}</span>
          </p>

          {isClosed ? (
            <div className="alert-error" style={{ display: "inline-block", marginTop: "10px", fontWeight: "bold" }}>
              Submissions Closed
            </div>
          ) : (
            timeLeft && (
              <div
                style={{
                  display: "inline-block",
                  marginTop: "8px",
                  padding: "6px 14px",
                  backgroundColor: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "4px",
                  color: "#1e40af",
                  fontWeight: "bold",
                  fontSize: "0.95rem"
                }}
              >
                Time Remaining: {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
              </div>
            )
          )}
        </div>
      )}

      {submitted ? (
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
        <SubmissionForm hackathonId={id} isClosed={isClosed} onSubmitSuccess={() => setSubmitted(true)} />
      )}
    </div>
  );
};

export default SubmitProject;

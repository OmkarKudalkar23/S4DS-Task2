import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { getHackathonById, getDeadline } from "../services/api";
import SubmissionForm from "../components/SubmissionForm";
import CountdownTimer from "../components/CountdownTimer";

const SubmitProject = () => {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [deadline, setDeadline] = useState(null);
  const [isClosed, setIsClosed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [hackathonData, deadlineData] = await Promise.all([
        getHackathonById(id),
        getDeadline(id)
      ]);
      setHackathon(hackathonData);
      setDeadline(deadlineData.submissionDeadline);
      setIsClosed(deadlineData.isClosed);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  // Called by the timer the moment it reaches zero
  const handleExpire = useCallback(() => {
    setIsClosed(true);
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2 style={{ textAlign: "center", marginBottom: "5px" }}>
        Submit Project for {hackathon ? hackathon.title : `Hackathon #${id}`}
      </h2>
      <p className="text-muted" style={{ textAlign: "center", marginBottom: "25px" }}>
        Enter your team details and repository link below.
      </p>

      {!submitted && !isClosed && <CountdownTimer deadline={deadline} onExpire={handleExpire} />}

      {submitted ? (
        <div style={{ textAlign: "center", marginTop: "30px" }}>
          <div
            className="alert-success"
            style={{ fontSize: "1.2rem", fontWeight: "bold", padding: "20px" }}
          >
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
      ) : isClosed ? (
        <div style={{ textAlign: "center", marginTop: "10px" }}>
          <div className="alert-error" style={{ padding: "20px", fontWeight: "bold" }}>
            Submissions are closed for this hackathon.
          </div>
          <p className="text-muted" style={{ marginTop: "12px" }}>
            The submission deadline has passed, so new projects can no longer be accepted.
          </p>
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
        <SubmissionForm hackathonId={id} onSubmitSuccess={() => setSubmitted(true)} />
      )}
    </div>
  );
};

export default SubmitProject;
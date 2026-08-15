import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getHackathonById } from "../services/api";
import SubmissionForm from "../components/SubmissionForm";
import Countdown from "../components/Countdown";

const SubmitProject = () => {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);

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

  const deadline = hackathon ? `${hackathon.date}T23:59:59` : null;

  return (
    <div>
      <h2 style={{ textAlign: "center", marginBottom: "5px" }}>
        Submit Project for {hackathon ? hackathon.title : `Hackathon #${id}`}
      </h2>
      <p className="text-muted" style={{ textAlign: "center", marginBottom: "25px" }}>
        Enter your team details and repository link below.
      </p>

      {deadline && <Countdown deadline={deadline} onExpire={() => setExpired(true)} />}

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
      ) : expired ? (
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <Link to="/" className="btn btn-primary">Back to Hackathons</Link>
        </div>
      ) : (
        <SubmissionForm hackathonId={id} onSubmitSuccess={() => setSubmitted(true)} />
      )}
    </div>
  );
};

export default SubmitProject;
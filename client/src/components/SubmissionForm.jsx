import React, { useState, useEffect } from "react";
import { submitProject } from "../services/api";

const SubmissionForm = ({ hackathonId, deadline, onSubmitSuccess }) => {
  const [formData, setFormData] = useState({
    teamName: "",
    projectName: "",
    githubUrl: "",
    demoUrl: "",
    description: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Helper to calculate time left
  const calculateTimeLeft = () => {
    if (!deadline) return null;
    const difference = new Date(deadline).getTime() - new Date().getTime();
    if (difference <= 0) {
      return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    return {
      total: difference,
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60)
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());
  const isExpired = timeLeft && timeLeft.total <= 0;

  useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      if (remaining && remaining.total <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isExpired) {
      setError("Submission deadline has passed. Submissions are closed.");
      return;
    }

    if (!formData.teamName || !formData.projectName || !formData.githubUrl || !formData.description) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setLoading(true);
      await submitProject({
        hackathonId,
        ...formData
      });
      setLoading(false);
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || "Failed to submit project. Please try again.");
    }
  };

  return (
    <form className="form-container" onSubmit={handleSubmit}>
      {/* Live Countdown Timer Banner */}
      {deadline && (
        <div
          style={{
            padding: "12px",
            marginBottom: "16px",
            borderRadius: "6px",
            textAlign: "center",
            fontWeight: "bold",
            backgroundColor: isExpired ? "#fee2e2" : "#e0f2fe",
            color: isExpired ? "#b91c1c" : "#0369a1",
            border: isExpired ? "1px solid #f87171" : "1px solid #7dd3fc"
          }}
        >
          {isExpired ? (
            <span>🚫 Submissions Closed: Deadline has passed.</span>
          ) : (
            <span>
              ⏳ Time Left: {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
            </span>
          )}
        </div>
      )}

      {error && <div className="alert-error">{error}</div>}

      <div className="form-group">
        <label htmlFor="teamName">Team Name *</label>
        <input
          type="text"
          id="teamName"
          name="teamName"
          value={formData.teamName}
          onChange={handleChange}
          placeholder="e.g. Code Ninjas"
          disabled={isExpired}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="projectName">Project Name *</label>
        <input
          type="text"
          id="projectName"
          name="projectName"
          value={formData.projectName}
          onChange={handleChange}
          placeholder="e.g. Smart Energy Dashboard"
          disabled={isExpired}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="githubUrl">GitHub Repository Link *</label>
        <input
          type="url"
          id="githubUrl"
          name="githubUrl"
          value={formData.githubUrl}
          onChange={handleChange}
          placeholder="https://github.com/username/project"
          disabled={isExpired}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="demoUrl">Demo Video Link</label>
        <input
          type="url"
          id="demoUrl"
          name="demoUrl"
          value={formData.demoUrl}
          onChange={handleChange}
          placeholder="https://youtube.com/watch?v=..."
          disabled={isExpired}
        />
      </div>

      <div className="form-group">
        <label htmlFor="description">Project Description *</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Briefly describe what your project does and technologies used..."
          disabled={isExpired}
          required
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading || isExpired}
        style={{
          width: "100%",
          cursor: isExpired ? "not-allowed" : "pointer",
          opacity: isExpired ? 0.6 : 1
        }}
      >
        {loading ? "Submitting..." : isExpired ? "Submissions Closed" : "Submit Project"}
      </button>
    </form>
  );
};

export default SubmissionForm;
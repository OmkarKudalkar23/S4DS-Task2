import React, { useEffect, useState } from "react";
import { getHackathons, updateHackathon, updateHackathonDeadline, deleteHackathon } from "../services/api";

const isoToDatetimeLocal = (isoString) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "";
  const pad = (num) => String(num).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatDeadlineDisplay = (isoString) => {
  if (!isoString) return "No deadline set";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "Invalid date";
  return d.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
};

const OrganizerDashboard = () => {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState(null);
  const [modalError, setModalError] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    rules: "",
    timeline: "",
    location: "",
    prizePool: "",
    deadline: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getHackathons();
      setHackathons(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch hackathons.");
      setLoading(false);
    }
  };

  const handleOpenEditModal = (hackathon) => {
    setEditingHackathon(hackathon);
    setModalError("");
    setFormData({
      title: hackathon.title || "",
      description: hackathon.description || "",
      date: hackathon.date || "",
      rules: hackathon.rules || "",
      timeline: hackathon.timeline || "",
      location: hackathon.location || "",
      prizePool: hackathon.prizePool || "",
      deadline: isoToDatetimeLocal(hackathon.deadline)
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingHackathon(null);
    setModalError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingHackathon) return;
    setModalError("");
    setSuccessMessage("");

    try {
      // 1. Update basic details
      const updatePayload = {
        title: formData.title,
        description: formData.description,
        date: formData.date,
        rules: formData.rules,
        timeline: formData.timeline,
        location: formData.location,
        prizePool: formData.prizePool
      };

      await updateHackathon(editingHackathon.id, updatePayload);

      // 2. If deadline provided, update deadline via dedicated deadline API endpoint
      if (formData.deadline) {
        const isoDeadline = new Date(formData.deadline).toISOString();
        await updateHackathonDeadline(editingHackathon.id, isoDeadline);
      }

      setSuccessMessage(`Hackathon #${editingHackathon.id} ("${formData.title}") updated successfully!`);
      handleCloseModal();
      fetchData();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Failed to update hackathon.";
      setModalError(errMsg);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this hackathon?")) {
      try {
        setSuccessMessage("");
        await deleteHackathon(id);
        setSuccessMessage(`Hackathon #${id} deleted successfully.`);
        fetchData();
      } catch (err) {
        alert("Failed to delete hackathon.");
      }
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <h2>Organizer Dashboard</h2>
        <p className="text-muted">Manage existing hackathons and configure submission deadlines.</p>
      </div>

      {successMessage && <div className="alert-success">{successMessage}</div>}
      {error && <div className="alert-error">{error}</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Date</th>
              <th>Submission Deadline</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {hackathons.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "#64748b" }}>
                  No hackathons found.
                </td>
              </tr>
            ) : (
              hackathons.map((h) => {
                const isPassed = h.deadline && new Date() > new Date(h.deadline);
                return (
                  <tr key={h.id}>
                    <td>#{h.id}</td>
                    <td>
                      <strong>{h.title}</strong>
                    </td>
                    <td>{h.date}</td>
                    <td>
                      <div>{formatDeadlineDisplay(h.deadline)}</div>
                      {h.deadline && (
                        <span
                          style={{
                            fontSize: "0.75rem",
                            fontWeight: "bold",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            backgroundColor: isPassed ? "#fee2e2" : "#dcfce7",
                            color: isPassed ? "#991b1b" : "#166534"
                          }}
                        >
                          {isPassed ? "Closed" : "Open"}
                        </span>
                      )}
                    </td>
                    <td>{h.location}</td>
                    <td>
                      <div className="btn-group">
                        <button onClick={() => handleOpenEditModal(h)} className="btn btn-secondary">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(h.id)} className="btn btn-danger">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {isModalOpen && editingHackathon && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Edit Hackathon #{editingHackathon.id}</h3>
            {modalError && <div className="alert-error" style={{ marginTop: "10px" }}>{modalError}</div>}
            <form onSubmit={handleSubmit} style={{ marginTop: "15px" }}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Submission Deadline</label>
                <input
                  type="datetime-local"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleInputChange}
                />
                <small className="text-muted" style={{ display: "block", marginTop: "4px" }}>
                  Configure when project submissions will close.
                </small>
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g. Online or Tech Hub"
                />
              </div>

              <div className="form-group">
                <label>Prize Pool</label>
                <input
                  type="text"
                  name="prizePool"
                  value={formData.prizePool}
                  onChange={handleInputChange}
                  placeholder="e.g. ₹50,000"
                />
              </div>

              <div className="btn-group" style={{ justifyContent: "flex-end", marginTop: "20px" }}>
                <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerDashboard;

import React, { useEffect, useState } from "react";
import {
  getHackathons,
  createHackathon,
  updateHackathon,
  deleteHackathon,
  updateDeadline
} from "../services/api";

const emptyForm = {
  title: "",
  description: "",
  date: "",
  submissionDeadline: "",
  rules: "",
  timeline: "",
  location: "",
  prizePool: ""
};

const OrganizerDashboard = () => {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState(null);
  const [modalMode, setModalMode] = useState("edit");
  const [formData, setFormData] = useState(emptyForm);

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

  // <input type="datetime-local"> needs "YYYY-MM-DDTHH:mm"
  const toInputValue = (value) => (value ? value.slice(0, 16) : "");

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setEditingHackathon(null);
    setFormData(emptyForm);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (hackathon) => {
    setModalMode("edit");
    setEditingHackathon(hackathon);
    setFormData({
      title: hackathon.title || "",
      description: hackathon.description || "",
      date: hackathon.date || "",
      submissionDeadline: toInputValue(hackathon.submissionDeadline),
      rules: hackathon.rules || "",
      timeline: hackathon.timeline || "",
      location: hackathon.location || "",
      prizePool: hackathon.prizePool || ""
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingHackathon(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let hackathonId;

      if (modalMode === "create") {
        const created = await createHackathon(formData);
        hackathonId = created.id;
      } else {
        await updateHackathon(editingHackathon.id, formData);
        hackathonId = editingHackathon.id;
      }

      // Deadline is managed by its own dedicated endpoint
      if (formData.submissionDeadline) {
        await updateDeadline(hackathonId, formData.submissionDeadline);
      }

      handleCloseModal();
      fetchData();
    } catch (err) {
      alert("Error saving hackathon: " + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this hackathon?")) {
      try {
        await deleteHackathon(id);
        fetchData();
      } catch (err) {
        alert("Failed to delete hackathon.");
      }
    }
  };

  const formatDeadline = (value) => {
    if (!value) return <span className="text-muted">Not set</span>;
    return new Date(value).toLocaleString();
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "16px",
          flexWrap: "wrap"
        }}
      >
        <div>
          <h2>Organizer Dashboard</h2>
          <p className="text-muted">
            Manage existing hackathons (Create, Edit details, set Deadlines or Delete).
          </p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn btn-primary">
          + Create Hackathon
        </button>
      </div>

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
              hackathons.map((h) => (
                <tr key={h.id}>
                  <td>#{h.id}</td>
                  <td>
                    <strong>{h.title}</strong>
                  </td>
                  <td>{h.date}</td>
                  <td>{formatDeadline(h.submissionDeadline)}</td>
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>
              {modalMode === "create"
                ? "Create New Hackathon"
                : `Edit Hackathon #${editingHackathon?.id}`}
            </h3>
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
                  name="submissionDeadline"
                  value={formData.submissionDeadline}
                  onChange={handleInputChange}
                />
                <small className="text-muted">
                  Participants cannot submit projects after this time.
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
                  {modalMode === "create" ? "Create Hackathon" : "Save Changes"}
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
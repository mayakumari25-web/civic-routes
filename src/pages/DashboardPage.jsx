import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Loader2,
  UploadCloud,
  FileText,
  Tag,
  MapPinned,
  Send,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ImagePlus
} from 'lucide-react';

import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import IssueCard from '../components/IssueCard';
import { getLiveLocation } from '../utils/getLiveLocation';

export default function DashboardPage() {
  const { user } = useAuth();

  const [issues, setIssues] = useState([]);
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [coords, setCoords] = useState(null);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Automatically updated current date
  const [today, setToday] = useState(new Date());

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Potholes',
    address: '',
    image: null
  });

  const isAdmin = user?.role?.toLowerCase() === 'admin';

  // Load issues
  const loadIssues = async () => {
    try {
      const { data } = await api.get('/issues');
      setIssues(Array.isArray(data) ? data : data.issues || []);
    } catch (err) {
      console.error('Could not load issues:', err);
      setActionError('Unable to load reports. Please try again.');
    }
  };

  useEffect(() => {
    loadIssues();
  }, []);

  // Update date automatically every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setToday(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUseLiveLocation = async () => {
    try {
      setLocLoading(true);
      setLocError('');

      const loc = await getLiveLocation();

      setCoords({ lat: loc.lat, lng: loc.lng });

      setForm((prev) => ({
        ...prev,
        address: loc.address
      }));
    } catch (err) {
      setLocError(err.message || 'Could not detect live location.');
    } finally {
      setLocLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    setActionError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const fd = new FormData();

      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('address', form.address);

      if (coords) {
        fd.append('lat', String(coords.lat));
        fd.append('lng', String(coords.lng));
      }

      if (form.image) {
        fd.append('image', form.image);
      }

      await api.post('/issues', fd, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setCoords(null);
      setLocError('');

      setForm({
        title: '',
        description: '',
        category: 'Potholes',
        address: '',
        image: null
      });

      setSuccess('Your civic issue has been reported successfully!');

      await loadIssues();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        'Unable to submit issue. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      setActionError('');
      await api.patch(`/issues/${id}`, { status: nextStatus });
      await loadIssues();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        'Status update failed.'
      );
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this issue?'
    );

    if (!confirmed) return;

    try {
      setActionError('');
      await api.delete(`/issues/${id}`);
      await loadIssues();
      setSuccess('Issue deleted successfully.');
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        'Delete failed. Please try again.'
      );
    }
  };

  // Format today's date
  const formatDate = () => {
    return today.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <main className="civic-main dashboard-page">

      {/* PAGE HEADER */}
      <section className="report-page-heading">
        <div>
          <span className="report-eyebrow">
            <ShieldCheck size={14} />
            CITIZEN PORTAL
          </span>

          <h1>Report an Issue</h1>

          <p>
            Help make your city safer, cleaner and better.
            Report a civic problem and track its resolution.
          </p>
        </div>

        <div className="report-date">
          <span>Today's Date</span>
          <strong>{formatDate()}</strong>
        </div>
      </section>

      {/* REPORT FORM */}
      <section className="report-form-card">

        <div className="report-form-header">
          <div className="report-form-icon">
            <FileText size={24} />
          </div>

          <div>
            <h2>Report a Civic Issue</h2>
            <p>Fill in the details below to submit your report.</p>
          </div>

          <span className="report-secure">
            <ShieldCheck size={14} />
            Secure Report
          </span>
        </div>

        <form onSubmit={handleCreate} className="report-form">

          <div className="report-field full-field">
            <label htmlFor="issue-title">
              Issue Title <span>*</span>
            </label>

            <input
              id="issue-title"
              name="title"
              type="text"
              placeholder="e.g. Large pothole near main road"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="report-field full-field">
            <label htmlFor="issue-description">
              Description <span>*</span>
            </label>

            <textarea
              id="issue-description"
              name="description"
              rows={4}
              placeholder="Describe the issue in detail. Tell us what happened and how it affects the area..."
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="report-fields-grid">

            <div className="report-field">
              <label htmlFor="issue-category">
                <Tag size={15} />
                Issue Category <span>*</span>
              </label>

              <select
                id="issue-category"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option>Potholes</option>
                <option>Garbage</option>
                <option>Water Leakage</option>
                <option>Broken Streetlights</option>
                <option>Road Damage</option>
              </select>
            </div>

            <div className="report-field">
              <label htmlFor="issue-address">
                <MapPinned size={15} />
                Location / Area <span>*</span>
              </label>

              <input
                id="issue-address"
                name="address"
                type="text"
                placeholder="Enter street, area or landmark"
                value={form.address}
                onChange={(e) => {
                  handleChange(e);
                  setCoords(null);
                }}
                required
              />
            </div>

          </div>

          {/* LIVE LOCATION */}
          <div className="location-panel">
            <div className="location-panel-info">
              <div className="location-icon">
                <MapPin size={20} />
              </div>

              <div>
                <strong>Use your current location</strong>
                <p>Automatically detect your GPS coordinates.</p>
              </div>
            </div>

            <button
              type="button"
              className="location-button"
              onClick={handleUseLiveLocation}
              disabled={locLoading}
            >
              {locLoading ? (
                <Loader2 size={16} className="spin-icon" />
              ) : (
                <MapPin size={16} />
              )}

              {locLoading ? 'Detecting...' : 'Use Live Location'}
            </button>
          </div>

          {coords && (
            <div className="report-success-message">
              <CheckCircle2 size={17} />
              GPS location captured successfully.
            </div>
          )}

          {locError && (
            <div className="report-error-message">
              <AlertCircle size={17} />
              {locError}
            </div>
          )}

          {/* IMAGE UPLOAD */}
          <div className="report-field full-field">
            <label>
              <ImagePlus size={15} />
              Upload Photo Evidence
            </label>

            <label className="upload-area">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    image: e.target.files?.[0] || null
                  }))
                }
              />

              <div className="upload-icon">
                <UploadCloud size={28} />
              </div>

              <strong>
                {form.image
                  ? form.image.name
                  : 'Click to upload an image'}
              </strong>

              <span>
                {form.image
                  ? 'Photo selected successfully'
                  : 'PNG, JPG or JPEG image formats'}
              </span>
            </label>
          </div>

          {/* MESSAGES */}
          {actionError && (
            <div className="report-error-message">
              <AlertCircle size={17} />
              {actionError}
            </div>
          )}

          {success && (
            <div className="report-success-message">
              <CheckCircle2 size={17} />
              {success}
            </div>
          )}

          {/* SUBMIT */}
          <div className="report-submit-row">
            <p>
              <span>*</span> Required fields
            </p>

            <button
              type="submit"
              className="report-submit-button"
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 size={18} className="spin-icon" />
              ) : (
                <Send size={17} />
              )}

              {submitting ? 'Submitting...' : 'Submit Issue'}
            </button>
          </div>

        </form>
      </section>

      {/* REPORTED ISSUES */}
      <section className="reported-section">

        <div className="reported-heading">
          <div>
            <span className="report-eyebrow">
              YOUR COMMUNITY
            </span>

            <h2>Reported Civic Issues</h2>

            <p>
              Monitor reported problems and their latest updates.
            </p>
          </div>

          <div className="reported-count">
            <FileText size={18} />
            {issues.length} Reports
          </div>
        </div>

        {issues.length === 0 ? (
          <div className="civic-empty">
            <FileText size={35} />
            <h3>No reports yet</h3>
            <p>Be the first to report a civic issue.</p>
          </div>
        ) : (
          <div className="civic-issues-grid">

            {issues.map((issue) => {
              const ownerId =
                typeof issue.reportedBy === 'string'
                  ? issue.reportedBy
                  : issue.reportedBy?._id ||
                    issue.createdBy?._id;

              const canManage =
                isAdmin ||
                (ownerId && ownerId === user?._id);

              return (
                <IssueCard
                  key={issue._id}
                  issue={issue}
                >
                  {canManage && (
                    <div className="issue-management">

                      {isAdmin && (
                        <select
                          value={issue.status || 'Pending'}
                          onChange={(e) =>
                            handleStatusChange(
                              issue._id,
                              e.target.value
                            )
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="Received">Received</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(issue._id)}
                      >
                        Delete Issue
                      </button>

                    </div>
                  )}
                </IssueCard>
              );
            })}

          </div>
        )}

      </section>

    </main>
  );
}


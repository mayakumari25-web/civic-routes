
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  TrendingUp,
  CheckCircle2,
  Clock,
  Layers,
  ArrowUpRight
} from 'lucide-react';

import api from '../api/axiosClient';
import { socket } from '../services/socket';
import IssueCard from '../components/IssueCard';
import { useAuth } from '../context/AuthContext';

const STATUS_TABS = [
  'All',
  'Pending',
  'In Progress',
  'Resolved'
];

function formatLocation(loc) {
  if (!loc) return 'Local Ward';
  if (typeof loc === 'string') return loc;

  return (
    loc.address ||
    loc.name ||
    loc.formattedAddress ||
    'Local Ward'
  );
}

export default function FeedPage() {
  const { user } = useAuth();

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');

  const fetchIssues = async () => {
    try {
      setLoading(true);

      const { data } = await api.get('/issues');

      setIssues(
        Array.isArray(data) ? data : data.issues || []
      );
    } catch (err) {
      console.error('Failed to load issues:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();

    const refresh = () => fetchIssues();

    socket?.on?.('issue:created', refresh);
    socket?.on?.('issue:updated', refresh);
    socket?.on?.('issue:upvoted', refresh);

    return () => {
      socket?.off?.('issue:created', refresh);
      socket?.off?.('issue:updated', refresh);
      socket?.off?.('issue:upvoted', refresh);
    };
  }, []);

  const handleUpvote = async (id) => {
    try {
      await api.post(`/issues/${id}/upvote`);
      fetchIssues();
    } catch (err) {
      console.error('Upvote failed:', err);
    }
  };

  const handleAddComment = async (id, text) => {
    try {
      await api.post(`/issues/${id}/comments`, { text });
      fetchIssues();
    } catch (err) {
      console.error('Comment failed:', err);
    }
  };

  const stats = useMemo(() => {
    const total = issues.length;

    const resolved = issues.filter(
      (issue) => issue.status === 'Resolved'
    ).length;

    const active = total - resolved;

    return { total, resolved, active };
  }, [issues]);

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchesStatus =
        statusFilter === 'All' ||
        issue.status === statusFilter;

      const q = query.trim().toLowerCase();

      const matchesQuery =
        !q ||
        issue.title?.toLowerCase().includes(q) ||
        issue.description?.toLowerCase().includes(q) ||
        formatLocation(issue.location).toLowerCase().includes(q) ||
        issue.category?.toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [issues, statusFilter, query]);

  const trending = useMemo(() => {
    return [...issues]
      .sort((a, b) => {
        const countA = Array.isArray(a.upvotes)
          ? a.upvotes.length
          : Number(a.upvotes || 0);

        const countB = Array.isArray(b.upvotes)
          ? b.upvotes.length
          : Number(b.upvotes || 0);

        return countB - countA;
      })
      .slice(0, 4);
  }, [issues]);

  return (
    <main className="civic-main">

      {/* HERO SECTION */}

      <section className="civic-hero">
        <div className="hero-content">

          <span className="hero-eyebrow">
            REAL-TIME CIVIC OPERATIONS
          </span>

          <h1>
            Report street hazards.
            <br />
            Track municipal action <span>live.</span>
          </h1>

          <p>
            Verified citizen reports, photo evidence,
            live upvotes, and transparent status updates.
          </p>

          <Link
            to={user ? '/dashboard' : '/login'}
            className="hero-button"
          >
            <Plus size={18} />
            {user ? 'Submit New Report' : 'Login to Report'}
            <ArrowUpRight size={16} />
          </Link>

        </div>
      </section>

      {/* STATISTICS */}

      <section className="civic-stats">

        <div className="civic-stat stat-purple">
          <div className="stat-icon">
            <Layers size={25} />
          </div>

          <div>
            <div className="stat-value">
              {stats.total}
            </div>
            <div className="stat-label">
              Total Reports
            </div>
          </div>
        </div>

        <div className="civic-stat stat-green">
          <div className="stat-icon">
            <Clock size={25} />
          </div>

          <div>
            <div className="stat-value">
              {stats.active}
            </div>
            <div className="stat-label">
              Open / In Progress
            </div>
          </div>
        </div>

        <div className="civic-stat stat-orange">
          <div className="stat-icon">
            <CheckCircle2 size={25} />
          </div>

          <div>
            <div className="stat-value">
              {stats.resolved}
            </div>
            <div className="stat-label">
              Resolved Cases
            </div>
          </div>
        </div>

      </section>

      {/* FILTER AND SEARCH */}

      <section className="civic-filters">

        <div className="filter-list">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={
                statusFilter === tab ? 'active' : ''
              }
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="civic-search">
          <Search size={18} />

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search issue, area, category..."
          />
        </div>

      </section>

      {/* ISSUE CARDS AND TRENDING */}

      <section className="civic-content-grid">

        <div>

          {loading ? (
            <div className="civic-empty">
              <h3>Loading civic reports...</h3>
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="civic-empty">
              <Layers size={35} />
              <h3>No matching civic issues</h3>
              <p>
                Try changing the filter or search query.
              </p>
            </div>
          ) : (
            <div className="civic-issues-grid">

              {filteredIssues.map((issue) => (
                <IssueCard
                  key={issue._id}
                  issue={issue}
                  onUpvote={handleUpvote}
                  onAddComment={handleAddComment}
                />
              ))}

            </div>
          )}

        </div>

        {/* MOST UPVOTED REPORTS */}

        <aside className="civic-trending">

          <div className="trending-heading">
            <TrendingUp size={20} />
            Most Upvoted Reports
          </div>

          {trending.length === 0 ? (
            <div className="civic-empty">
              No reports available yet.
            </div>
          ) : (
            trending.map((item, index) => {

              const votes = Array.isArray(item.upvotes)
                ? item.upvotes.length
                : Number(item.upvotes || 0);

              return (
                <div
                  className="trending-item"
                  key={item._id}
                >

                  <div className="trending-rank">
                    {index + 1}
                  </div>

                  <div className="trending-info">
                    <h4>{item.title}</h4>

                    <p>
                      {formatLocation(item.location)}
                      {' • '}
                      {item.status || 'Pending'}
                    </p>
                  </div>

                  <div className="trending-votes">
                    ↑ {votes}
                  </div>

                </div>
              );
            })
          )}

        </aside>

      </section>

    </main>
  );
}


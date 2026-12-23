
import React, { useState } from 'react';
import {
  ArrowBigUp,
  MapPin,
  MessageSquare,
  Clock,
  Send,
  Trash2,
  Droplets,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Inbox
} from 'lucide-react';

const STATUS = {
  Resolved: {
    className: 'resolved',
    icon: CheckCircle2
  },
  'In Progress': {
    className: 'progress',
    icon: Loader2
  },
  Received: {
    className: 'received',
    icon: Inbox
  },
  Pending: {
    className: 'pending',
    icon: AlertTriangle
  }
};

function formatLocation(loc) {
  if (!loc) return 'Location not specified';
  if (typeof loc === 'string') return loc;

  return (
    loc.address ||
    loc.name ||
    loc.formattedAddress ||
    'Location not specified'
  );
}

export default function IssueCard({
  issue,
  children,
  onUpvote,
  onAddComment,
  backendOrigin = 'http://localhost:5000'
}) {
  const [openComments, setOpenComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const status = STATUS[issue.status] || STATUS.Pending;
  const StatusIcon = status.icon;

  const rawImg = issue.image || issue.imageUrl || issue.photo;

  const imageSrc = rawImg
    ? rawImg.startsWith('http')
      ? rawImg
      : `${backendOrigin}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`
    : null;

  const upvoteCount = Array.isArray(issue.upvotes)
    ? issue.upvotes.length
    : Number(issue.upvoteCount ?? issue.upvotes ?? 0);

  const comments = Array.isArray(issue.comments)
    ? issue.comments
    : [];

  const authorName =
    typeof issue.createdBy === 'string'
      ? issue.createdBy
      : issue.createdBy?.name ||
        issue.reportedBy?.name ||
        issue.author?.name ||
        issue.userName ||
        'Citizen';

  const isGarbage = issue.category?.toLowerCase().includes('garbage');

  const submitComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim() || !onAddComment) return;

    await onAddComment(issue._id, commentText.trim());
    setCommentText('');
  };

  return (
    <article className="civic-issue-card">

      {imageSrc && (
        <img
          className="issue-image"
          src={imageSrc}
          alt={issue.title || 'Civic issue'}
        />
      )}

      <div className="issue-card-body">

        <div className="issue-card-top">

          <div className="issue-category">
            {isGarbage ? (
              <Trash2 size={19} />
            ) : (
              <Droplets size={19} />
            )}

            {issue.category || 'General'}
          </div>

          <span className={`issue-status ${status.className}`}>
            <StatusIcon size={13} />
            {issue.status || 'Pending'}
          </span>

        </div>

        <h3>{issue.title}</h3>

        <p className="issue-description">
          {issue.description}
        </p>

        <div className="issue-meta">

          <span>
            <MapPin size={14} />
            {formatLocation(issue.location)}
          </span>

          <span>
            <Clock size={14} />
            By {authorName}
          </span>

        </div>

        <div className="issue-footer">

          <button
            type="button"
            onClick={() => onUpvote?.(issue._id)}
          >
            <ArrowBigUp size={18} />
            {upvoteCount}
          </button>

          <button
            type="button"
            className="comment-toggle"
            onClick={() => setOpenComments((prev) => !prev)}
          >
            <MessageSquare size={16} />
            {comments.length} comments
          </button>

        </div>

        {openComments && (
          <div className="issue-comments">

            <div>
              {comments.length === 0 ? (
                <p>No comments yet. Start the discussion.</p>
              ) : (
                comments.map((comment, index) => (
                  <p key={comment._id || index}>
                    <strong>
                      {comment.user?.name ||
                        comment.authorName ||
                        'Citizen'}:
                    </strong>
                    {' '}
                    {comment.text || comment.comment}
                  </p>
                ))
              )}
            </div>

            {onAddComment && (
              <form
                onSubmit={submitComment}
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '12px'
                }}
              >
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                />

                <button
                  type="submit"
                  aria-label="Send comment"
                  style={{
                    border: 0,
                    borderRadius: '8px',
                    padding: '8px 12px',
                    background: '#7629d9',
                    color: 'white'
                  }}
                >
                  <Send size={15} />
                </button>
              </form>
            )}

          </div>
        )}

        {children && (
          <div style={{ marginTop: '14px' }}>
            {children}
          </div>
        )}

      </div>
    </article>
  );
}


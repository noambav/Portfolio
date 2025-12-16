import { useMemo, useCallback, useRef, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "../styles/control-room.css";

// Vite raw import - path is relative from src/pages/ to docs/
// If docs/ moves, adjust this path accordingly
import requestsMd from "../../docs/requests.md?raw";

// Types for parsed requests
interface ParsedRequest {
  id: string;
  title: string;
  from: string;
  to: string;
  status: "Done" | "To Do";
  rawStatus: string;
  startLine: number;
  headingId: string;
}

type StatusCounts = { done: number; todo: number; total: number };
type RequestsByAgent = Record<string, ParsedRequest[]>;

// Normalize status strings - simplified to Done vs To Do
function normalizeStatus(rawStatus: string): ParsedRequest["status"] {
  const text = rawStatus.toLowerCase();
  // Check for completion indicators
  if (
    text.includes("✅") ||
    text.includes("completed") ||
    text.includes("done") ||
    text.includes("resolved") ||
    text.includes("finished")
  ) {
    return "Done";
  }
  return "To Do";
}

// Parse markdown to extract request blocks
function parseRequests(markdown: string): ParsedRequest[] {
  const lines = markdown.split("\n");
  const requests: ParsedRequest[] = [];

  let currentRequest: Partial<ParsedRequest> | null = null;
  let lineIndex = 0;

  for (const line of lines) {
    lineIndex++;

    // Match request headings (## Request #N: Title)
    if (line.includes("## Request")) {
      const numMatch = line.match(/Request\s+#?(\d+)/);
      const titleMatch = line.match(/Request\s+#?\d+:\s*(.*)/);

      if (numMatch && titleMatch) {
        // Save previous request if it has metadata
        if (currentRequest && currentRequest.rawStatus) {
          requests.push({
            id: currentRequest.id || `request-${requests.length + 1}`,
            title: currentRequest.title || "Untitled",
            from: currentRequest.from || "Unknown",
            to: currentRequest.to || "Unknown",
            status: normalizeStatus(currentRequest.rawStatus),
            rawStatus: currentRequest.rawStatus,
            startLine: currentRequest.startLine || 0,
            headingId: currentRequest.headingId || "",
          });
        }

        currentRequest = {
          id: `request-${numMatch[1]}`,
          title: titleMatch[1]?.trim() || `Request ${numMatch[1]}`,
          startLine: lineIndex,
          headingId: `heading-${lineIndex}`,
          rawStatus: "",
        };
        continue;
      }
    }

    // Parse metadata lines within a request
    if (currentRequest) {
      // From: Agent (without bold formatting)
      const fromMatch = line.match(/^From:\s*(.+)/i);
      if (fromMatch) {
        currentRequest.from = fromMatch[1].trim();
        continue;
      }

      // To: Agent (without bold formatting)
      const toMatch = line.match(/^To:\s*(.+)/i);
      if (toMatch) {
        currentRequest.to = toMatch[1].trim();
        continue;
      }

      // Status: Done|To Do (simple format)
      const statusMatch = line.match(/^Status:\s*(.+)/i);
      if (statusMatch) {
        currentRequest.rawStatus = statusMatch[1].trim();
        continue;
      }
    }
  }

  // Don't forget the last request
  if (currentRequest && currentRequest.rawStatus) {
    requests.push({
      id: currentRequest.id || `request-${requests.length + 1}`,
      title: currentRequest.title || "Untitled",
      from: currentRequest.from || "Unknown",
      to: currentRequest.to || "Unknown",
      status: normalizeStatus(currentRequest.rawStatus),
      rawStatus: currentRequest.rawStatus,
      startLine: currentRequest.startLine || 0,
      headingId: currentRequest.headingId || "",
    });
  }

  // Reverse order so newest (last in file) appears first
  return requests.reverse();
}

// Status badge component
function StatusBadge({ status }: { status: ParsedRequest["status"] }) {
  const statusClass =
    status === "Done"
      ? "control-room__status--done"
      : "control-room__status--todo";

  return (
    <span className={`control-room__status-badge ${statusClass}`}>
      {status === "Done" ? "✓ Done" : "○ To Do"}
    </span>
  );
}

export default function ControlRoom() {
  const markdownRef = useRef<HTMLDivElement>(null);
  const [lastUpdate, setLastUpdate] = useState(Date.now());
  const [requestsExpanded, setRequestsExpanded] = useState(false);

  // Parse requests from markdown (newest first)
  const requests = useMemo(() => parseRequests(requestsMd), [requestsMd]);

  // Count by status
  const statusCounts = useMemo<StatusCounts>(() => {
    const counts = { done: 0, todo: 0, total: requests.length };
    for (const req of requests) {
      if (req.status === "Done") {
        counts.done++;
      } else {
        counts.todo++;
      }
    }
    return counts;
  }, [requests]);

  // Group to-do requests by target agent
  const todoByAgent = useMemo<RequestsByAgent>(() => {
    const grouped: RequestsByAgent = {};
    for (const req of requests) {
      if (req.status === "To Do") {
        if (!grouped[req.to]) {
          grouped[req.to] = [];
        }
        grouped[req.to].push(req);
      }
    }
    return grouped;
  }, [requests]);

  // Scroll to a request in the markdown view
  const scrollToRequest = useCallback((request: ParsedRequest) => {
    const container = markdownRef.current;
    if (!container) return;

    // Find heading elements and match by content
    const headings = container.querySelectorAll("h2, h3");
    for (const heading of headings) {
      const text = heading.textContent || "";
      if (
        text.includes(request.title) ||
        text.includes(`Request #${request.id.replace("request-", "")}`)
      ) {
        heading.scrollIntoView({ behavior: "smooth", block: "start" });
        heading.classList.add("control-room__highlight");
        setTimeout(
          () => heading.classList.remove("control-room__highlight"),
          2000
        );
        return;
      }
    }
  }, []);

  // Track HMR updates
  useEffect(() => {
    setLastUpdate(Date.now());
  }, []);

  const agentPriority = Object.keys(todoByAgent).sort(
    (a, b) => todoByAgent[b].length - todoByAgent[a].length
  );

  const nextAgent = agentPriority[0];

  return (
    <div className="container">
      <div className="control-room">
        {/* Page Header */}
        <header className="control-room__header">
          <h1 className="control-room__title">Control Room</h1>
          <p className="control-room__subtitle">
            Agent request moderation dashboard •
            <span className="control-room__live-badge">● Live</span>
          </p>
        </header>

        {/* Summary Panel */}
        <div className="control-room__summary">
          {/* Status Counts - Simplified */}
          <div className="control-room__counts">
            <h2 className="control-room__section-title">Request Status</h2>
            <div className="control-room__count-grid control-room__count-grid--simple">
              <div className="control-room__count-card control-room__count-card--todo">
                <span className="control-room__count-value">
                  {statusCounts.todo}
                </span>
                <span className="control-room__count-label">To Do</span>
              </div>
              <div className="control-room__count-card control-room__count-card--done">
                <span className="control-room__count-value">
                  {statusCounts.done}
                </span>
                <span className="control-room__count-label">Done</span>
              </div>
            </div>
            <p className="control-room__total">
              {statusCounts.total} total request
              {statusCounts.total !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Next Agent Recommendation */}
          {nextAgent ? (
            <div className="control-room__next-agent">
              <h2 className="control-room__section-title">🎯 Run Next</h2>
              <div className="control-room__agent-highlight">
                <span className="control-room__agent-name">{nextAgent}</span>
                <span className="control-room__agent-count">
                  {todoByAgent[nextAgent].length} pending request
                  {todoByAgent[nextAgent].length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          ) : (
            <div className="control-room__next-agent control-room__next-agent--clear">
              <h2 className="control-room__section-title">🎯 Status</h2>
              <div className="control-room__all-done">
                <span className="control-room__all-done-icon">✨</span>
                <span className="control-room__all-done-text">
                  All caught up!
                </span>
              </div>
            </div>
          )}

          {/* To-Do Requests by Agent */}
          <div className="control-room__open-requests">
            <h2 className="control-room__section-title">
              Pending Requests by Agent
            </h2>
            {agentPriority.length === 0 ? (
              <p className="control-room__empty">
                No pending requests. All done!
              </p>
            ) : (
              <div className="control-room__agent-groups">
                {agentPriority.map((agent) => (
                  <div key={agent} className="control-room__agent-group">
                    <h3 className="control-room__agent-title">→ {agent}</h3>
                    <ul className="control-room__request-list">
                      {todoByAgent[agent].map((req) => (
                        <li key={req.id} className="control-room__request-item">
                          <button
                            className="control-room__request-link"
                            onClick={() => scrollToRequest(req)}
                            type="button"
                          >
                            <span className="control-room__request-title">
                              {req.title || req.id}
                            </span>
                            <span className="control-room__request-from">
                              from {req.from}
                            </span>
                            <StatusBadge status={req.status} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* All Requests List */}
        <div className="control-room__all-requests">
          <h2 className="control-room__section-title">
            All Requests ({requests.length})
            <button
              className="control-room__expand-toggle"
              onClick={() => setRequestsExpanded(!requestsExpanded)}
              type="button"
            >
              {requestsExpanded ? "▼" : "▶"}{" "}
              {requestsExpanded ? "Collapse" : "Expand"}
            </button>
          </h2>
          {requestsExpanded && (
            <div className="control-room__request-table">
              {requests.map((req) => (
                <button
                  key={req.id}
                  className="control-room__request-row"
                  onClick={() => scrollToRequest(req)}
                  type="button"
                >
                  <span className="control-room__request-id">
                    {req.id.replace("request-", "#")}
                  </span>
                  <span className="control-room__request-title">
                    {req.title}
                  </span>
                  <span className="control-room__request-agents">
                    {req.from} → {req.to}
                  </span>
                  <StatusBadge status={req.status} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Markdown Content */}
        <div className="control-room__markdown" ref={markdownRef}>
          <h2 className="control-room__section-title">
            Full Request Log
            <span className="control-room__update-time">
              Updated: {new Date(lastUpdate).toLocaleTimeString()}
            </span>
          </h2>
          <div className="control-room__md-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {requestsMd}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}

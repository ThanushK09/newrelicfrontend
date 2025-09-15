import { useState, useEffect } from "react";
import { getLogs } from "../services/apiService";
import useNewRelicTracking from "../hooks/useNewRelicTracking";
import ErrorBoundary from "./ErrorBoundary";
import { MessageCircle, ExternalLink, X, HelpCircle } from "react-feather";

const LogsViewer = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    severity: "all",
    timeRange: "last_1_hour",
    search: "",
  });
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatLog, setChatLog] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketDetails, setTicketDetails] = useState({
    team: "L2",
    priority: "Medium",
    description: ""
  });

  const [showPreview, setShowPreview] = useState(false);

  const { trackView, trackError } = useNewRelicTracking();

  useEffect(() => {
    trackView("logsViewer", { initialFilters: filters });
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await getLogs(filters);
      setLogs(res || []);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      trackError(err, "fetchLogs");
    }
  };

  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
    fetchLogs();
  };

  const formatTimestamp = (ts) => new Date(ts).toLocaleString();

  const severityColors = {
    INFO: "bg-blue-100 text-blue-800",
    WARNING: "bg-yellow-100 text-yellow-800",
    ERROR: "bg-red-100 text-red-800",
    CRITICAL: "bg-purple-100 text-purple-800",
  };

  const openChat = async (log) => {
    setChatLog(log);
    setChatMessages([{ role: "system", text: `Analyzing log: ${log.message}` }]);
    setChatOpen(true);
    setChatLoading(true);
    setShowTicketForm(false);

    try {
      const res = await fetch("http://localhost:3000/api/logs/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ log }),
      });

      const data = await res.json();
      const insight = data.insights || "No insights available";
      setChatMessages((prev) => [...prev, { role: "ai", text: insight }]);
      
      // Add ticket option if insights are available
      if (data.insights && data.insights !== "No insights available") {
        setChatMessages((prev) => [
          ...prev, 
          { 
            role: "system", 
            text: "Would you like to raise a ticket for this issue?",
            actions: ["Raise Ticket"]
          }
        ]);
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "ai", text: "❌ Failed to get insights" },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const sendMessage = async (message) => {
    if (!chatLog) return;
    setChatMessages((prev) => [...prev, { role: "user", text: message }]);
    setChatLoading(true);

    try {
      const res = await fetch("http://localhost:3000/api/logs/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ log: chatLog, query: message }),
      });

      const data = await res.json();
      const reply = data.insights || "No response";
      setChatMessages((prev) => [...prev, { role: "ai", text: reply }]);
      
      // Add ticket option after AI response if it makes sense
      if (reply.includes("error") || reply.includes("issue") || reply.includes("problem")) {
        setChatMessages((prev) => [
          ...prev, 
          { 
            role: "system", 
            text: "Would you like to raise a ticket for this issue?",
            actions: ["Raise Ticket"]
          }
        ]);
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "ai", text: "❌ Error fetching AI response" },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (chatInput.trim() === "") return;
    sendMessage(chatInput);
    setChatInput("");
  };

  const handleRaiseTicket = () => {
    setShowTicketForm(true);
    setTicketDetails({
      team: "L2",
      priority: "Medium",
      description: `Issue related to log: ${chatLog?.message || "Unknown error"}`
    });
  };

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the ticket to your backend
    alert(`Ticket raised for ${ticketDetails.team} team with ${ticketDetails.priority} priority`);
    
    // Add confirmation message to chat
    setChatMessages((prev) => [
      ...prev,
      { 
        role: "system", 
        text: `✅ Ticket has been raised for ${ticketDetails.team} team with ${ticketDetails.priority} priority. Reference #${Math.floor(1000 + Math.random() * 9000)}`
      }
    ]);
    
    setShowTicketForm(false);
  };

  const handleActionClick = (action) => {
    if (action === "Raise Ticket") {
      handleRaiseTicket();
    }
  };

  // Custom Ticket Icon component since react-feather doesn't have one
  const TicketIcon = () => (
    <svg 
      width="14" 
      height="14" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" />
      <path d="M13 17v2" />
      <path d="M13 11v2" />
    </svg>
  );

  return (
    <ErrorBoundary componentName="LogsViewer">
      <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-300 relative">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Logs Viewer</h2>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            <ExternalLink size={16} />
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <select
            value={filters.severity}
            onChange={(e) => handleFilterChange("severity", e.target.value)}
            className="border rounded-lg px-3 py-2"
          >
            <option value="all">All Severities</option>
            <option value="INFO">Info</option>
            <option value="WARNING">Warning</option>
            <option value="ERROR">Error</option>
            <option value="CRITICAL">Critical</option>
          </select>

          <select
            value={filters.timeRange}
            onChange={(e) => handleFilterChange("timeRange", e.target.value)}
            className="border rounded-lg px-3 py-2"
          >
            <option value="last_1_hour">Last 1 hour</option>
            <option value="last_24_hours">Last 24 hours</option>
            <option value="last_7_days">Last 7 days</option>
          </select>

          <input
            type="text"
            placeholder="Search logs..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="border rounded-lg px-3 py-2 flex-1"
          />
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto mt-4">
          {loading ? (
            <div className="text-gray-500 p-4">Loading logs...</div>
          ) : logs.length === 0 ? (
            <div className="text-gray-500 p-4">No logs found</div>
          ) : (
            <table className="w-full border border-gray-300 rounded-lg text-sm">
              <thead className="bg-gray-100 text-gray-700 border-b border-gray-300">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Chat</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2">{formatTimestamp(log.timestamp)}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`px-2 py-1 rounded-md text-xs font-semibold ${
                          severityColors[log.severity] ||
                          "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {log.severity}
                      </span>
                    </td>
                    <td className="px-4 py-2">{log.message}</td>
                    <td className="px-4 py-2 text-center">
                      <button
                        onClick={() => openChat(log)}
                        className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600"
                      >
                        <MessageCircle size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* MODAL Chat Popup */}
      {chatOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[80vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-4 bg-blue-500 text-white">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-white"></div>
                <h3 className="font-semibold">Chatbot Agent</h3>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="text-white hover:text-gray-200"
              >
                <X size={20} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50">
              {chatMessages.map((msg, idx) => (
                <div key={idx}>
                  <div
                    className={`p-3 rounded-lg text-sm max-w-[80%] ${
                      msg.role === "user"
                        ? "ml-auto bg-blue-500 text-white"
                        : msg.role === "system"
                        ? "mx-auto bg-gray-200 text-gray-600 text-xs italic text-center"
                        : "bg-white text-gray-800 border border-gray-200"
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.actions && (
                    <div className="mt-2 flex justify-center gap-2">
                      {msg.actions.map((action, actionIdx) => (
                        <button
                          key={actionIdx}
                          onClick={() => handleActionClick(action)}
                          className="px-3 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600 flex items-center gap-1"
                        >
                          <TicketIcon />
                          {action}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {chatLoading && (
                <div className="p-3 bg-white text-gray-500 rounded-lg text-sm border border-gray-200">
                  ⏳ Thinking...
                </div>
              )}
            </div>

            {/* Ticket Form */}
            {showTicketForm && (
              <div className="p-4 bg-yellow-50 border-t border-yellow-200">
                <h4 className="font-semibold text-sm mb-2">Raise Support Ticket</h4>
                <form onSubmit={handleTicketSubmit} className="space-y-2">
                  <div className="flex gap-2">
                    <select
                      value={ticketDetails.team}
                      onChange={(e) => setTicketDetails({...ticketDetails, team: e.target.value})}
                      className="border rounded px-2 py-1 text-sm flex-1"
                    >
                      <option value="L2">L2 Support</option>
                      <option value="L3">L3 Support</option>
                      <option value="Development">Development Team</option>
                    </select>
                    <select
                      value={ticketDetails.priority}
                      onChange={(e) => setTicketDetails({...ticketDetails, priority: e.target.value})}
                      className="border rounded px-2 py-1 text-sm flex-1"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                  <textarea
                    value={ticketDetails.description}
                    onChange={(e) => setTicketDetails({...ticketDetails, description: e.target.value})}
                    placeholder="Additional details..."
                    className="w-full border rounded px-2 py-1 text-sm"
                    rows="2"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                    >
                      Submit Ticket
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTicketForm(false)}
                      className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Quick Options */}
            <div className="p-3 bg-gray-100 border-t border-gray-200">
              <p className="text-xs text-gray-500 mb-2">You can select a topic below or ask your own question.</p>
              <div className="grid grid-cols-2 gap-2">
                <button className="bg-white border border-blue-500 text-blue-500 text-xs py-2 px-3 rounded-md hover:bg-blue-50">
                  Free Trial
                </button>
                <button className="bg-white border border-blue-500 text-blue-500 text-xs py-2 px-3 rounded-md hover:bg-blue-50">
                  Getting Started
                </button>
                <button className="bg-white border border-blue-500 text-blue-500 text-xs py-2 px-3 rounded-md hover:bg-blue-50 col-span-2">
                  Pricing
                </button>
              </div>
            </div>

            {/* Input Area */}
            <form
              onSubmit={handleChatSubmit}
              className="flex items-center gap-2 p-3 border-t border-gray-200 bg-white"
            >
              <input
                type="text"
                placeholder="Type here and press Enter to chat"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 border rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"
                disabled={chatLoading}
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </ErrorBoundary>
  );
};

export default LogsViewer;
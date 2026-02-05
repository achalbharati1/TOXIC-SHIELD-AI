import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { getLogs } from "../services/api";

export default function Logs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const fetchLogs = async () => {
      try {
        const data = await getLogs(); // ✅ uses /logs/{user_id}
        if (!cancelled) setLogs(data);
      } catch (err) {
        console.error("Failed to load logs");
      }
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <>
      <Navbar />
      <div className="container">
        <h2 className="page-title">Toxic Comment Logs</h2>

        <div className="card section">
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr className="muted">
                <th align="left">Comment</th>
                <th>Score</th>
                <th>Labels</th>
                <th>Action</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log, i) => (
                <tr key={i} style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                  <td style={{ padding: "8px 0" }}>{log.text}</td>
                  <td align="center">{log.toxicity_score}</td>
                  <td align="center">{(log.labels || []).join(", ")}</td>
                  <td align="center">{log.action}</td>
                  <td align="center">{log.created_at}</td>
                </tr>
              ))}

              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted" style={{ padding: "12px 0" }}>
                    No logs yet. Browse some social media with the extension ON.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

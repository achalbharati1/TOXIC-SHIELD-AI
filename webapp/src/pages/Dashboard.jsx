// import Navbar from "../components/Navbar";
// import StatCard from "../components/StatCard";
// import { useEffect, useState } from "react";
// import { getSummary, getTimeline, getCategories } from "../services/api";
// import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Legend } from "recharts";

// export default function Dashboard() {
//   const [summary, setSummary] = useState(null);
//   const [timeline, setTimeline] = useState([]);
//   const [categories, setCategories] = useState([]);

//   useEffect(() => {
//     (async () => {
//       const s = await getSummary();
//       setSummary(s);

//       const t = await getTimeline();
//       setTimeline(t);

//       const c = await getCategories();
//       const arr = Object.entries(c).map(([name, value]) => ({ name, value }));
//       setCategories(arr);
//     })();
//   }, []);

//   return (
//     <>
//       <Navbar />
//       <div className="container">
//         <h2 className="page-title">Dashboard</h2>

//         <div className="grid-4">
//           <div className="card stat">
//             <div className="stat-value">{summary ? summary.total_comments : "—"}</div>
//             <div className="stat-label">Total comments</div>
//           </div>
//           <div className="card stat">
//             <div className="stat-value">{summary ? summary.toxic_comments : "—"}</div>
//             <div className="stat-label">Toxic detected</div>
//           </div>
//           <div className="card stat">
//             <div className="stat-value">{summary ? summary.non_toxic_comments : "—"}</div>
//             <div className="stat-label">Non-toxic</div>
//           </div>
//           <div className="card stat">
//             <div className="stat-value">{summary ? summary.rewritten_comments : "—"}</div>
//             <div className="stat-label">Rewritten</div>
//           </div>
//         </div>

//         <div style={{ height: 14 }} />

//         <div className="grid-2">
//           <div className="card section">
//             <div className="section-title">Toxic timeline</div>
//             <div className="muted" style={{ fontSize: 12, marginBottom: 10 }}>
//               Daily toxic and rewritten counts
//             </div>
//             <div style={{ height: 280 }}>
//               <ResponsiveContainer width="100%" height="100%">
//                 <LineChart data={timeline}>
//                   <XAxis dataKey="date" />
//                   <YAxis />
//                   <Tooltip />
//                   <Line type="monotone" dataKey="toxic" />
//                   <Line type="monotone" dataKey="rewritten" />
//                 </LineChart>
//               </ResponsiveContainer>
//             </div>
//           </div>

//           <div className="card section">
//             <div className="section-title">Toxic categories</div>
//             <div className="muted" style={{ fontSize: 12, marginBottom: 10 }}>
//               Distribution of labels
//             </div>
//             <div style={{ height: 280 }}>
//               <ResponsiveContainer width="100%" height="100%">
//                 <PieChart>
//                   <Pie data={categories} dataKey="value" nameKey="name" outerRadius={95} />
//                   <Tooltip />
//                   <Legend />
//                 </PieChart>
//               </ResponsiveContainer>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }


import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { getSummary, getTimeline, getCategories } from "../services/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Legend,
  Cell
} from "recharts";

const CATEGORY_COLORS = [
  "#4f8cff",
  "#2ecc71",
  "#ff9f43",
  "#ff6b6b",
  "#a55eea",
  "#00cec9",
  "#ffd166",
  "#f72585"
];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [categories, setCategories] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const s = await getSummary();
        const t = await getTimeline();
        const c = await getCategories();

        const arr = Object.entries(c).map(([name, value]) => ({ name, value }));

        if (!cancelled) {
          setSummary(s);
          setTimeline(t);
          setCategories(arr);
          setLastUpdated(new Date());
        }
      } catch (err) {
        // silent fail
      }
    };

    fetchData(); // initial load

    const interval = setInterval(fetchData, 5000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <>
      <Navbar />
      <div className="container">
        <h2 className="page-title">Dashboard</h2>

        <p className="muted" style={{ fontSize: 12, marginBottom: 10 }}>
          Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : "—"}
        </p>

        <div className="grid-4">
          <div className="card stat">
            <div className="stat-value">{summary ? summary.total_comments : "—"}</div>
            <div className="stat-label">Total comments</div>
          </div>

          <div className="card stat">
            <div className="stat-value">{summary ? summary.toxic_comments : "—"}</div>
            <div className="stat-label">Toxic detected</div>
          </div>

          <div className="card stat">
            <div className="stat-value">{summary ? summary.non_toxic_comments : "—"}</div>
            <div className="stat-label">Non-toxic</div>
          </div>

          <div className="card stat">
            <div className="stat-value">{summary ? summary.rewritten_comments : "—"}</div>
            <div className="stat-label">Rewritten</div>
          </div>
        </div>

        <div style={{ height: 14 }} />

        <div className="grid-2">
          <div className="card section">
            <div className="section-title">Toxic timeline</div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 10 }}>
              Daily toxic and rewritten counts (auto-refresh every 5s)
            </div>

            <div style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeline}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="toxic" />
                  <Line type="monotone" dataKey="rewritten" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card section">
            <div className="section-title">Toxic categories</div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 10 }}>
              Distribution of labels (auto-refresh every 5s)
            </div>

            <div style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={95}
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {categories.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

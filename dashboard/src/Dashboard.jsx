import SyncTable from "./SyncTable";

export default function Dashboard() {
  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>LingoSync Dashboard</h1>
      <p style={styles.subtext}>Track synchronization events in real time.</p>

      <div style={styles.card}>
        <SyncTable />
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "40px 20px",
    fontFamily: "sans-serif"
  },
  heading: {
    fontSize: "36px",
    fontWeight: "700",
    marginBottom: "10px",
  },
  subtext: {
    color: "#666",
    marginBottom: "30px",
  },
  card: {
    padding: "20px",
    borderRadius: "12px",
    background: "#fff",
    boxShadow: "0 0 20px rgba(0,0,0,0.08)"
  }
};

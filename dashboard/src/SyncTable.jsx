import {useState, useEffect} from 'react';
import axios from 'axios';

export default function SyncTable(){
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  async function load(){ const r = await axios.get('http://localhost:5000/api/scan-results'); setRows(r.data); }
  useEffect(()=>{ load(); }, []);
  async function push(){
    setBusy(true);
    await axios.post('http://localhost:5000/api/sync/push');
    await load();
    setBusy(false);
  }
  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4">LingoSync</h2>
      <button onClick={push} disabled={busy} className="mb-4 px-4 py-2 border">Run Sync (push)</button>
      <table className="w-full border">
        <thead><tr><th>Key</th><th>File</th></tr></thead>
        <tbody>{rows.map((r,i)=> <tr key={i}><td>{r.key}</td><td>{r.file}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

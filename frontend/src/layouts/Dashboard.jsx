import { useState } from 'react';
import { Sidebar, Card, DataTable, ErrorState, Loading } from '../components';
import { useRecords } from '../hooks/useRecords';
import { mockMode } from '../services/api';
function Records({ config: [path, columns] }) {
  const { rows, error } = useRecords(path);
  return error ? (
    <ErrorState>{error}</ErrorState>
  ) : rows ? (
    <DataTable rows={rows} columns={columns} />
  ) : (
    <Loading />
  );
}
export default function Dashboard({ title, tabs }) {
  const [tab, set] = useState(Object.keys(tabs)[0]);
  return (
    <main className="wrap py-14">
      <p className="eyebrow">
        {mockMode ? 'Demo • synthetic data' : 'Workspace'}
      </p>
      <h1 className="text-5xl my-6">{title}</h1>
      <div className="grid md:grid-cols-[200px_minmax(0,1fr)] gap-5">
        <Sidebar tabs={Object.keys(tabs)} current={tab} onChange={set} />
        <Card>
          <h2>{tab}</h2>
          <Records key={tab} config={tabs[tab]} />
        </Card>
      </div>
    </main>
  );
}

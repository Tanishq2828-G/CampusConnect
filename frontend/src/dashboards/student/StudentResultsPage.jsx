import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import LiveMatchCard from '../../components/LiveMatchCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function StudentResultsPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/matches?status=completed')
      .then((res) => setMatches(res.data.matches || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-au-navy">University Match Results</h2>
        <p className="text-sm text-slate-500">Completed fixtures and official tournament outcomes (Demo Data marked).</p>
      </div>
      {matches.length === 0 ? (
        <EmptyState title="No completed matches" description="Completed match results will appear here." />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => <LiveMatchCard key={m.id} match={m} />)}
        </div>
      )}
    </div>
  );
}

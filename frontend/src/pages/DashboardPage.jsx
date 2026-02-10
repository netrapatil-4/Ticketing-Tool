import React, { useEffect, useState } from 'react';
import { useApi } from '../services/api';
import SummaryCard from '../components/SummaryCard';
import TicketTable from '../components/TicketTable';
import Pagination from '../components/Pagination';

const DashboardPage = () => {
  const api = useApi();
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
  });

  const fetchTickets = async (pageNumber = 1, overrides = {}) => {
    const params = {
      page: pageNumber,
      ...filters,
      ...overrides,
    };
    const res = await api.get('/tickets', { params });
    setTickets(res.data.items);
    setPage(res.data.page);
    setPages(res.data.pages);
  };

  useEffect(() => {
    fetchTickets(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary = tickets.reduce(
    (acc, t) => {
      acc.total += 1;
      if (t.status === 'New' || t.status === 'Assigned' || t.status === 'InProgress') {
        acc.open += 1;
      }
      if (t.status === 'Resolved') acc.resolved += 1;
      if (t.status === 'Closed') acc.closed += 1;
      if (t.slaBreached) acc.slaBreached += 1;
      return acc;
    },
    { total: 0, open: 0, resolved: 0, closed: 0, slaBreached: 0 }
  );

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const nextFilters = { ...filters, [name]: value };
    setFilters(nextFilters);
    fetchTickets(1, { [name]: value });
  };

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <SummaryCard label="Total Tickets" value={summary.total} />
        <SummaryCard label="Open (New / Assigned / InProgress)" value={summary.open} />
        <SummaryCard label="Resolved" value={summary.resolved} />
        <SummaryCard label="Closed" value={summary.closed} />
        <SummaryCard label="SLA Breached" value={summary.slaBreached} />
      </div>

      {/* Filters */}
      <div className="bg-white/90 backdrop-blur rounded-xl shadow-sm p-4 flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Status
          </label>
          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">All</option>
            <option value="New">New</option>
            <option value="Assigned">Assigned</option>
            <option value="InProgress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Priority
          </label>
          <select
            name="priority"
            value={filters.priority}
            onChange={handleFilterChange}
            className="rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">All</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <TicketTable tickets={tickets} />
      <Pagination page={page} pages={pages} onChange={(p) => fetchTickets(p)} />
    </div>
  );
};

export default DashboardPage;


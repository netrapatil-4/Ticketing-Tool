import React, { useEffect, useState } from 'react';
import { useApi } from '../services/api';
import TicketTable from '../components/TicketTable';
import Pagination from '../components/Pagination';

const MyTicketsPage = () => {
  const api = useApi();
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchTickets = async (pageNumber = 1) => {
    const res = await api.get('/tickets', { params: { page: pageNumber } });
    setTickets(res.data.items);
    setPage(res.data.page);
    setPages(res.data.pages);
  };

  useEffect(() => {
    fetchTickets(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">My Tickets</h2>
      <TicketTable tickets={tickets} />
      <Pagination page={page} pages={pages} onChange={fetchTickets} />
    </div>
  );
};

export default MyTicketsPage;


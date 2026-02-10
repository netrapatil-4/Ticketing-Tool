import React from 'react';
import { Link } from 'react-router-dom';
import Badge from './Badge';

const statusOrder = ['New', 'Assigned', 'InProgress', 'Resolved', 'Closed'];

const TicketTable = ({ tickets }) => {
  const renderStageIndicator = (status) => {
    const currentIndex = statusOrder.indexOf(status);

    return (
      <div className="flex items-center gap-1 mt-1">
        {statusOrder.map((stage, index) => {
          const isCompleted = index <= currentIndex;
          return (
            <div
              key={stage}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                isCompleted ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            />
          );
        })}
      </div>
    );
  };

  const renderSla = (ticket) => {
    if (!ticket.slaDeadline) return null;
    const deadline = new Date(ticket.slaDeadline);
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();

    const minutes = Math.round(Math.abs(diffMs) / 60000);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    const label =
      diffMs >= 0 ? `SLA in ${hours}h ${mins}m` : `SLA breached by ${hours}h ${mins}m`;

    return (
      <div className="mt-1 flex items-center gap-2 text-[11px] text-gray-500">
        <Badge type="sla" value={ticket.slaBreached ? 'Breached' : 'Ok'} />
        <span>{label}</span>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50/80 backdrop-blur">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Title
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Priority
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Assigned To
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              SLA
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Created At
            </th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {tickets.map((t) => (
            <tr
              key={t._id}
              className="hover:bg-gray-50/80 transition-colors"
            >
              <td className="px-4 py-3 text-sm text-gray-900">
                <Link
                  to={`/tickets/${t._id}`}
                  className="font-medium text-primary-700 hover:underline"
                >
                  {t.title}
                </Link>
              </td>
              <td className="px-4 py-3 text-sm">
                <Badge type="priority" value={t.priority} />
              </td>
              <td className="px-4 py-3 text-sm">
                <div>
                  <Badge type="status" value={t.status} />
                  {renderStageIndicator(t.status)}
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {t.assignedTo?.name || 'Unassigned'}
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {renderSla(t)}
              </td>
              <td className="px-4 py-3 text-sm text-gray-500">
                {new Date(t.createdAt).toLocaleString()}
              </td>
              <td className="px-4 py-3 text-right text-sm">
                <Link
                  to={`/tickets/${t._id}`}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
          {tickets.length === 0 && (
            <tr>
              <td
                className="px-4 py-10 text-sm text-gray-500 text-center"
                colSpan={7}
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="h-16 w-16 rounded-full bg-gray-50 flex items-center justify-center text-3xl">
                    🗂️
                  </div>
                  <div className="font-medium text-gray-700">No tickets yet</div>
                  <div className="text-xs text-gray-500">
                    When tickets are created, they&apos;ll appear here with live SLA status.
                  </div>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TicketTable;


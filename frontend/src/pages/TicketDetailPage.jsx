import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';

const TicketDetailPage = () => {
  const { id } = useParams();
  const api = useApi();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/tickets/${id}`);
      setTicket(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load ticket');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAssignToMe = async () => {
    setActionError('');
    try {
      await api.patch(`/tickets/${id}/assign`);
      fetchTicket();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to assign ticket');
    }
  };

  const handleStatusChange = async (status) => {
    setActionError('');
    try {
      await api.patch(`/tickets/${id}/status`, { status });
      fetchTicket();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const isAgent = user?.role === 'Agent';
  const isAdmin = user?.role === 'Admin';
  const isRequester = user?.role === 'Requester';

  const isAssignedToUser =
    ticket && ticket.assignedTo && ticket.assignedTo._id === user?.id;

  const canAssignToSelf = isAgent && ticket && !ticket.assignedTo;
  const canStartProgress =
    isAgent && ticket?.status === 'Assigned' && isAssignedToUser;
  const canResolve =
    isAgent && ticket?.status === 'InProgress' && isAssignedToUser;
  const canAdminClose = isAdmin && ticket?.status === 'Resolved';
  const canAdminReopenToAssigned =
    isAdmin && ticket?.status === 'Closed';

  const slaInfo = () => {
    if (!ticket?.slaDeadline) return null;
    const deadline = new Date(ticket.slaDeadline);
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();
    const minutes = Math.round(Math.abs(diffMs) / 60000);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const label =
      diffMs >= 0 ? `SLA in ${hours}h ${mins}m` : `SLA breached by ${hours}h ${mins}m`;
    return label;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-md px-3 py-2">
        {error}
      </div>
    );
  }

  if (!ticket) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{ticket.title}</h2>
              <p className="text-xs text-gray-500">
                Created by {ticket.createdBy?.name} on{' '}
                {new Date(ticket.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex flex-wrap gap-2 items-center">
                <Badge type="priority" value={ticket.priority} />
                <Badge type="status" value={ticket.status} />
              </div>
              {ticket.slaDeadline && (
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Badge
                    type="sla"
                    value={ticket.slaBreached ? 'Breached' : 'Ok'}
                  />
                  <span>{slaInfo()}</span>
                </div>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Description</h3>
            <p className="text-sm text-gray-800 whitespace-pre-line">
              {ticket.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-gray-700">
            <div>
              <div className="text-xs text-gray-500">Assigned To</div>
              <div>{ticket.assignedTo?.name || 'Unassigned'}</div>
            </div>
          </div>
        </div>

        {/* Stage history timeline */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Stage History</h3>
          {ticket.stageHistory?.length ? (
            <ol className="relative border-l border-gray-200 pl-4 space-y-4">
              {ticket.stageHistory.map((step, idx) => (
                <li key={idx} className="relative">
                  <div className="absolute -left-[9px] top-1 h-3 w-3 rounded-full bg-primary-500" />
                  <div className="text-xs text-gray-500">
                    {new Date(step.timestamp).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-800">
                    {step.previousStatus
                      ? `${step.previousStatus} → ${step.newStatus}`
                      : `Created in ${step.newStatus}`}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-gray-500">No stage changes recorded yet.</p>
          )}
        </div>
      </div>

      {/* AI + actions */}
      <div className="space-y-4">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">AI Suggestion</h3>
          <div className="flex items-start gap-3">
            <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 text-primary-600">
              💡
            </div>
            <p className="text-sm text-gray-800">{ticket.aiSuggestion}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-3">
          <h3 className="text-sm font-semibold text-gray-900">Actions</h3>
          {actionError && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-100 rounded-md px-3 py-2">
              {actionError}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {isRequester && (
              <div className="text-xs text-gray-500">
                As a requester you can view this ticket but cannot change its status.
              </div>
            )}
            {canAssignToSelf && (
              <button
                onClick={handleAssignToMe}
                className="inline-flex items-center rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-200"
              >
                Assign to me
              </button>
            )}
            {canStartProgress && (
              <button
                onClick={() => handleStatusChange('InProgress')}
                className="inline-flex items-center rounded-md bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700"
              >
                Start Progress
              </button>
            )}
            {canResolve && (
              <button
                onClick={() => handleStatusChange('Resolved')}
                className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
              >
                Mark as Resolved
              </button>
            )}
            {canAdminClose && (
              <button
                onClick={() => handleStatusChange('Closed')}
                className="inline-flex items-center rounded-md bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-black"
              >
                Close Ticket
              </button>
            )}
            {canAdminReopenToAssigned && (
              <button
                onClick={() => handleStatusChange('Assigned')}
                className="inline-flex items-center rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700"
              >
                Reopen to Assigned
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailPage;


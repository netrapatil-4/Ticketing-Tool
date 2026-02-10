import React, { useEffect, useMemo, useState } from 'react';
import { useApi } from '../services/api';

const localFallbackSuggest = (description) => {
  const text = description.toLowerCase();
  if (!text.trim()) {
    return 'As you describe the issue, we will suggest first troubleshooting steps here.';
  }
  if (text.includes('server')) {
    return 'AI Suggestion: Check server logs for recent errors and restarts.';
  }
  if (text.includes('payment')) {
    return 'AI Suggestion: Verify payment gateway status and recent transaction logs.';
  }
  if (text.includes('login')) {
    return 'AI Suggestion: Check authentication logs and verify user account status.';
  }
  return 'AI Suggestion: Collect detailed steps to reproduce, check recent deployments, and review related service health dashboards.';
};

const RaiseTicketPage = () => {
  const api = useApi();
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
  });
  const [loading, setLoading] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);
  const [error, setError] = useState('');

  const [aiSuggestion, setAiSuggestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const fallbackSuggestion = useMemo(
    () => localFallbackSuggest(form.description),
    [form.description]
  );

  useEffect(() => {
    if (!form.description.trim()) {
      setAiSuggestion('');
      setAiError('');
      setAiLoading(false);
      return;
    }

    setAiLoading(true);
    setAiError('');

    const handle = setTimeout(async () => {
      try {
        const res = await api.post('/ai/suggest', {
          description: form.description,
        });
        setAiSuggestion(res.data.suggestion);
      } catch (err) {
        setAiError(err.response?.data?.message || 'Failed to fetch AI suggestion');
        setAiSuggestion('');
      } finally {
        setAiLoading(false);
      }
    }, 700);

    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.description]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleUseSuggestion = () => {
    const suggestionToUse = aiSuggestion || fallbackSuggestion;
    if (!suggestionToUse) return;
    setForm((prev) => ({
      ...prev,
      description: `${prev.description}\n\n${suggestionToUse}`.trim(),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/tickets', {
        ...form,
        aiSuggestion: aiSuggestion || fallbackSuggestion,
      });
      setCreatedTicket(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Raise Ticket</h2>
          {error && (
            <div className="mb-4 text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-md px-3 py-2">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                required
                rows={5}
                value={form.description}
                onChange={handleChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="rounded-md border-gray-300 text-sm shadow-sm focus:border-primary-500 focus:ring-primary-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center items-center rounded-md bg-primary-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700 disabled:opacity-60"
            >
              {loading ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </form>
        </div>
      </div>

      {/* AI Suggestion panel */}
      <div className="lg:col-span-1">
        <div className="h-full rounded-2xl bg-gradient-to-br from-primary-50 via-white to-sky-50 shadow-sm p-6 flex flex-col relative overflow-hidden">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary-100 opacity-30" />
          <div className="absolute -left-16 bottom-0 h-40 w-40 rounded-full bg-sky-100 opacity-20" />

          <div className="relative z-10">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">AI Suggestion</h3>
            <p className="text-xs text-gray-500 mb-4">
              Suggestions update live as you describe the issue. Final suggestion is
              persisted on the ticket.
            </p>
          </div>

          <div className="relative z-10 flex-1 flex items-start">
            <div className="flex items-start gap-3 w-full">
              <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary-600 text-white shadow-md">
                💡
              </div>
              <div className="space-y-2 flex-1">
                {aiLoading && (
                  <div className="text-xs text-gray-500 flex items-center gap-2">
                    <span className="h-3 w-3 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    <span>Generating suggestion...</span>
                  </div>
                )}
                {aiError && (
                  <div className="text-xs text-rose-700 bg-rose-50 border border-rose-100 rounded-md px-2 py-1">
                    {aiError}
                  </div>
                )}
                <p className="text-sm text-gray-800 whitespace-pre-line">
                  {createdTicket?.aiSuggestion ||
                    aiSuggestion ||
                    fallbackSuggestion}
                </p>
                <button
                  type="button"
                  onClick={handleUseSuggestion}
                  className="mt-2 inline-flex items-center rounded-md bg-primary-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-primary-700"
                >
                  Use Suggestion
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RaiseTicketPage;


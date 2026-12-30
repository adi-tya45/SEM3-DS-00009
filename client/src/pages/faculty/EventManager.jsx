import { useEffect, useState } from 'react';
import { Calendar, MapPin, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function EventManager() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    type: 'event',
    date: '',
    venue: '',
    description: '',
    isPaid: false,
    price: 0,
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events');
      setEvents(data.events || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', form);
      toast.success('Event published');
      setForm({
        title: '',
        type: 'event',
        date: '',
        venue: '',
        description: '',
        isPaid: false,
        price: 0,
      });
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create event');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Event Manager</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Create campus events, workshops, hackathons, and competitions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleCreate}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 h-fit"
        >
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-400" />
            Publish Event
          </h2>

          <input
            type="text"
            required
            placeholder="Event Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
            >
              <option value="event">Event</option>
              <option value="workshop">Workshop</option>
              <option value="hackathon">Hackathon</option>
              <option value="competition">Competition</option>
            </select>
            <input
              type="text"
              required
              placeholder="Venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Date & Time</label>
            <input
              type="datetime-local"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Event Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
          />

          <div className="flex items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPaid}
                onChange={(e) => setForm({ ...form, isPaid: e.target.checked })}
                className="accent-indigo-500"
              />
              Paid Event
            </label>

            {form.isPaid && (
              <input
                type="number"
                min={1}
                placeholder="Price (₹)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-28 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
              />
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
          >
            Publish Event
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-sm text-zinc-400">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-sm text-zinc-500">
              No events created yet.
            </div>
          ) : (
            events.map((ev) => (
              <div
                key={ev._id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-zinc-100">{ev.title}</h3>
                    <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 text-xs capitalize">
                      {ev.type}
                    </span>
                  </div>
                  {ev.description && <p className="text-xs text-zinc-400 mt-1">{ev.description}</p>}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(ev.date).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {ev.venue}
                    </span>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${
                    ev.isPaid
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {ev.isPaid ? `₹${ev.price}` : 'Free'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Calendar, MapPin, Ticket, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import PaymentModal from '../../components/PaymentModal';
import StatusBadge from '../../components/StatusBadge';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingEvent, setPayingEvent] = useState(null);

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

  const completeRegistration = async (eventId, paymentId = '') => {
    try {
      const { data } = await api.post(`/events/${eventId}/register`, { paymentId });
      toast.success('Successfully registered!');
      if (data.flagged) {
        toast('Note: High registration activity detected & logged for review.', { icon: '⚠️' });
      }
      setPayingEvent(null);
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    }
  };

  const handleRegisterClick = (ev) => {
    if (ev.isPaid) {
      setPayingEvent(ev);
    } else {
      completeRegistration(ev._id);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Campus Events</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Discover workshops, hackathons, and campus competitions.
        </p>
      </div>

      {loading ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
          Loading events...
        </div>
      ) : events.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-500">
          No upcoming events right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((ev) => {
            const reg = ev.myRegistration;
            return (
              <div
                key={ev._id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 capitalize">
                      {ev.type}
                    </span>
                    <span className="text-xs font-semibold text-zinc-200">
                      {ev.isPaid ? `₹${ev.price}` : 'Free'}
                    </span>
                  </div>

                  <h3 className="font-semibold text-lg text-zinc-100">{ev.title}</h3>
                  {ev.description && <p className="text-xs text-zinc-400">{ev.description}</p>}

                  <div className="space-y-1 pt-2 text-xs text-zinc-400">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                      {new Date(ev.date).toLocaleString()}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                      {ev.venue}
                    </p>
                  </div>
                </div>

                {reg ? (
                  <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                    <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Registered
                    </span>
                    <StatusBadge status={reg.paymentStatus} />
                  </div>
                ) : (
                  <button
                    onClick={() => handleRegisterClick(ev)}
                    className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <Ticket className="w-4 h-4" />
                    {ev.isPaid ? `Pay ₹${ev.price} & Register` : 'Register Now'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {payingEvent && (
        <PaymentModal
          event={payingEvent}
          onClose={() => setPayingEvent(null)}
          onSuccess={(paymentId) => completeRegistration(payingEvent._id, paymentId)}
        />
      )}
    </div>
  );
}

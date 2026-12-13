
import { useEffect, useState } from 'react';
import api from '../services/api';

const initialForm = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  date: '',
  ticketPrice: '',
  seatsAvailable: '',
};

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [seatInputs, setSeatInputs] = useState({});

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError('');

      // The normal events endpoint returns upcoming events.
      const response = await api.get('/events');

      setEvents(
        Array.isArray(response.data)
          ? response.data
          : response.data.events || []
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setMessage('');

      const payload = {
        ...form,
        date: new Date(form.date).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      };

      if (editingId) {
        // Event code is immutable after creation.
        delete payload.eventCode;

        await api.put(`/events/${editingId}`, payload);
        setMessage('Event updated successfully!');
      } else {
        await api.post('/events', payload);
        setMessage('Event created successfully!');
      }

      resetForm();
      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (event) => {
    setEditingId(event._id);

    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date: new Date(event.date).toISOString().slice(0, 16),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable),
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      setError('');
      setMessage('');

      await api.delete(`/events/${eventId}`);

      setMessage('Event deleted successfully!');
      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete event.');
    }
  };

  const handleAddSeats = async (eventId) => {
    const seats = Number(seatInputs[eventId]);

    if (!Number.isInteger(seats) || seats <= 0) {
      setError('Enter a valid positive whole number of seats.');
      return;
    }

    try {
      setError('');
      setMessage('');

      await api.patch(`/events/${eventId}/seats`, { seats });

      setMessage('Seats added successfully!');

      setSeatInputs((prev) => ({
        ...prev,
        [eventId]: '',
      }));

      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add seats.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-slate-900">
          Admin Dashboard
        </h1>

        <p className="mb-8 text-slate-600">
          Manage your events and ticket availability.
        </p>

        {message && (
          <p className="mb-4 rounded-lg bg-green-50 p-4 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        {/* Create / Edit Event */}
        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-xl bg-white p-6 shadow-sm"
        >
          <h2 className="mb-5 text-xl font-semibold">
            {editingId ? 'Edit Event' : 'Create New Event'}
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {!editingId && (
              <input
                name="eventCode"
                value={form.eventCode}
                onChange={handleChange}
                placeholder="Event code (e.g. EVT004)"
                required
                className="rounded-lg border border-slate-300 p-3"
              />
            )}

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Event name"
              required
              className="rounded-lg border border-slate-300 p-3"
            />

            <input
              name="venue"
              value={form.venue}
              onChange={handleChange}
              placeholder="Venue"
              required
              className="rounded-lg border border-slate-300 p-3"
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="rounded-lg border border-slate-300 p-3"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
              <option value="other">Other</option>
            </select>

            <input
              type="datetime-local"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
              className="rounded-lg border border-slate-300 p-3"
            />

            <input
              type="number"
              name="ticketPrice"
              value={form.ticketPrice}
              onChange={handleChange}
              placeholder="Ticket price"
              min="0"
              required
              className="rounded-lg border border-slate-300 p-3"
            />

            <input
              type="number"
              name="seatsAvailable"
              value={form.seatsAvailable}
              onChange={handleChange}
              placeholder="Available seats"
              min="0"
              required
              className="rounded-lg border border-slate-300 p-3"
            />
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:bg-slate-400"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Event'
                  : 'Create Event'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-6 py-3"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {/* Event Management */}
        <h2 className="mb-5 text-2xl font-semibold text-slate-900">
          Manage Events
        </h2>

        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <p className="rounded-xl bg-white p-8 text-center text-slate-600">
            No upcoming events found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {events.map((event) => (
              <div
                key={event._id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-xl font-semibold">{event.name}</h3>

                <p className="mt-2 text-slate-600">{event.venue}</p>

                <p className="mt-1 text-slate-600">
                  {new Date(event.date).toLocaleString()}
                </p>

                <p className="mt-1 text-slate-600">
                  Price: ₹{event.ticketPrice}
                </p>

                <p className="mt-1 text-slate-600">
                  Available seats: {event.seatsAvailable}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    onClick={() => handleEdit(event)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(event._id)}
                    className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-4">
                  <label className="mb-2 block text-sm font-medium">
                    Add more seats
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      value={seatInputs[event._id] ?? ''}
                      onChange={(e) =>
                        setSeatInputs((prev) => ({
                          ...prev,
                          [event._id]: e.target.value,
                        }))
                      }
                      placeholder="Number of seats"
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 p-2"
                    />

                    <button
                      onClick={() => handleAddSeats(event._id)}
                      className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                    >
                      Add Seats
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;

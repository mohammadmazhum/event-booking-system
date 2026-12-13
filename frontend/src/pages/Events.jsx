import { useEffect, useState } from 'react';
import api from '../services/api';

const initialFilters = {
  name: '',
  venue: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  date: '',
};

function Events() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ticketCounts, setTicketCounts] = useState({});
  const [bookingEvent, setBookingEvent] = useState(null);
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');

  const fetchEvents = async (searchFilters = {}) => {
    try {
      setLoading(true);
      setError('');

      const hasFilters = Object.values(searchFilters).some(
        (value) => value !== ''
      );

      const response = hasFilters
        ? await api.get('/events/search', { params: searchFilters })
        : await api.get('/events');

      const data = response.data;
      setEvents(Array.isArray(data) ? data : data.events || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load events.');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const searchFilters = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== '')
    );

    fetchEvents(searchFilters);
  };

  const handleClear = () => {
    setFilters(initialFilters);
    fetchEvents();
  };

  const handleTicketChange = (eventId, value, maxSeats) => {
  const tickets = Number(value);

  if (value === '') {
    setTicketCounts((prev) => ({ ...prev, [eventId]: '' }));
    return;
  }

  if (Number.isInteger(tickets) && tickets >= 1 && tickets <= maxSeats) {
    setTicketCounts((prev) => ({ ...prev, [eventId]: tickets }));
  }
};

const handleBooking = async (event) => {
  const tickets = Number(ticketCounts[event._id] || 1);

  if (!Number.isInteger(tickets) || tickets < 1) {
    setBookingError('Please select at least one ticket.');
    return;
  }

  try {
    setBookingEvent(event._id);
    setBookingError('');
    setBookingMessage('');

    const response = await api.post(`/events/${event._id}/book`, {
      tickets,
    });

    setBookingMessage(
      response.data.message || 'Tickets booked successfully!'
    );

    // Refresh event data so the available seats are updated.
    await fetchEvents(
      Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== '')
      )
    );

    setTicketCounts((prev) => ({ ...prev, [event._id]: 1 }));
  } catch (err) {
    setBookingError(
      err.response?.data?.message || 'Booking failed. Please try again.'
    );
  } finally {
    setBookingEvent(null);
  }
};

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-slate-900">
          Upcoming Events
        </h1>
        <p className="mb-8 text-slate-600">
          Discover and explore upcoming events.
        </p>

        {/* Search form */}
        <form
          onSubmit={handleSearch}
          className="mb-8 grid grid-cols-1 gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-3"
        >
          <input
            name="name"
            value={filters.name}
            onChange={handleChange}
            placeholder="Search by event name"
            className="rounded-lg border border-slate-300 p-3"
          />

          <input
            name="venue"
            value={filters.venue}
            onChange={handleChange}
            placeholder="Search by venue"
            className="rounded-lg border border-slate-300 p-3"
          />

          <select
            name="category"
            value={filters.category}
            onChange={handleChange}
            className="rounded-lg border border-slate-300 p-3"
          >
            <option value="">All categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
            <option value="other">Other</option>
          </select>

          <input
            type="number"
            name="minPrice"
            value={filters.minPrice}
            onChange={handleChange}
            placeholder="Minimum price"
            min="0"
            className="rounded-lg border border-slate-300 p-3"
          />

          <input
            type="number"
            name="maxPrice"
            value={filters.maxPrice}
            onChange={handleChange}
            placeholder="Maximum price"
            min="0"
            className="rounded-lg border border-slate-300 p-3"
          />

          <input
            type="date"
            name="date"
            value={filters.date}
            onChange={handleChange}
            className="rounded-lg border border-slate-300 p-3"
          />

          <div className="flex gap-3 md:col-span-3">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Search
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-100"
            >
              Clear
            </button>
          </div>
        </form>

        {bookingMessage && (
          <p className="mb-4 rounded-lg bg-green-50 p-4 text-green-700">
            {bookingMessage}
          </p>
        )}

        {bookingError && (
          <p className="mb-4 rounded-lg bg-red-50 p-4 text-red-700">
              {bookingError}
          </p>
        )}

        {/* Event results */}
        {loading ? (
          <p className="py-10 text-center text-slate-600">
            Loading events...
          </p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>
        ) : events.length === 0 ? (
          <p className="py-10 text-center text-slate-600">
            No events found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <div
                key={event._id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {event.name}
                  </h2>

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                    {event.category}
                  </span>
                </div>

                <p className="mb-2 text-slate-600">
                  <strong>Venue:</strong> {event.venue}
                </p>

                <p className="mb-2 text-slate-600">
                  <strong>Date:</strong>{' '}
                  {new Date(event.date).toLocaleString()}
                </p>

                <p className="mb-2 text-slate-600">
                  <strong>Ticket price:</strong> ₹{event.ticketPrice}
                </p>

                <p className="text-slate-600">
                  <strong>Available seats:</strong> {event.seatsAvailable}
                </p>

                <div className="mt-5 border-t border-slate-200 pt-4">
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                        Number of tickets
                    </label>

                    <input
                        type="number"
                        min="1"
                        max={event.seatsAvailable}
                        value={ticketCounts[event._id] ?? 1}
                        onChange={(e) =>
                        handleTicketChange(event._id, e.target.value, event.seatsAvailable)
                        }
                        disabled={
                        event.seatsAvailable === 0 ||
                        new Date(event.date) <= new Date()
                        }
                        className="w-full rounded-lg border border-slate-300 p-2"
                    />

                    <p className="mt-2 text-sm text-slate-600">
                        Total: ₹
                        {event.ticketPrice * Number(ticketCounts[event._id] || 1)}
                    </p>

                    <button
                        onClick={() => handleBooking(event)}
                        disabled={
                        bookingEvent === event._id ||
                        event.seatsAvailable === 0 ||
                        new Date(event.date) <= new Date()
                        }
                        className="mt-3 w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                    >
                        {event.seatsAvailable === 0
                        ? 'Sold Out'
                        : new Date(event.date) <= new Date()
                            ? 'Event Started'
                            : bookingEvent === event._id
                            ? 'Booking...'
                            : 'Book Tickets'}
                    </button>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Event code: {event.eventCode}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Events;
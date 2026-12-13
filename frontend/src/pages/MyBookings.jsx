
import { useEffect, useState } from 'react';
import api from '../services/api';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/bookings/me');

      setBookings(
        Array.isArray(response.data)
          ? response.data
          : response.data.bookings || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load bookings.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError('');
      setMessage('');

      const response = await api.delete(
        `/bookings/${bookingId}/cancel`
      );

      setMessage(
        response.data.message || 'Booking cancelled successfully.'
      );

      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to cancel booking.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <p className="p-10 text-center">Loading bookings...</p>;
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-3xl font-bold text-slate-900">
          My Bookings
        </h1>

        <p className="mb-8 text-slate-600">
          View and manage your event bookings.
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

        {bookings.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold">No bookings yet</h2>
            <p className="mt-2 text-slate-500">
              Browse events and book your tickets.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const event = booking.event;
              const eventStarted = event
                ? new Date(event.date) <= new Date()
                : true;

              return (
                <div
                  key={booking._id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900">
                        {event?.name || 'Event unavailable'}
                      </h2>

                      <p className="mt-2 text-slate-600">
                        Venue: {event?.venue || 'N/A'}
                      </p>

                      <p className="text-slate-600">
                        Date:{' '}
                        {event
                          ? new Date(event.date).toLocaleString()
                          : 'N/A'}
                      </p>
                    </div>

                    <span
                      className={`h-fit rounded-full px-4 py-2 text-sm font-medium ${
                        booking.status === 'confirmed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
                    <div>
                      <p className="text-sm text-slate-500">Tickets</p>
                      <p className="font-semibold">{booking.tickets}</p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-500">Total price</p>
                      <p className="font-semibold">
                        ₹{booking.totalPrice}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-500">Booking date</p>
                      <p className="font-semibold">
                        {new Date(booking.bookingDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {booking.status === 'confirmed' && !eventStarted && (
                    <button
                      onClick={() => handleCancel(booking._id)}
                      disabled={cancellingId === booking._id}
                      className="mt-5 rounded-lg bg-red-600 px-5 py-2 font-medium text-white hover:bg-red-700 disabled:bg-slate-400"
                    >
                      {cancellingId === booking._id
                        ? 'Cancelling...'
                        : 'Cancel Booking'}
                    </button>
                  )}

                  {booking.status === 'confirmed' && eventStarted && (
                    <p className="mt-5 text-sm text-slate-500">
                      Cancellation is unavailable because the event has started.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;

const bookings = [
    {
        id: 1,
        car: 'Toyota Camry',
        customer: 'Demo Customer A',
        startDate: '2027-01-10',
        endDate: '2027-01-13',
        status: 'confirmed'
    },
    {
        id: 2,
        car: 'Hyundai Tucson',
        customer: 'Demo Customer B',
        startDate: '2027-01-20',
        endDate: '2027-01-23',
        status: 'pending'
    }
];

let nextId = 3;

export function listBookings(status) {
    if (status) {
        return bookings.filter((b) => b.status === status);
    }
    return bookings;
}

export function getBookingById(id) {
    return bookings.find((b) => b.id === id);
}

export function addBooking(data) {
    const booking = { id: nextId, ...data };
    nextId++;
    bookings.push(booking);
    return booking;
}

export function replaceBooking(id, data) {
    const index = bookings.findIndex((b) => b.id === id);

    if (index === -1) {
        return null;
    }

    bookings[index] = { id, ...data };
    return bookings[index];
}

export function removeBooking(id) {
    const index = bookings.findIndex((b) => b.id === id);

    if (index === -1) {
        return false;
    }

    bookings.splice(index, 1);
    return true;
}
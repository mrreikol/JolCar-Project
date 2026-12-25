import * as model from '../models/bookingModel.js';

const statuses = ['pending', 'confirmed', 'cancelled'];

function isValidDate(value) {
    if (typeof value !== 'string') {
        return false;
    }

    const date = new Date(value);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function validateBooking(data) {
        if (!data) {
        return 'A booking object is required';
    }

    if (typeof data !== 'object') {
        return 'A booking object is required';
    }

    if (Array.isArray(data)) {
        return 'A booking object is required';
    }
    if (typeof data.car !== 'string' || !data.car.trim()) {
        return 'Car is required and must be a string';
    }

    if (typeof data.customer !== 'string' || !data.customer.trim()) {
        return 'Customer is required and must be a string';
    }

    if (!isValidDate(data.startDate) || !isValidDate(data.endDate)) {
        return 'Dates must be valid and use YYYY-MM-DD';
    }

    if (data.startDate >= data.endDate) {
        return 'End date must be after start date';
    }

    if (!statuses.includes(data.status)) {
        return 'Status must be pending, confirmed or cancelled';
    }

    return null;
}

function bookingData(body) {
    return {
        car: body.car.trim(),
        customer: body.customer.trim(),
        startDate: body.startDate,
        endDate: body.endDate,
        status: body.status
    };
}

export function list(req, res) {
    const status = req.query.status;

    if (status !== undefined && !statuses.includes(status)) {
        return res.status(400).json({
            message: 'Invalid status filter'
        });
    }

    res.status(200).json(model.listBookings(status));
}

export function getOne(req, res) {
    const booking = model.getBookingById(req.bookingId);

    if (!booking) {
        return res.status(404).json({
            message: 'Booking not found'
        });
    }

    res.status(200).json(booking);
}

export function create(req, res) {
    const error = validateBooking(req.body);

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    const booking = model.addBooking(bookingData(req.body));

    res.status(201).json(booking);
}

export function update(req, res) {
    const error = validateBooking(req.body);

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    const booking = model.replaceBooking(
        req.bookingId,
        bookingData(req.body)
    );

    if (!booking) {
        return res.status(404).json({
            message: 'Booking not found'
        });
    }

    res.status(200).json(booking);
}

export function remove(req, res) {
    const removed = model.removeBooking(req.bookingId);

    if (!removed) {
        return res.status(404).json({
            message: 'Booking not found'
        });
    }

    res.status(204).end();
}
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Alert = require('../models/Alert');

const getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate('createdBy', 'name role')
      .sort({ date: 1 })
      .lean();

    if (req.user.role === 'student') {
      const regs = await Registration.find({ studentId: req.user._id }).lean();
      const regMap = new Map(regs.map((r) => [r.eventId.toString(), r]));
      const enriched = events.map((ev) => ({
        ...ev,
        myRegistration: regMap.get(ev._id.toString()) || null,
      }));
      return res.status(200).json({ events: enriched });
    }

    return res.status(200).json({ events });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to fetch events' });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, description, type, date, venue, isPaid, price } = req.body;
    if (!title || !date || !venue) {
      return res.status(400).json({ error: 'Title, date, and venue are required' });
    }

    const paidFlag = Boolean(isPaid);
    const eventPrice = paidFlag ? Number(price || 0) : 0;

    const event = await Event.create({
      title,
      description: description || '',
      type: type || 'event',
      date,
      venue,
      isPaid: paidFlag,
      price: eventPrice,
      createdBy: req.user._id,
    });

    return res.status(201).json({ event });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to create event' });
  }
};

const registerForEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentId } = req.body || {};

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const existing = await Registration.findOne({
      eventId: id,
      studentId: req.user._id,
    });
    if (existing) {
      return res.status(400).json({ error: 'Already registered for this event' });
    }

    if (event.isPaid && !paymentId) {
      return res.status(400).json({ error: 'Payment is required for this paid event' });
    }

    const registration = await Registration.create({
      eventId: id,
      studentId: req.user._id,
      paymentStatus: event.isPaid ? 'paid' : 'free',
      paymentId: event.isPaid ? paymentId : '',
    });

    // Smart Rule: Check 24-hour registration velocity (> 5 triggers Alert, no hard-block)
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentCount = await Registration.countDocuments({
      studentId: req.user._id,
      registeredAt: { $gte: since },
    });

    let flagged = false;
    if (recentCount > 5) {
      flagged = true;
      await Alert.create({
        studentId: req.user._id,
        reason: `High event registration velocity: ${recentCount} registrations within 24 hours (latest: "${event.title}")`,
      });
    }

    return res.status(201).json({ registration, flagged });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Registration failed' });
  }
};

const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate('studentId', 'name email rollNo department')
      .sort({ resolved: 1, createdAt: -1 });

    return res.status(200).json({ alerts });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to fetch alerts' });
  }
};

const resolveAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const alert = await Alert.findByIdAndUpdate(
      id,
      { resolved: true },
      { returnDocument: 'after' }
    ).populate('studentId', 'name email rollNo department');

    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    return res.status(200).json({ alert });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to resolve alert' });
  }
};

module.exports = {
  getEvents,
  createEvent,
  registerForEvent,
  getAlerts,
  resolveAlert,
};

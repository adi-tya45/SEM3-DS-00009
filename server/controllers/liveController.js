const LiveStatus = require('../models/LiveStatus');
const Event = require('../models/Event');

const ensureDefaults = async () => {
  const locations = ['Library', 'Cafeteria'];
  for (const location of locations) {
    await LiveStatus.findOneAndUpdate(
      { location },
      { $setOnInsert: { location, occupancyPercent: location === 'Library' ? 42 : 65 } },
      { upsert: true, returnDocument: 'after' }
    );
  }
};

const getLiveStatus = async (req, res) => {
  try {
    await ensureDefaults();
    const statuses = await LiveStatus.find().sort({ location: 1 });

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfWindow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const ongoingEvents = await Event.find({
      date: { $gte: startOfDay, $lte: endOfWindow },
    }).sort({ date: 1 });

    return res.status(200).json({ statuses, ongoingEvents });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to load live status' });
  }
};

const updateLiveStatus = async (req, res) => {
  try {
    const { location } = req.params;
    const { occupancyPercent } = req.body;

    if (!['Library', 'Cafeteria'].includes(location)) {
      return res.status(400).json({ error: 'Location must be Library or Cafeteria' });
    }

    const pct = Number(occupancyPercent);
    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      return res.status(400).json({ error: 'Occupancy must be between 0 and 100' });
    }

    const updated = await LiveStatus.findOneAndUpdate(
      { location },
      { occupancyPercent: pct, updatedAt: new Date() },
      { upsert: true, returnDocument: 'after' }
    );

    return res.status(200).json({ status: updated });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to update occupancy' });
  }
};

module.exports = { getLiveStatus, updateLiveStatus };

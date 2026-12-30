const User = require('../models/User');

const listFaculty = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { role: 'faculty' };
    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      filter.status = status;
    }

    const faculty = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({ faculty });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to fetch faculty list' });
  }
};

const updateFacultyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be approved or rejected' });
    }

    const faculty = await User.findOneAndUpdate(
      { _id: id, role: 'faculty' },
      { status },
      { returnDocument: 'after' }
    ).select('-password');

    if (!faculty) {
      return res.status(404).json({ error: 'Faculty member not found' });
    }

    return res.status(200).json({ faculty });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to update faculty status' });
  }
};

module.exports = { listFaculty, updateFacultyStatus };

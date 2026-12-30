const Issue = require('../models/Issue');

const createIssue = async (req, res) => {
  try {
    const { title, category, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const issue = await Issue.create({
      title,
      category: category || 'Other',
      description,
      reportedBy: req.user._id,
      status: 'open',
      history: [
        {
          status: 'open',
          note: 'Issue reported by student',
          updatedBy: req.user._id,
          timestamp: new Date(),
        },
      ],
    });

    const populated = await Issue.findById(issue._id).populate(
      'reportedBy',
      'name email rollNo department'
    );

    return res.status(201).json({ issue: populated });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to report issue' });
  }
};

const getIssues = async (req, res) => {
  try {
    const filter = req.user.role === 'student' ? { reportedBy: req.user._id } : {};
    const issues = await Issue.find(filter)
      .populate('reportedBy', 'name email rollNo department')
      .populate('history.updatedBy', 'name role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ issues });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to fetch issues' });
  }
};

const updateIssueStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    if (!['open', 'in-progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid issue status' });
    }

    const issue = await Issue.findById(id);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    issue.status = status;
    issue.history.push({
      status,
      note: note || `Status updated to ${status}`,
      updatedBy: req.user._id,
      timestamp: new Date(),
    });
    await issue.save();

    const populated = await Issue.findById(id)
      .populate('reportedBy', 'name email rollNo department')
      .populate('history.updatedBy', 'name role');

    return res.status(200).json({ issue: populated });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to update issue' });
  }
};

module.exports = { createIssue, getIssues, updateIssueStatus };

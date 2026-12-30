const Opportunity = require('../models/Opportunity');

const getOpportunities = async (req, res) => {
  try {
    const opportunities = await Opportunity.find()
      .populate('members', 'name email rollNo department')
      .populate('createdBy', 'name role')
      .populate('eventId', 'title')
      .sort({ deadline: 1 });

    return res.status(200).json({ opportunities });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to fetch opportunities' });
  }
};

const createOpportunity = async (req, res) => {
  try {
    const { title, description, eventId, requiredSkills, maxTeamSize, deadline } = req.body;
    if (!title || !deadline) {
      return res.status(400).json({ error: 'Title and deadline are required' });
    }

    const skillsArray = Array.isArray(requiredSkills)
      ? requiredSkills
      : typeof requiredSkills === 'string'
      ? requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const opportunity = await Opportunity.create({
      title,
      description: description || '',
      eventId: eventId || null,
      requiredSkills: skillsArray,
      maxTeamSize: Number(maxTeamSize || 4),
      members: req.user.role === 'student' ? [req.user._id] : [],
      deadline,
      createdBy: req.user._id,
    });

    const populated = await Opportunity.findById(opportunity._id)
      .populate('members', 'name email rollNo department')
      .populate('createdBy', 'name role');

    return res.status(201).json({ opportunity: populated });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to create opportunity' });
  }
};

const joinOpportunity = async (req, res) => {
  try {
    const { id } = req.params;
    const opportunity = await Opportunity.findById(id);
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    const alreadyMember = opportunity.members.some(
      (m) => m.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ error: 'You are already in this team' });
    }

    if (opportunity.members.length >= opportunity.maxTeamSize) {
      return res.status(400).json({ error: 'Team is already full' });
    }

    opportunity.members.push(req.user._id);
    await opportunity.save();

    const populated = await Opportunity.findById(id)
      .populate('members', 'name email rollNo department')
      .populate('createdBy', 'name role');

    return res.status(200).json({ opportunity: populated });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to join team' });
  }
};

module.exports = { getOpportunities, createOpportunity, joinOpportunity };

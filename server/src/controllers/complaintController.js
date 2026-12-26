const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');

const isOwner = (complaint, user) => complaint.createdBy.toString() === user._id.toString();

// POST /api/complaints
exports.createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, priority, location } = req.body;
  const complaint = await Complaint.create({
    title, description, category, priority, location, createdBy: req.user._id,
  });
  res.status(201).json({ success: true, complaint });
});

// GET /api/complaints?status=&category=&priority=&search=&page=&limit=
exports.getComplaints = asyncHandler(async (req, res) => {
  const { status, category, priority, search } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  const filter = {};
  if (req.user.role !== 'admin') filter.createdBy = req.user._id; // students see only their own
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Complaint.countDocuments(filter),
  ]);

  res.json({ success: true, complaints, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/complaints/stats  (admin)
exports.getStats = asyncHandler(async (req, res) => {
  const [byStatus, byCategory, total] = await Promise.all([
    Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Complaint.countDocuments(),
  ]);
  res.json({ success: true, total, byStatus, byCategory });
});

// GET /api/complaints/:id
exports.getComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate('createdBy', 'name email');
  if (!complaint) { res.status(404); throw new Error('Complaint not found'); }
  if (req.user.role !== 'admin' && complaint.createdBy._id.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not allowed to view this complaint');
  }
  res.json({ success: true, complaint });
});

// PUT /api/complaints/:id  (owner, only while Pending)
exports.updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) { res.status(404); throw new Error('Complaint not found'); }
  if (!isOwner(complaint, req.user)) { res.status(403); throw new Error('Not your complaint'); }
  if (complaint.status !== 'Pending') {
    res.status(400); throw new Error('Only pending complaints can be edited');
  }
  ['title', 'description', 'category', 'priority', 'location'].forEach((f) => {
    if (req.body[f] !== undefined) complaint[f] = req.body[f];
  });
  await complaint.save();
  res.json({ success: true, complaint });
});

// PATCH /api/complaints/:id/status  (admin)
exports.updateStatus = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) { res.status(404); throw new Error('Complaint not found'); }
  complaint.status = req.body.status;
  if (req.body.adminRemark !== undefined) complaint.adminRemark = req.body.adminRemark;
  await complaint.save();
  res.json({ success: true, complaint });
});

// DELETE /api/complaints/:id  (owner if Pending, or admin)
exports.deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) { res.status(404); throw new Error('Complaint not found'); }
  const admin = req.user.role === 'admin';
  if (!admin && !isOwner(complaint, req.user)) { res.status(403); throw new Error('Not allowed'); }
  if (!admin && complaint.status !== 'Pending') {
    res.status(400); throw new Error('Only pending complaints can be deleted');
  }
  await complaint.deleteOne();
  res.json({ success: true, message: 'Complaint deleted' });
});

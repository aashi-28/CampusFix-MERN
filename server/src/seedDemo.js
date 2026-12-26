// Fills the database with a demo student and sample complaints (for screenshots / demo).
// Run from the server folder:  node src/seedDemo.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Complaint = require('./models/Complaint');

const samples = [
  { title: 'Wi-Fi not working in Block B', description: 'There has been no internet connection in Block B hostel since Monday morning.', category: 'Wi-Fi', priority: 'High', location: 'Hostel Block B', status: 'In Progress', adminRemark: 'Network technician assigned, fix expected tomorrow.' },
  { title: 'Projector broken in Room 204', description: 'The projector in Room 204 does not turn on, which disturbs our afternoon lectures.', category: 'Classroom', priority: 'Medium', location: 'Academic Block, Room 204', status: 'Pending' },
  { title: 'No water supply on 3rd floor', description: 'Water supply on the 3rd floor of the girls hostel has been cut for two days.', category: 'Water Supply', priority: 'High', location: 'Girls Hostel, 3rd floor', status: 'Resolved', adminRemark: 'Pipe leakage repaired and supply restored.' },
  { title: 'Corridor lights not working', description: 'Three tube lights in the main corridor are fused and the area is very dark at night.', category: 'Electricity', priority: 'Medium', location: 'Main Block corridor', status: 'Pending' },
  { title: 'Dustbins overflowing near canteen', description: 'The dustbins near the canteen are not emptied regularly and the area smells bad.', category: 'Cleanliness', priority: 'Low', location: 'Canteen area', status: 'In Progress', adminRemark: 'Housekeeping schedule updated.' },
  { title: 'Broken window in hostel room', description: 'The window glass in room 112 is broken and rain water comes inside.', category: 'Hostel', priority: 'High', location: 'Boys Hostel, Room 112', status: 'Pending' },
  { title: 'Request for extra charging points', description: 'The library has very few charging points, please install more near the reading tables.', category: 'Other', priority: 'Low', location: 'Library', status: 'Rejected', adminRemark: 'Not feasible this semester, will be reviewed next year.' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  let student = await User.findOne({ email: 'student@campusfix.com' });
  if (!student) {
    student = await User.create({ name: 'Demo Student', email: 'student@campusfix.com', password: 'student123', role: 'student' });
  }

  await Complaint.deleteMany({ createdBy: student._id }); // makes the script safe to re-run
  for (const s of samples) await Complaint.create({ ...s, createdBy: student._id });

  console.log(`Done. ${samples.length} sample complaints added.`);
  console.log('Demo student login: student@campusfix.com / student123');
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

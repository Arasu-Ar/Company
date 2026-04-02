const mongoose = require("mongoose");
const AppointmentSchema = new mongoose.Schema({
    name: {
    type : String,
    required : true,
    trim : true
  },
    email:{
    type : String,
    required : true,
    trim : true
  },
    phone: {
        type: String,
        required: true,
        match: [/^[0-9]{9,15}$/, 'Phone number must be between 9 and 15 digits.']
    },
    location:{
    type : String,
    required : true,
    trim : true
  },
    time:{
    type : String,
    required : true,
    trim : true
  },
    date: {type: Date, default: Date.now},
    message: {
    type : String,
    required : true,
    trim : true
  },
    status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed', 'Rescheduled', 'Contacted', 'Rejected'], default: 'Pending' },
    note: { type: String, trim: true, default: '' }
  });
  module.exports = mongoose.model('appointment', AppointmentSchema);
  
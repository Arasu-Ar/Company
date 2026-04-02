const Appointment = require('../models/appointment');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
exports.createAppointment = async (req, res) => {
  try {
    const appointment = new Appointment(req.body);
    await appointment.save();

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.ADMIN_EMAIL,
        pass: process.env.ADMIN_PASS,
      },
    });
    const rawDate = appointment.date;
    const formattedDate = new Date(rawDate).toLocaleDateString('en-GB');
    const formattime = new Date(rawDate).toLocaleTimeString('en-US');
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Inter', Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 40px 0; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05); border: 1px solid #eaeaea; }
          .header { background: #0f172a; padding: 30px 40px; text-align: center; border-bottom: 4px solid #00e65b; }
          .logo { color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; margin: 0; }
          .logo span { color: #00e65b; }
          .content { padding: 40px; }
          .title { color: #0f172a; font-size: 22px; font-weight: 800; margin-top: 0; margin-bottom: 30px; letter-spacing: -0.5px; }
          .info-grid { width: 100%; border-collapse: collapse; margin-bottom: 35px; }
          .info-label { color: #64748b; font-size: 12px; text-transform: uppercase; font-weight: 700; padding: 14px 0; border-bottom: 1px solid #f1f5f9; width: 35%; letter-spacing: 0.5px; }
          .info-value { color: #0f172a; font-size: 15px; font-weight: 600; padding: 14px 0; border-bottom: 1px solid #f1f5f9; }
          .message-box { background: #f8fafc; border-left: 4px solid #00e65b; padding: 25px; border-radius: 0 12px 12px 0; }
          .message-label { font-size: 12px; text-transform: uppercase; font-weight: 700; color: #64748b; margin-top: 0; margin-bottom: 12px; letter-spacing: 0.5px; }
          .message-content { margin: 0; color: #0f172a; font-size: 15px; line-height: 1.6; font-style: italic; }
          .footer { background: #f1f5f9; padding: 24px; text-align: center; color: #64748b; font-size: 13px; line-height: 1.5; border-top: 1px solid #eaeaea; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 class="logo">DevCraft <span>Studio</span></h1>
          </div>
          <div class="content">
            <h2 class="title">New Strategy Session Request</h2>
            
            <table class="info-grid">
              <tr><td class="info-label">Client Name</td><td class="info-value">${appointment.name}</td></tr>
              <tr><td class="info-label">Email Address</td><td class="info-value"><a href="mailto:${appointment.email}" style="color: #3b82f6; text-decoration: none;">${appointment.email}</a></td></tr>
              <tr><td class="info-label">Phone Number</td><td class="info-value">${appointment.phone}</td></tr>
              <tr><td class="info-label">Company/Location</td><td class="info-value">${appointment.location || 'Not provided'}</td></tr>
              <tr><td class="info-label">Preferred Time</td><td class="info-value">${appointment.time || 'Not provided'}</td></tr>
              <tr><td class="info-label">Submitted On</td><td class="info-value">${formattedDate} at ${formattime}</td></tr>
            </table>

            <div class="message-box">
              <p class="message-label">Project Details / Message</p>
              <p class="message-content">"${appointment.message}"</p>
            </div>
          </div>
          <div class="footer">
            Automated notification from your <b>DevCraft Studio</b> website.<br>
            Please reply directly to <a href="mailto:${appointment.email}" style="color: #0f172a; font-weight: 600; text-decoration: none;">${appointment.email}</a> to contact the client.
          </div>
        </div>
      </body>
      </html>
    `;

    await transporter.sendMail({
      from: appointment.email,
      to: process.env.ADMIN_EMAIL,
      subject: `New Client Request: ${appointment.name}`,
      html: emailHtml
    });

    res.status(201).json(appointment);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: "Validation error: " + messages.join(', ') });
    }
    console.error("Error creating appointment:", error);
    res.status(500).json({ message: "Server error creating appointment.", error: error.message });
  }
};
exports.getAppointments = async (req, res) => {
  try {
     const appointments = await Appointment.find();
     res.status(200).json(appointments);
  } catch (error) {
       console.log("Error:",error);
  }
};

exports.updateAppointmentStatus = async (req, res) => {
    try {
        const id = req.params.id; // Appointment ID from URL parameter
        const { status, note } = req.body; // New status and optional note from request body

        // 1. Validate ID format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid appointment ID format." });
        }

        // 2. Validate 'status' field against enum values
        const validStatuses = ['Pending', 'Confirmed', 'Cancelled', 'Completed', 'Rescheduled', 'Contacted', 'Rejected'];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({ message: `Invalid status provided. Must be one of: ${validStatuses.join(', ')}.` });
        }

        // 3. Build update object
        const updateData = { status: status };
        if (note !== undefined) updateData.note = note;

        // 4. Find and Update the Appointment
        const updatedAppointment = await Appointment.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true } // { new: true } returns updated doc
        );

        if (!updatedAppointment) {
            console.log("Appointment not found with ID:", id);
            return res.status(404).json({ message: "Appointment not found." });
        }

        console.log(`Appointment ID ${id} status updated to: ${status}`);
        res.status(200).json({
            message: "Appointment status updated successfully.",
            appointment: updatedAppointment
        });

    } catch (error) {
        console.error("Error updating appointment status:", error);
        res.status(500).json({
            message: "Server error updating appointment status.",
            error: error.message
        });
    }
};

exports.deleteAppointment = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid appointment ID format." });
        }

        const deletedAppointment = await Appointment.findByIdAndDelete(id);

        if (!deletedAppointment) {
            return res.status(404).json({ message: "Appointment not found." });
        }

        res.status(200).json({
            message: "Appointment deleted successfully.",
            appointment: deletedAppointment
        });
    } catch (error) {
        console.error("Error deleting appointment:", error);
        res.status(500).json({
            message: "Server error deleting appointment.",
            error: error.message
        });
    }
};
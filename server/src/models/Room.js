const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    name: { type: String, required: true },
    capacity: { type: Number, default: 60 },
});

module.exports = mongoose.model('Room', roomSchema);
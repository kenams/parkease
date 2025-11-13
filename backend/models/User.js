const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: String,
    carInfo: {
        licensePlate: String,
        carType: { type: String, enum: ['compact', 'sedan', 'suv', 'motorcycle', 'any'] }
    },
    rating: { type: Number, default: 5 },
    totalTransactions: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    avatar: String
}, {
    timestamps: true
});

// Hash password avant sauvegarde
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Comparer les passwords
userSchema.methods.correctPassword = async function (candidatePassword, userPassword) {
    return await bcrypt.compare(candidatePassword, userPassword);
};

module.exports = mongoose.model('User', userSchema);
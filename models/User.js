const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
    {
        email: {
            type:      String,
            required:  [true, 'El email es obligatorio'],
            unique:    true,
            lowercase: true,
            trim:      true,
            match:     [/^\S+@\S+\.\S+$/, 'Formato de email inválido'],
        },
        password: {
            type:      String,
            minlength: [8, 'La contraseña debe tener al menos 8 caracteres'],
            select:    false,
        },
        role: {
            type:    String,
            enum:    ['user', 'admin'],
            default: 'user',
        },
        githubId:     { type: String, sparse: true, unique: true },
        displayName:  { type: String, trim: true },
        avatarUrl:    { type: String },
        authProvider: { type: String, enum: ['local', 'github'], default: 'local' },
    },
    { timestamps: true }
);

userSchema.pre('save', async function () {
    if (!this.isModified('password') || !this.password) return;
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
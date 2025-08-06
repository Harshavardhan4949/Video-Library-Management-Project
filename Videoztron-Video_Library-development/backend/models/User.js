const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PlaylistSchema = new mongoose.Schema({
    _id: String,
    playListName: String,
    videosInPlaylist: [mongoose.Schema.Types.Mixed] // or a more specific schema if you want
}, { _id: false });

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    allPlaylists: {
        type: [PlaylistSchema],
        default: []
    }
});

UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

UserSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema); 
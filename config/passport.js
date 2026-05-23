const passport = require('passport');

require('../strategies/localStrategy');
require('../strategies/githubStrategy');


passport.serializeUser((user, done) => {
    done(null, user._id.toString());
});

passport.deserializeUser(async (id, done) => {
    try {
        const User = require('../models/User');
        const user = await User.findById(id).select('-password');
        done(null, user);
    } catch (err) {
        done(err);
    }
});

module.exports = passport;



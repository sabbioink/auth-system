const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/User');

passport.use(
    new LocalStrategy(
        {
            usernameField: 'email',
            session: false,
        },
        async (email, password, done) => {
            try {
                const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

                if (!user) {
                    return done(null, false, { message: 'Credenciales incorrectas.' });
                }

                if (user.authProvider !== 'local' || !user.password) {
                    return done(null, false, {
                        message: 'Esta cuenta usa autenticación con GitHub. Utiliza ese método para ingresar.',
                    });
                }

                const isMatch = await user.comparePassword(password);
                if (!isMatch) {
                    return done(null, false, { message: 'Credenciales incorrectas.' });
                }

                return done(null, user);
            } catch (err) {
                return done(err);
            }
        }
    )
);
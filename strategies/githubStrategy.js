const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');

passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: process.env.GITHUB_CALLBACK_URL,
            scope: ['user:email'],
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                // 1. Buscar si ya existe el usuario por su githubId
                let user = await User.findOne({ githubId: profile.id });

                if (user) {
                    // Usuario existente: actualizar datos del perfil si cambiaron
                    user.displayName = profile.displayName || user.displayName;
                    user.avatarUrl = profile.photos?.[0]?.value || user.avatarUrl;
                    await user.save();
                    return done(null, user);
                }

                // 2. Extraer el email primario verificado de GitHub
                const primaryEmail = profile.emails?.find((e) => e.verified)?.value
                    || profile.emails?.[0]?.value
                    || null;

                // 3. Verificar si ya existe una cuenta local con ese email
                if (primaryEmail) {
                    const existingLocalUser = await User.findOne({ email: primaryEmail });
                    if (existingLocalUser) {
                        // Vincular la cuenta de GitHub a la cuenta local existente
                        existingLocalUser.githubId = profile.id;
                        existingLocalUser.authProvider = 'github';
                        existingLocalUser.avatarUrl = profile.photos?.[0]?.value;
                        await existingLocalUser.save();
                        return done(null, existingLocalUser);
                    }
                }

                // 4. Primer inicio de sesión: crear un nuevo usuario OAuth
                const newUser = new User({
                    githubId: profile.id,
                    email: primaryEmail,
                    displayName: profile.displayName || profile.username,
                    avatarUrl: profile.photos?.[0]?.value,
                    authProvider: 'github',
                    role: 'user',
                });

                await newUser.save();
                return done(null, newUser);
            } catch (err) {
                return done(err);
            }
        }
    )
);
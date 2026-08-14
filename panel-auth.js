/**
 * Login do painel via "Entrar com Discord" (OAuth2).
 * So permite acesso a servidores onde o usuario logado tem
 * permissao de Administrador (ou esta na lista OWNER_IDS do .env).
 */

const passport = require('passport');
const { Strategy: DiscordStrategy } = require('passport-discord');

function setupAuth() {
  passport.serializeUser((user, done) => done(null, user));
  passport.deserializeUser((obj, done) => done(null, obj));

  passport.use(
    new DiscordStrategy(
      {
        clientID: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        callbackURL: `${process.env.PANEL_URL}/auth/callback`,
        scope: ['identify', 'guilds'],
      },
      (accessToken, refreshToken, profile, done) => {
        // profile.guilds contem os servidores do usuario com a permission bitfield
        return done(null, profile);
      }
    )
  );
}

function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/auth/login');
}

/** true se o usuario tem permissao de admin no servidor (0x8 = ADMINISTRATOR) */
function isAdminOfGuild(user, guildId) {
  const guild = user.guilds?.find((g) => g.id === guildId);
  if (!guild) return false;
  const ADMINISTRATOR = 0x8;
  // eslint-disable-next-line no-bitwise
  return (BigInt(guild.permissions) & BigInt(ADMINISTRATOR)) === BigInt(ADMINISTRATOR) || guild.owner;
}

function isOwnerOverride(userId) {
  const owners = (process.env.OWNER_IDS || '').split(',').map((s) => s.trim());
  return owners.includes(userId);
}

module.exports = { setupAuth, ensureAuth, isAdminOfGuild, isOwnerOverride };

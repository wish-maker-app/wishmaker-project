/** Nom montré aux autres membres : toujours le pseudo, jamais le prénom. */
export const displayName = (user) => user?.pseudo || `user_${(user?.id || '0000').slice(0, 4)}`

'use strict';

const Sequelize = require('sequelize');
const pg = require('pg');
const process = require('process');
const env = process.env.NODE_ENV || (process.env.VERCEL ? 'production' : 'development');
const config = require(__dirname + '/../config/config.js')[env];
const db = {};

let sequelize;
if (config.use_env_variable) {
  const connectionUrl =
    process.env[config.use_env_variable] ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.DATABASE_URL;

  if (!connectionUrl) {
    throw new Error('Database connection URL is not configured. Set POSTGRES_URL in environment variables.');
  }

  const url = new URL(connectionUrl);
  url.searchParams.delete('sslmode');
  url.searchParams.delete('uselibpqcompat');

  sequelize = new Sequelize(url.toString(), {
    ...config,
    dialect: 'postgres',
    dialectModule: pg,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  });
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, {
    ...config,
    dialectModule: pg,
  });
}

const Komik = require('./komik')(sequelize, Sequelize.DataTypes);
const User = require('./user')(sequelize, Sequelize.DataTypes);
db[Komik.name] = Komik;
db[User.name] = User;

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;

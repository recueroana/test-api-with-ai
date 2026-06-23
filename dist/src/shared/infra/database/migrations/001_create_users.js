"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.up = up;
exports.down = down;
async function up(knex) {
    await knex.raw('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
    await knex.schema.createTable("users", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.string("name").notNullable();
        table.string("email").unique().notNullable();
        table.string("password").notNullable();
        table.string("cpf", 11).unique().notNullable();
        table.decimal("balance", 12, 2).defaultTo(0);
        table.timestamps(true, true);
    });
}
async function down(knex) {
    await knex.schema.dropTable("users");
}

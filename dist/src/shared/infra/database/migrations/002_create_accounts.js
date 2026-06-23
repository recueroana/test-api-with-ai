"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.up = up;
exports.down = down;
async function up(knex) {
    await knex.schema.createTable("accounts", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("user_id").references("id").inTable("users").notNullable();
        table.string("branch", 4).notNullable();
        table.string("account_number", 6).notNullable();
        table.timestamps(true, true);
    });
}
async function down(knex) {
    await knex.schema.dropTable("accounts");
}

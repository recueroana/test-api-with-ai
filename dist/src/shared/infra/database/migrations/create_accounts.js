"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.up = up;
exports.down = down;
async function up(knex) {
    await knex.schema.createTable("transactions", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("sender_id").references("id").inTable("users").notNullable();
        table.uuid("receiver_id").references("id").inTable("users").notNullable();
        table.decimal("amount", 12, 2).notNullable();
        table.string("type").defaultTo("PIX");
        table.timestamp("created_at").defaultTo(knex.fn.now());
    });
}
async function down(knex) {
    await knex.schema.dropTable("transactions");
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.up = up;
exports.down = down;
async function up(knex) {
    await knex.schema.createTable("notifications", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("user_id").references("id").inTable("users").notNullable();
        table.string("type").notNullable(); // 'PIX_RECEIVED', 'PIX_SENT', 'SECURITY_ALERT'
        table.string("message").notNullable();
        table.boolean("read").defaultTo(false);
        table.timestamp("created_at").defaultTo(knex.fn.now());
    });
}
async function down(knex) {
    await knex.schema.dropTable("notifications");
}

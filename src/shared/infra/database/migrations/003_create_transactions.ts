import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("transactions", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("sender_id").references("id").inTable("users").notNullable();
    table.uuid("receiver_id").references("id").inTable("users").notNullable();
    table.decimal("amount", 12, 2).notNullable();
    table.string("type").defaultTo("PIX");
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("transactions");
}

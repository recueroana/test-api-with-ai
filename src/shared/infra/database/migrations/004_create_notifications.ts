import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("notifications", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("user_id").references("id").inTable("users").notNullable();
    table.string("type").notNullable(); // 'PIX_RECEIVED', 'PIX_SENT', 'SECURITY_ALERT'
    table.string("message").notNullable();
    table.boolean("read").defaultTo(false);
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("notifications");
}
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("virtual_cards", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("user_id").references("id").inTable("users").notNullable();
    table.string("card_number", 16).unique().notNullable();
    table.string("card_holder").notNullable();
    table.string("expiration_date").notNullable(); 
    table.boolean("is_active").defaultTo(true);
    table.decimal("limit", 12, 2).defaultTo(1000.00);
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("virtual_cards");
}
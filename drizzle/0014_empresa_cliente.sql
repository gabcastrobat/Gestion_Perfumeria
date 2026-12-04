ALTER TABLE "clientes" ADD COLUMN "empresa" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "facturas" ADD COLUMN "cliente_empresa" text DEFAULT '' NOT NULL;
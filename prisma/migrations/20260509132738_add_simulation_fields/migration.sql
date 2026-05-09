-- AlterTable
ALTER TABLE "public"."devices" ADD COLUMN     "is_simulation_machine" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."system_settings" ADD COLUMN     "simulation_active" BOOLEAN NOT NULL DEFAULT false;

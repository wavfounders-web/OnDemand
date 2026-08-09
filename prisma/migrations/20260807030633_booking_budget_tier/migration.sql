-- CreateEnum
CREATE TYPE "BudgetTier" AS ENUM ('LOWEST', 'RECOMMENDED', 'PREMIUM', 'CUSTOM');

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "budgetTier" "BudgetTier" NOT NULL DEFAULT 'RECOMMENDED',
ADD COLUMN     "customBudgetAmount" DECIMAL(10,2);
